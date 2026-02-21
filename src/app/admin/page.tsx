'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { getPopularMovies } from '@/lib/tmdb';
import { getOverrideUrl, setOverrideUrl } from '@/lib/cache';
import type { Movie } from '@/types/tmdb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function AdminPage() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push('/login');
    }
  }, [user, isAdmin, loading, router]);
  
  useEffect(() => {
    if (isAdmin) {
      const fetchMovies = async () => {
        const popular = await getPopularMovies(1);
        setMovies(popular.movies);
        
        const urlPromises = popular.movies.map(m => getOverrideUrl(m.id.toString()));
        const fetchedUrls = await Promise.all(urlPromises);
        
        const urlMap: Record<string, string> = {};
        popular.movies.forEach((m, i) => {
          if(fetchedUrls[i]) {
            urlMap[m.id] = fetchedUrls[i]!;
          }
        });
        setUrls(urlMap);
      };
      fetchMovies();
    }
  }, [isAdmin]);

  const handleUrlChange = (movieId: number, value: string) => {
    setUrls(prev => ({ ...prev, [movieId]: value }));
  };

  const handleSave = async (movieId: number) => {
    setSaving(prev => ({...prev, [movieId]: true}));
    const url = urls[movieId];
    try {
      await setOverrideUrl(movieId.toString(), url);
      toast({
        title: 'URL Guardada',
        description: `La URL para la película ha sido actualizada.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo guardar la URL.',
      });
    } finally {
        setSaving(prev => ({...prev, [movieId]: false}));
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
          <h1 className="text-3xl font-bold mb-6">Panel de Administración</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {movies.map(movie => (
              <Card key={movie.id}>
                <CardHeader>
                  <CardTitle className="truncate">{movie.title}</CardTitle>
                  <CardDescription>ID: {movie.id}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Input
                      placeholder="URL del primer servidor"
                      value={urls[movie.id] || ''}
                      onChange={(e) => handleUrlChange(movie.id, e.target.value)}
                    />
                    <Button onClick={() => handleSave(movie.id)} disabled={saving[movie.id]}>
                      {saving[movie.id] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Guardar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
