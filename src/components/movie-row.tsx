'use client';

import Link from 'next/link';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import type { Movie } from '@/types/tmdb';
import { MovieCard } from './movie-card';

interface MovieRowProps {
  movies: Movie[];
  title: string;
}

export function MovieRow({ movies, title }: MovieRowProps) {
  if (!movies || movies.length === 0) return null;

  return (
    <div className="w-full space-y-3 sm:space-y-4">
      <div className="container px-4 md:px-6 lg:px-8">
        <h2 className="text-xl font-bold tracking-tighter sm:text-2xl">
          {title}
        </h2>
      </div>
      <div className="relative">
        <Carousel
          opts={{
            align: 'start',
            dragFree: true,
            slidesToScroll: 2,
          }}
          className="w-full"
        >
          <CarouselContent className="pl-4 md:pl-6 lg:pl-8">
            {movies.map((movie) => {
                const mediaType = movie.media_type || 'movie';
                return (
                  <CarouselItem key={movie.id} className="basis-1/3 sm:basis-1/4 md:basis-1/5 lg:basis-1/6 xl:basis-1/7 2xl:basis-1/8">
                    <Link href={`/${mediaType}/${movie.id}`} className="group block p-1 md:p-2">
                      <MovieCard movie={movie} />
                    </Link>
                  </CarouselItem>
                )
            })}
          </CarouselContent>
          <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 z-10 hidden sm:flex bg-background/50 hover:bg-background" />
          <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 z-10 hidden sm:flex bg-background/50 hover:bg-background" />
        </Carousel>
      </div>
    </div>
  );
}
