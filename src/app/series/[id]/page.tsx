import Image from 'next/image';
import { getSeries } from '@/lib/tmdb';
import { Header } from '@/components/header';
import { SeriesDetails } from '@/components/series-details';
import { Star, Tv } from 'lucide-react';

export default async function SeriesPage({ params }: { params: { id: string } }) {
  let series = await getSeries(params.id);

  if (!series) {
    const id = parseInt(params.id, 10);
    if (isNaN(id)) {
      return (
        <div className="flex min-h-screen w-full flex-col">
          <Header />
          <main className="flex-1 flex items-center justify-center">
              <h1 className="text-2xl font-bold">ID de serie inválido.</h1>
          </main>
        </div>
      );
    }
    series = {
      id: id,
      name: `Serie ${params.id}`,
      overview: 'Descripción no disponible. Intenta reproducir para buscar fuentes de video.',
      poster_path: `https://placehold.co/500x750/233a56/FFFFFF?text=Poster`,
      backdrop_path: `https://placehold.co/1280x720/233a56/FFFFFF?text=Backdrop`,
      vote_average: 0,
      first_air_date: '',
    };
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="relative h-64 md:h-96 w-full">
          <Image
            src={series.backdrop_path}
            alt={`Backdrop for ${series.name}`}
            fill
            className="object-cover"
            priority
            data-ai-hint="series scene"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>
        <div className="container -mt-24 md:-mt-40 relative z-10 px-4 md:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-48 md:w-64 flex-shrink-0">
              <div className="aspect-[2/3] relative rounded-lg overflow-hidden shadow-2xl">
                <Image
                  src={series.poster_path}
                  alt={series.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 30vw, 20vw"
                  data-ai-hint="series poster"
                />
              </div>
            </div>
            <div className="flex-1 pt-4 md:pt-12">
              <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline mb-2 text-primary">
                {series.name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-4">
                <span>{series.first_air_date ? series.first_air_date.split('-')[0] : 'N/A'}</span>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-primary fill-primary" />
                  <span>{series.vote_average.toFixed(1)}</span>
                </div>
                {series.number_of_seasons && (
                    <div className="flex items-center gap-1">
                        <Tv className="w-4 h-4" />
                        <span>{series.number_of_seasons} Temporada(s)</span>
                    </div>
                )}
              </div>
              <p className="max-w-prose text-foreground/80 mb-6">{series.overview}</p>
            </div>
          </div>
        </div>
        <div className="container px-4 md:px-6 lg:px-8 py-8">
            <SeriesDetails series={series} />
        </div>
      </main>
    </div>
  );
}
