'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { getAdminDashboardData, exportContentToCsv } from '@/app/actions';
import type { ContentData } from '@/types/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Eye, Edit, List } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { EditContentDialog } from '@/components/edit-content-dialog';
import { useToast } from '@/hooks/use-toast';
import { doc, writeBatch } from 'firebase/firestore';
import { firestore } from '@/firebase/config';

type ContentItem = ContentData & { id: string };

function ContentList({ title, items, metric, onEdit }: { title: string, items: ContentItem[], metric: 'views' | 'date', onEdit: (item: ContentItem) => void }) {
    if (items.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">No hay datos para mostrar.</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <ul className="space-y-4">
                    {items.map(item => (
                        <li key={item.id} className="flex items-center justify-between gap-2">
                             <div className="flex-1 min-w-0">
                                <Link href={`/${item.media_type === 'tv' ? 'series' : 'movie'}/${item.id}`} className="hover:underline">
                                    <p className="font-medium truncate" title={item.title}>{item.title || 'Título no disponible'}</p>
                                </Link>
                                <p className="text-sm text-muted-foreground">{item.media_type === 'movie' ? 'Película' : 'Serie'}</p>
                            </div>
                            <div className="flex items-center gap-4 flex-shrink-0">
                                {metric === 'views' && item.viewCount !== undefined && (
                                    <div className="flex items-center text-sm text-muted-foreground">
                                        <Eye className="mr-1.5 h-4 w-4" />
                                        {item.viewCount}
                                    </div>
                                )}
                                {metric === 'date' && item.createdAt && (
                                    <p className="text-sm text-muted-foreground flex-shrink-0" title={new Date(item.createdAt).toLocaleString()}>
                                        {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true, locale: es })}
                                    </p>
                                )}
                                <Button variant="ghost" size="icon" onClick={() => onEdit(item)} className="h-8 w-8">
                                    <Edit className="h-4 w-4" />
                                    <span className="sr-only">Editar</span>
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    )
}

export default function AdminPage() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [dashboardData, setDashboardData] = useState<{ mostViewed: ContentItem[], recentlyAdded: ContentItem[] } | null>(null);
  const [isDashboardLoading, setIsDashboardLoading] = useState(true);
  
  const [editingContent, setEditingContent] = useState<ContentItem | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDashboardData = async () => {
    setIsDashboardLoading(true);
    const data = await getAdminDashboardData();
    setDashboardData(data);
    setIsDashboardLoading(false);
  };
  
  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push('/login');
    }
  }, [user, isAdmin, loading, router]);
  
  useEffect(() => {
    if (isAdmin) {
      fetchDashboardData();
    }
  }, [isAdmin]);

  const handleEdit = (item: ContentItem) => {
    setEditingContent(item);
  };

  const handleCloseDialog = () => {
    setEditingContent(null);
  };

  const handleUpdateSuccess = () => {
    fetchDashboardData();
  };
  
  const handleExport = async () => {
    setIsExporting(true);
    try {
        const csvString = await exportContentToCsv();
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'content-overrides.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({ title: 'Exportación completada' });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo exportar el CSV.' });
    } finally {
        setIsExporting(false);
    }
  };
  
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
        const text = e.target?.result;
        if (typeof text === 'string') {
            try {
                if (!firestore) {
                  throw new Error("Firestore no está inicializado.");
                }

                const lines = text.trim().split('\n');
                const headerLine = lines.shift()?.trim();
                if (!headerLine) throw new Error("Archivo CSV vacío o con formato incorrecto.");

                const headers = headerLine.split(',');
                
                const idIndex = headers.indexOf('id');
                const urlIndex = headers.indexOf('overrideUrl');
                
                if (idIndex === -1 || urlIndex === -1) {
                    throw new Error('El CSV debe contener las columnas "id" y "overrideUrl".');
                }

                let batch = writeBatch(firestore);
                let opCount = 0;
                let updatedCount = 0;
                
                for (const line of lines) {
                    if (!line.trim()) continue;

                    const values = line.split(',');
                    const contentId = values[idIndex]?.trim();
                    const overrideUrl = values[urlIndex]?.trim() || "";

                    if (contentId) {
                        const docRef = doc(firestore, 'content', contentId);
                        batch.set(docRef, { overrideUrl: overrideUrl }, { merge: true });
                        opCount++;
                        updatedCount++;
                    }

                    if (opCount === 499) {
                        await batch.commit();
                        batch = writeBatch(firestore);
                        opCount = 0;
                    }
                }
                
                if (opCount > 0) {
                    await batch.commit();
                }

                toast({ title: 'Importación completada', description: `${updatedCount} registros actualizados.` });
                handleUpdateSuccess();

            } catch (error) {
                 const message = error instanceof Error ? error.message : 'No se pudo importar el CSV.';
                 toast({ variant: 'destructive', title: 'Error de importación', description: message });
            } finally {
                setIsImporting(false);
            }
        }
    };
    reader.readAsText(file);
     if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };


  if (loading || !isAdmin) {
    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center">
            <Loader2 className="h-16 w-16 animate-spin" />
        </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="container">
            <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
                <h1 className="text-3xl font-bold">Panel de Administración</h1>
                <div className="flex items-center gap-2 flex-wrap justify-end">
                    <Link href="/admin/content">
                        <Button variant="outline">
                            <List className="mr-2 h-4 w-4" />
                            Ver Contenido
                        </Button>
                    </Link>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept=".csv" />
                    <Button onClick={handleImportClick} disabled={isImporting} variant="outline">
                        {isImporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Importar CSV
                    </Button>
                    <Button onClick={handleExport} disabled={isExporting}>
                        {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Exportar CSV
                    </Button>
                </div>
            </div>
          
          {isDashboardLoading ? (
            <div className="flex justify-center items-center py-20">
                <Loader2 className="h-12 w-12 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {dashboardData && <ContentList title="Más Vistas" items={dashboardData.mostViewed} metric="views" onEdit={handleEdit} />}
                {dashboardData && <ContentList title="Agregadas Recientemente" items={dashboardData.recentlyAdded} metric="date" onEdit={handleEdit} />}
            </div>
          )}
        </div>
      </main>
      
      {editingContent && (
        <EditContentDialog
            content={editingContent}
            isOpen={!!editingContent}
            onOpenChange={(open) => !open && handleCloseDialog()}
            onSuccess={handleUpdateSuccess}
        />
      )}
    </div>
  );
}
