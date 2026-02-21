'use client';

import { useState, useEffect, useRef, useCallback, useTransition } from 'react';
import Link from 'next/link';
import { MovieCard } from '@/components/movie-card';
import { getMoreContent } from '@/app/actions';
import type { Movie } from '@/types/tmdb';
import { Loader2, Search } from 'lucide-react';

interface MovieListProps {
  initialMovies: Movie[];
  query: string;
  hasMoreInitially: boolean;
}

export function MovieList({
  initialMovies,
  query,
  hasMoreInitially,
}: MovieListProps) {
  const [movies, setMovies] = useState<Movie[]>(initialMovies);
  const [page, setPage] = useState(2);
  const [hasMore, setHasMore] = useState(hasMoreInitially);
  const [isPending, startTransition] = useTransition();
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const isLoading = isPending;

  const loadMoreMovies = useCallback(() => {
    if (isLoading || !hasMore) return;

    startTransition(async () => {
      const result = await getMoreContent({ query, page });

      setMovies((prev) => {
        const newMovies = result.movies.filter(
          (newMovie) =>
            !prev.some((existingMovie) => existingMovie.id === newMovie.id)
        );
        return [...prev, ...newMovies];
      });

      setPage((prev) => prev + 1);
      setHasMore(result.hasMore);
    });
  }, [page, query, hasMore, isLoading]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMoreMovies();
        }
      },
      { rootMargin: '400px' }
    );

    const currentRef = loadMoreRef.current;
    if (currentRef && hasMore) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [loadMoreMovies, hasMore]);

  if (movies.length === 0 && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20">
        <Search className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">No se encontraron resultados</h2>
        <p className="text-muted-foreground">Intenta con otra búsqueda.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
        {movies.map((movie) => {
            const mediaType = movie.media_type || 'movie';
            return (
                <Link href={`/${mediaType}/${movie.id}`} key={movie.id} className="group">
                    <MovieCard movie={movie} />
                </Link>
            )
        })}
      </div>

      <div ref={loadMoreRef} className="flex justify-center items-center py-8">
        {isLoading && <Loader2 className="h-8 w-8 animate-spin text-primary" />}
      </div>
    </>
  );
}
