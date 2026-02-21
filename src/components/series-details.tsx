'use client';

import { useState } from 'react';
import { Loader2, PlayCircle, Settings2, Tv, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { VideoPlayer } from '@/components/video-player';
import { TrailerPlayer } from '@/components/trailer-player';
import { useToast } from '@/hooks/use-toast';
import { getVideo } from '@/app/actions';
import type { Series } from '@/types/tmdb';
import type { UserFreshnessPreference } from '@/types';
import { useRecentlyWatched } from '@/hooks/use-recently-watched';

export function SeriesDetails({ series }: { series: Series }) {
  const [preference, setPreference] = useState<UserFreshnessPreference>('moderate');
  const [isLoading, setIsLoading] = useState(false);
  const [videoUrls, setVideoUrls] = useState<string[] | null>(null);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string | null>(null);
  const [isServerSelectionOpen, setIsServerSelectionOpen] = useState(false);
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
        title: series.name,
        contentType: 'series',
        preference: preference,
      });

      if (result.urls && result.urls.length > 0) {
        setVideoUrls(result.urls);
        setIsServerSelectionOpen(true);
        toast({
          title: "Información del Enlace",
          description: result.reason,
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
  
  const handleServerSelection = (url: string) => {
    setSelectedVideoUrl(url);
    setIsVideoPlayerOpen(true);
    setIsServerSelectionOpen(false);
  }
  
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

      <div className="flex items-center gap-2 mt-6">
        <Settings2 className="w-5 h-5 text-muted-foreground" />
        <Select
            onValueChange={(value: UserFreshnessPreference) => setPreference(value)}
            defaultValue={preference}
        >
            <SelectTrigger className="w-[180px] bg-card">
                <SelectValue placeholder="Preferencia de caché" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="strict">Estricta</SelectItem>
                <SelectItem value="moderate">Moderada</SelectItem>
                <SelectItem value="lenient">Relajada</SelectItem>
            </SelectContent>
        </Select>
      </div>
      <p className="text-xs text-muted-foreground mt-2 max-w-sm">
        La preferencia de caché determina cuán reciente debe ser el enlace del video.
      </p>

      {/* Server Selection Dialog */}
      <Dialog open={isServerSelectionOpen} onOpenChange={setIsServerSelectionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Selecciona un servidor</DialogTitle>
            <DialogDescription>
              Se encontraron varias opciones de video. Elige una para reproducir. Si una no funciona, prueba con otra.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
            {videoUrls?.map((url, index) => (
              <Button
                key={url}
                variant="outline"
                className="justify-start text-base py-6"
                onClick={() => handleServerSelection(url)}
              >
                <Tv className="mr-3 h-5 w-5" />
                Servidor {index + 1}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>


      {/* Video Player Dialog */}
      {selectedVideoUrl && (
        <VideoPlayer
          isOpen={isVideoPlayerOpen}
          onOpenChange={setIsVideoPlayerOpen}
          url={selectedVideoUrl}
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
