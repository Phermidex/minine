import Link from 'next/link';
import { Suspense } from 'react';
import { getPopularMovies, searchMovies } from '@/lib/tmdb';
import { MovieCard, MovieCardSkeleton } from '@/components/movie-card';
import { Header } from '@/components/header';
import { Search } from 'lucide-react';

export default function Home({
  searchParams,
}: {
  searchParams?: {
    query?: string;
  };
}) {
  const query = searchParams?.query || '';

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">
            {query ? `Resultados para "${query}"` : 'Populares Hoy'}
          </h1>
          <p className="text-muted-foreground md:text-xl">
            Explora un mundo de películas y series.
          </p>
        </div>
        <Suspense key={query} fallback={<MovieGridSkeleton />}>
          <MovieGrid query={query} />
        </Suspense>
      </main>
    </div>
  );
}

async function MovieGrid({ query }: { query: string }) {
  const movies = await (query ? searchMovies(query) : getPopularMovies());

  if (movies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20">
        <Search className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">No se encontraron resultados</h2>
        <p className="text-muted-foreground">
          Intenta con otra búsqueda.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
      {movies.map((movie) => (
        <Link href={`/movie/${movie.id}`} key={movie.id} className="group">
          <MovieCard movie={movie} />
        </Link>
      ))}
    </div>
  );
}

function MovieGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
      {Array.from({ length: 12 }).map((_, i) => (
        <MovieCardSkeleton key={i} />
      ))}
    </div>
  );
}
