'use server';

import { getPopularMovies, searchMovies, getTrendingMovies } from '@/lib/tmdb';
import { Header } from '@/components/header';
import { MovieList } from '@/components/movie-list';
import { TrendingMovies } from '@/components/trending-movies';

export default async function Home({
  searchParams,
}: {
  searchParams?: {
    query?: string;
  };
}) {
  const query = searchParams?.query || '';
  const page = 1;
  
  // Fetch data in parallel
  const [initialData, trendingMovies] = await Promise.all([
    query ? searchMovies(query, page) : getPopularMovies(page),
    getTrendingMovies()
  ]);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        {!query && (
          <div className="mb-8 md:mb-12">
            <div className="container px-4 md:px-6 lg:px-8">
              <h2 className="text-2xl font-bold tracking-tighter sm:text-3xl mb-4">
                Tendencias
              </h2>
            </div>
            <TrendingMovies movies={trendingMovies} />
          </div>
        )}
        <div className="container px-4 md:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">
              {query ? `Resultados para "${query}"` : 'Populares Hoy'}
            </h1>
            <p className="text-muted-foreground md:text-xl">
              Explora un mundo de películas y series.
            </p>
          </div>
          <MovieList
            key={query}
            initialMovies={initialData.movies}
            query={query}
            hasMoreInitially={initialData.hasMore}
          />
        </div>
      </main>
    </div>
  );
}
