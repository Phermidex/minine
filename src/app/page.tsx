'use server';

import { getPopularMovies, searchMovies, getTrendingMovies, getMoviesByGenre } from '@/lib/tmdb';
import { Header } from '@/components/header';
import { MovieList } from '@/components/movie-list';
import { Hero } from '@/components/hero';
import { MovieRow } from '@/components/movie-row';
import { RecentlyWatchedRow } from '@/components/recently-watched-row';

export default async function Home({
  searchParams,
}: {
  searchParams?: {
    query?: string;
  };
}) {
  const query = searchParams?.query || '';
  
  if (query) {
    const page = 1;
    const initialData = await searchMovies(query, page);
    return (
      <div className="flex min-h-screen w-full flex-col">
        <Header />
        <main className="flex-1 py-8">
          <div className="container px-4 md:px-6 lg:px-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">
                {`Resultados para "${query}"`}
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

  // Netflix-style homepage
  const [
    trendingMovies, 
    popularMovies, 
    actionMovies, 
    comedyMovies, 
    horrorMovies,
    romanceMovies
  ] = await Promise.all([
    getTrendingMovies(),
    getPopularMovies(1),
    getMoviesByGenre(28), // Action
    getMoviesByGenre(35), // Comedy
    getMoviesByGenre(27), // Horror
    getMoviesByGenre(10749), // Romance
  ]);

  const heroMovie = trendingMovies[0];

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <Hero movie={heroMovie} />
        <div className="flex flex-col gap-8 md:gap-12 py-8 lg:py-12">
            <MovieRow title="Tendencias" movies={trendingMovies.slice(1)} />
            <RecentlyWatchedRow />
            <MovieRow title="Populares Hoy" movies={popularMovies.movies} />
            <MovieRow title="Acción" movies={actionMovies} />
            <MovieRow title="Comedia" movies={comedyMovies} />
            <MovieRow title="Terror" movies={horrorMovies} />
            <MovieRow title="Romance" movies={romanceMovies} />
        </div>
      </main>
    </div>
  );
}
