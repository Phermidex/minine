'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { getAdminDashboardData } from '@/app/actions';
import type { ContentData } from '@/types/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Eye } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

type ContentItem = ContentData & { id: string };

function ContentList({ title, items, metric }: { title: string, items: ContentItem[], metric: 'views' | 'date' }) {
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
                        <li key={item.id} className="flex items-center justify-between gap-4">
                            <Link href={`/${item.media_type === 'tv' ? 'series' : 'movie'}/${item.id}`} className="hover:underline flex-1 min-w-0">
                                <p className="font-medium truncate" title={item.title}>{item.title || 'Título no disponible'}</p>
                                <p className="text-sm text-muted-foreground">{item.media_type === 'movie' ? 'Película' : 'Serie'}</p>
                            </Link>
                            {metric === 'views' && item.viewCount !== undefined && (
                                <div className="flex items-center text-sm text-muted-foreground flex-shrink-0">
                                    <Eye className="mr-1.5 h-4 w-4" />
                                    {item.viewCount}
                                </div>
                            )}
                            {metric === 'date' && item.createdAt && (
                                <p className="text-sm text-muted-foreground flex-shrink-0" title={new Date(item.createdAt).toLocaleString()}>
                                    {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true, locale: es })}
                                </p>
                            )}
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
  const [dashboardData, setDashboardData] = useState<{ mostViewed: ContentItem[], recentlyAdded: ContentItem[] } | null>(null);
  const [isDashboardLoading, setIsDashboardLoading] = useState(true);

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push('/login');
    }
  }, [user, isAdmin, loading, router]);
  
  useEffect(() => {
    if (isAdmin) {
      const fetchData = async () => {
        setIsDashboardLoading(true);
        const data = await getAdminDashboardData();
        setDashboardData(data);
        setIsDashboardLoading(false);
      };
      fetchData();
    }
  }, [isAdmin]);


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
          <h1 className="text-3xl font-bold mb-6">Panel de Administración</h1>
          {isDashboardLoading ? (
            <div className="flex justify-center items-center py-20">
                <Loader2 className="h-12 w-12 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {dashboardData && <ContentList title="Más Vistas" items={dashboardData.mostViewed} metric="views" />}
                {dashboardData && <ContentList title="Agregadas Recientemente" items={dashboardData.recentlyAdded} metric="date" />}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
