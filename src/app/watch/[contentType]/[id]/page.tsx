'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getVideo, incrementViewCount, getMovieAction, getSeriesAction } from '@/app/actions';
import type { ContentType } from '@/types';
import { useRecentlyWatched } from '@/hooks/use-recently-watched';
import { useAuth } from '@/hooks/use-auth';
import { AddSourceForm } from '@/components/add-source-form';

export default function WatchPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { user } = useAuth();

  const contentType = params.contentType as ContentType;
  const contentId = params.id as string;
  const season = searchParams.get('season');
  const episode = searchParams.get('episode');
  const titleFromParams = searchParams.get('title');
  const imdbId = searchParams.get('imdbId');

  const [isLoading, setIsLoading] = useState(true);
  const [videoUrls, setVideoUrls] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pageTitle, setPageTitle] = useState(titleFromParams || 'Cargando video...');

  const { addMovie } = useRecentlyWatched();
  
  const canAddSource = user && (user.role === 'admin' || user.role === 'editor');

  const fetchVideoAndMeta = useCallback(async () => {
    if (!contentId || !contentType) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Falta información para cargar el video.',
      });
      router.back();
      return;
    }
    
    setIsLoading(true);

    try {
      // 1. Get content details for recently watched and title
      if (!titleFromParams) {
        let fetchedTitle = titleFromParams;
        if (contentType === 'movie') {
          const movieData = await getMovieAction(contentId);
          if (movieData) {
            fetchedTitle = movieData.title;
            addMovie(movieData);
          }
        } else { // series
          const seriesData = await getSeriesAction(contentId);
          if (seriesData) {
            fetchedTitle = seriesData.name;
            addMovie({
              ...seriesData,
              title: seriesData.name,
              release_date: seriesData.first_air_date,
              media_type: 'tv'
            });
          }
        }
        if (fetchedTitle) {
          setPageTitle(fetchedTitle);
          incrementViewCount(contentId, contentType === 'series' ? 'tv' : 'movie', fetchedTitle);
        }
      } else {
         if (contentType === 'movie') {
            incrementViewCount(contentId, 'movie', titleFromParams);
         } else {
            incrementViewCount(contentId, 'tv', titleFromParams);
         }
      }


      // 2. Get video sources
      const result = await getVideo({
        contentId: contentId,
        contentType: contentType,
        imdbId: imdbId || undefined,
        season: season ? Number(season) : undefined,
        episode: episode ? Number(episode) : undefined,
      });

      if (result.urls && result.urls.length > 0) {
        setVideoUrls(result.urls);
        setCurrentIndex(0);
      } else {
        setVideoUrls(null);
        throw new Error(result.reason || 'No se pudo obtener el video.');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
      toast({
        variant: 'destructive',
        title: 'Error',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }, [contentId, contentType, season, episode, imdbId, titleFromParams, router, toast, addMovie]);

  useEffect(() => {
    fetchVideoAndMeta();
  }, [fetchVideoAndMeta]);

  const displayTitle = pageTitle;
  const pageSubTitle = contentType === 'series' && season && episode ? `Temporada ${season}, Episodio ${episode}` : '';

  const currentUrl = videoUrls ? videoUrls[currentIndex] : null;

  return (
    <div className="flex min-h-screen w-full flex-col bg-black">
      <Header />
      <main className="flex-1 flex flex-col">
        <div className="container py-4 md:py-6 text-white">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="outline" size="icon" onClick={() => router.back()} className="bg-transparent border-white/50 hover:bg-white/10">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Volver</span>
            </Button>
            <div>
              <h1 className="text-xl md:text-2xl font-bold">{displayTitle}</h1>
              {pageSubTitle && <p className="text-muted-foreground">{pageSubTitle}</p>}
            </div>
          </div>
        </div>

        {isLoading && (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="h-16 w-16 animate-spin text-white" />
            <p className="sr-only">Cargando...</p>
          </div>
        )}

        {!isLoading && !currentUrl && (
          <div className="flex-1 flex items-center justify-center text-center text-white">
            <div>
              <h2 className="text-2xl font-bold">No se encontraron fuentes de video</h2>
              <p className="text-muted-foreground">Intenta de nuevo más tarde o revisa la página de detalles.</p>
            </div>
          </div>
        )}

        {currentUrl && (
          <div className="flex-1 flex flex-col">
            <div className="w-full flex-grow aspect-video bg-black">
              <iframe
                className="w-full h-full border-0"
                src={currentUrl}
                title={displayTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                key={currentUrl}
              >
                Tu navegador no soporta iframes.
              </iframe>
            </div>
            <div className="container py-4">
              <div className="p-4 rounded-lg bg-gray-800/50 border border-gray-700">
                <div className="mb-4">
                  <h3 className="font-semibold text-white">Servidores</h3>
                  <p className="text-sm text-muted-foreground">
                    Si el video no carga, está en otro idioma o tiene problemas, prueba con otro servidor.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {videoUrls?.map((_url, index) => (
                    <Button
                      key={index}
                      variant={currentIndex === index ? 'secondary' : 'outline'}
                      onClick={() => setCurrentIndex(index)}
                       className={currentIndex === index ? '' : 'bg-transparent border-white/50 hover:bg-white/10 text-white'}
                    >
                      Servidor {index + 1}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {!isLoading && contentType === 'movie' && canAddSource && (
            <div className="container pb-4">
                <AddSourceForm contentId={contentId} onSourceAdded={fetchVideoAndMeta} />
            </div>
        )}
      </main>
    </div>
  );
}
