import { getPopularMovies, searchMovies } from '@/lib/tmdb';
import { Header } from '@/components/header';
import { MovieList } from '@/components/movie-list';

export default async function Home({
  searchParams,
}: {
  searchParams?: {
    query?: string;
  };
}) {
  const query = searchParams?.query || '';
  const page = 1;
  const initialData = await (query
    ? searchMovies(query, page)
    : getPopularMovies(page));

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
        <MovieList
          key={query}
          initialMovies={initialData.movies}
          query={query}
          hasMoreInitially={initialData.hasMore}
        />
      </main>
    </div>
  );
}
