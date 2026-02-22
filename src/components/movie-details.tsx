'use client';

import { useState } from 'react';
import { Loader2, PlayCircle, Video, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TrailerPlayer } from '@/components/trailer-player';
import type { Movie } from '@/types/tmdb';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';

export function MovieDetails({ movie }: { movie: Movie }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isTrailerPlayerOpen, setIsTrailerPlayerOpen] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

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
        {user && (
            <Button size="lg" onClick={handleWatch} disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <PlayCircle className="mr-2 h-5 w-5" />
              )}
              {isLoading ? 'Cargando...' : 'Ver Ahora'}
            </Button>
        )}
        {trailer && (
            <Button size="lg" variant="outline" onClick={handleWatchTrailer}>
                <Video className="mr-2 h-5 w-5" />
                Ver Trailer
            </Button>
        )}
      </div>

      {!user && (
            <div className="mt-6 rounded-lg border-2 border-yellow-500/50 bg-yellow-500/10 p-4 shadow-lg">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <AlertTriangle className="h-10 w-10 text-yellow-400" aria-hidden="true" />
                    </div>
                    <div className="ml-4 flex-1">
                        <h3 className="text-lg font-bold text-yellow-200">¡Contenido exclusivo para miembros!</h3>
                        <div className="mt-1 text-base text-yellow-300">
                            <p>Para ver esta película, por favor inicia sesión o crea una cuenta.</p>
                        </div>
                    </div>
                    <div className="ml-auto pl-4 flex-shrink-0 self-center">
                        <Button asChild size="lg" className="bg-primary hover:bg-primary/80">
                            <Link href="/login">
                                Iniciar Sesión
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        )}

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
