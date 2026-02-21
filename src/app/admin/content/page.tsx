'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { getPaginatedContent } from '@/app/actions';
import type { ContentData } from '@/types/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Edit, ArrowLeft } from 'lucide-react';
import { EditContentDialog } from '@/components/edit-content-dialog';
import { useToast } from '@/hooks/use-toast';

type ContentItem = ContentData & { id: string };

const PAGE_SIZE = 20;

export default function AllContentPage() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [items, setItems] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);

  const [editingContent, setEditingContent] = useState<ContentItem | null>(null);

  const fetchContent = useCallback(async (currentCursor: string | null) => {
    if (currentCursor === null && items.length > 0 && !hasMore) return;
    setIsLoading(true);
    try {
        const { items: newItems, nextCursor } = await getPaginatedContent({ lastVisibleId: currentCursor, limit: PAGE_SIZE });
        
        setItems(prev => currentCursor ? [...prev, ...newItems] : newItems);
        setCursor(nextCursor);
        setHasMore(!!nextCursor);

    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar el contenido.' });
    } finally {
        setIsLoading(false);
    }
  }, [hasMore, toast, items.length]);
  
  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push('/login');
    }
  }, [user, isAdmin, loading, router]);
  
  useEffect(() => {
    if (isAdmin && items.length === 0) {
      fetchContent(null);
    }
  }, [isAdmin, fetchContent, items.length]);

  const handleEdit = (item: ContentItem) => {
    setEditingContent(item);
  };

  const handleCloseDialog = () => {
    setEditingContent(null);
  };

  const handleUpdateSuccess = () => {
    setItems([]);
    setCursor(null);
    setHasMore(true);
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
            <div className="flex items-center mb-6">
                 <Button variant="outline" size="icon" className="mr-4" onClick={() => router.push('/admin')}>
                    <ArrowLeft className="h-4 w-4" />
                    <span className="sr-only">Volver</span>
                </Button>
                <h1 className="text-3xl font-bold">Todo el Contenido</h1>
            </div>
          
            <Card>
                <CardHeader>
                    <CardTitle>Películas y Series</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading && items.length === 0 ? (
                         <div className="flex justify-center items-center py-20">
                            <Loader2 className="h-12 w-12 animate-spin" />
                        </div>
                    ) : items.length > 0 ? (
                        <>
                            <ul className="space-y-4">
                                {items.map(item => (
                                    <li key={item.id} className="flex items-center justify-between gap-2 border-b pb-4 last:border-b-0">
                                        <div className="flex-1 min-w-0">
                                            <Link href={`/${item.media_type === 'tv' ? 'series' : 'movie'}/${item.id}`} className="hover:underline" target="_blank" rel="noopener noreferrer">
                                                <p className="font-medium truncate" title={item.title}>{item.title || 'Título no disponible'}</p>
                                            </Link>
                                            <p className="text-sm text-muted-foreground">
                                                {item.media_type === 'movie' ? 'Película' : 'Serie'} • ID: {item.id}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4 flex-shrink-0">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(item)} className="h-8 w-8">
                                                <Edit className="h-4 w-4" />
                                                <span className="sr-only">Editar</span>
                                            </Button>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            {hasMore && (
                                <div className="mt-6 flex justify-center">
                                    <Button onClick={() => fetchContent(cursor)} disabled={isLoading}>
                                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Cargar más
                                    </Button>
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="text-muted-foreground text-center py-10">No se encontró contenido.</p>
                    )}
                </CardContent>
            </Card>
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
