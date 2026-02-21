'use client';

import { useRecentlyWatched } from '@/hooks/use-recently-watched';
import { MovieRow } from '@/components/movie-row';

export function RecentlyWatchedRow() {
  const { movies } = useRecentlyWatched();

  if (movies.length === 0) {
    return null;
  }

  return <MovieRow title="Lo último visto" movies={movies} />;
}
