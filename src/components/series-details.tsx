'use client';

import { useState } from 'react';
import { Loader2, PlayCircle, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VideoPlayer } from '@/components/video-player';
import { TrailerPlayer } from '@/components/trailer-player';
import { useToast } from '@/hooks/use-toast';
import { getVideo } from '@/app/actions';
import type { Series } from '@/types/tmdb';
import { useRecentlyWatched } from '@/hooks/use-recently-watched';
import { setCachedVideo } from '@/lib/cache';

export function SeriesDetails({ series }: { series: Series }) {
  const [isLoading, setIsLoading] = useState(false);
  const [videoUrls, setVideoUrls] = useState<string[] | null>(null);
  const [isVideoPlayerOpen, setIsVideoPlayerOpen] = useState(false);
  const [isTrailerPlayerOpen, setIsTrailerPlayerOpen] = useState(false);
  const { toast } = useToast();
  const { addMovie } = useRecentlyWatched();

  const trailer = series.videos?.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');

  const handleWatch = async () => {
    // Map Series to Movie-like for recently watched
    addMovie({
        ...series,
        title: series.name,
        release_date: series.first_air_date,
        media_type: 'tv'
    });
    setIsLoading(true);
    try {
      const result = await getVideo({
        contentId: series.id.toString(),
        contentType: 'series',
        imdbId: series.external_ids?.imdb_id,
      });

      if (result.fromScraping && result.urls) {
        await setCachedVideo(series.id.toString(), {
          urls: result.urls,
          scrapedAt: new Date().toISOString(),
        });
      }

      if (result.urls && result.urls.length > 0) {
        setVideoUrls(result.urls);
        setIsVideoPlayerOpen(true);
        toast({
          title: "Fuentes de video encontradas",
          description: "Reproduciendo desde el primer servidor disponible.",
          duration: 3000,
        });
      } else {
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
  };
  
  const handleWatchTrailer = () => {
    if (trailer) {
      setIsTrailerPlayerOpen(true);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Button size="lg" onClick={handleWatch} disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <PlayCircle className="mr-2 h-5 w-5" />
          )}
          {isLoading ? 'Buscando...' : 'Ver Ahora'}
        </Button>
        {trailer && (
            <Button size="lg" variant="outline" onClick={handleWatchTrailer}>
                <Video className="mr-2 h-5 w-5" />
                Ver Trailer
            </Button>
        )}
      </div>

      {/* Video Player Dialog */}
      {videoUrls && videoUrls.length > 0 && (
        <VideoPlayer
          isOpen={isVideoPlayerOpen}
          onOpenChange={setIsVideoPlayerOpen}
          urls={videoUrls}
          title={series.name}
        />
      )}

      {/* Trailer Player Dialog */}
      <TrailerPlayer
        isOpen={isTrailerPlayerOpen}
        onOpenChange={setIsTrailerPlayerOpen}
        videoKey={trailer?.key ?? null}
        title={`${series.name} - Trailer`}
      />
    </>
  );
}
