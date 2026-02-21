'use client';

import { useState } from 'react';
import { Loader2, PlayCircle, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { VideoPlayer } from '@/components/video-player';
import { useToast } from '@/hooks/use-toast';
import { getVideo } from '@/app/actions';
import type { Movie } from '@/types/tmdb';
import type { UserFreshnessPreference } from '@/types';

export function MovieDetails({ movie }: { movie: Movie }) {
  const [preference, setPreference] = useState<UserFreshnessPreference>('moderate');
  const [isLoading, setIsLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isVideoPlayerOpen, setIsVideoPlayerOpen] = useState(false);
  const { toast } = useToast();

  const handleWatch = async () => {
    setIsLoading(true);
    try {
      const result = await getVideo({
        contentId: movie.id.toString(),
        title: movie.title,
        contentType: 'movie',
        preference: preference,
      });

      if (result.url) {
        setVideoUrl(result.url);
        setIsVideoPlayerOpen(true);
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

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Button size="lg" onClick={handleWatch} disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <PlayCircle className="mr-2 h-5 w-5" />
          )}
          {isLoading ? 'Buscando...' : 'Ver Ahora'}
        </Button>
        <div className="flex items-center gap-2">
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
      </div>
      <p className="text-xs text-muted-foreground mt-2 max-w-sm">
        La preferencia de caché determina cuán reciente debe ser el enlace del video.
      </p>

      {videoUrl && (
        <VideoPlayer
          isOpen={isVideoPlayerOpen}
          onOpenChange={setIsVideoPlayerOpen}
          url={videoUrl}
          title={movie.title}
        />
      )}
    </>
  );
}
