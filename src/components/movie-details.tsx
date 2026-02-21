'use client';

import { useState } from 'react';
import { Loader2, PlayCircle, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TrailerPlayer } from '@/components/trailer-player';
import type { Movie } from '@/types/tmdb';
import { useRouter } from 'next/navigation';

export function MovieDetails({ movie }: { movie: Movie }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isTrailerPlayerOpen, setIsTrailerPlayerOpen] = useState(false);
  const router = useRouter();

  const trailer = movie.videos?.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');

  const handleWatch = () => {
    setIsLoading(true);
    const searchParams = new URLSearchParams();
    searchParams.set('title', movie.title);
    if(movie.external_ids?.imdb_id) {
        searchParams.set('imdbId', movie.external_ids.imdb_id);
    }
    router.push(`/watch/movie/${movie.id}?${searchParams.toString()}`);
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
          {isLoading ? 'Cargando...' : 'Ver Ahora'}
        </Button>
        {trailer && (
            <Button size="lg" variant="outline" onClick={handleWatchTrailer}>
                <Video className="mr-2 h-5 w-5" />
                Ver Trailer
            </Button>
        )}
      </div>

      {/* Trailer Player Dialog */}
      <TrailerPlayer
        isOpen={isTrailerPlayerOpen}
        onOpenChange={setIsTrailerPlayerOpen}
        videoKey={trailer?.key ?? null}
        title={`${movie.title} - Trailer`}
      />
    </>
  );
}
