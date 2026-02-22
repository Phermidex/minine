'use server';

import { searchMulti, getTrending, getPopularMovies, getMoviesByGenre, getPopularSeries, getSeriesByGenre, getAdultMovies } from '@/lib/tmdb';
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
    const initialData = await searchMulti(query, page);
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
    trending, 
    popularMovies, 
    actionMovies, 
    comedyMovies, 
    horrorMovies,
    popularSeries,
    crimeSeries,
    adultMovies,
  ] = await Promise.all([
    getTrending('all', 'week'),
    getPopularMovies(1),
    getMoviesByGenre(28), // Action
    getMoviesByGenre(35), // Comedy
    getMoviesByGenre(27), // Horror
    getPopularSeries(1),
    getSeriesByGenre(80), // Crime
    getAdultMovies(1),
  ]);

  const heroMovies = trending.slice(0, 5); // Take top 5 for the hero carousel

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        {heroMovies.length > 0 && <Hero movies={heroMovies} />}
        <div className="flex flex-col gap-8 md:gap-12 py-8 lg:py-12">
            <MovieRow title="Tendencias" movies={trending} />
            <RecentlyWatchedRow />
            <MovieRow title="Películas Populares" movies={popularMovies.movies} />
            <MovieRow title="Series Populares" movies={popularSeries.movies} />
            <MovieRow title="Películas de Acción" movies={actionMovies} />
            <MovieRow title="Series de Crimen" movies={crimeSeries} />
            <MovieRow title="Películas de Comedia" movies={comedyMovies} />
            <MovieRow title="Películas de Terror" movies={horrorMovies} />
            <MovieRow title="Contenido para Adultos" movies={adultMovies} />
        </div>
      </main>
    </div>
  );
}
