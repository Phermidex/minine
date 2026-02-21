'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import type { Movie } from '@/types/tmdb';

interface TrendingMoviesProps {
  movies: Movie[];
}

export function TrendingMovies({ movies }: TrendingMoviesProps) {
  return (
    <div className="relative">
      <Carousel
        opts={{
          align: 'start',
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-4">
          {movies.map((movie) => (
            <CarouselItem key={movie.id} className="pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-1/6">
              <Link href={`/movie/${movie.id}`} className="group block">
                <div className="overflow-hidden rounded-lg aspect-[2/3] relative transition-transform duration-300 group-hover:scale-105 shadow-lg">
                  <Image
                    src={movie.poster_path}
                    alt={movie.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                    data-ai-hint="movie poster"
                  />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-transparent" />
                   <div className="absolute bottom-0 p-3 text-white">
                     <h3 className="font-bold text-sm truncate">{movie.title}</h3>
                   </div>
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 z-10 hidden sm:flex" />
        <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 z-10 hidden sm:flex" />
      </Carousel>
    </div>
  );
}
