'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Info, PlayCircle, AlertTriangle } from 'lucide-react';
import type { Movie } from '@/types/tmdb';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

export function Hero({ movies }: { movies: Movie[] }) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const { user } = useAuth();

  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  React.useEffect(() => {
    if (!api) {
      return;
    }

    setCurrent(api.selectedScrollSnap());

    const onSelect = () => {
      setCurrent(api.selectedScrollSnap());
    };

    api.on('select', onSelect);

    return () => {
      api.off('select', onSelect);
    };
  }, [api]);

  if (!movies || movies.length === 0) {
    return (
        <div className="relative h-[60vh] md:h-[80vh] w-full bg-muted flex items-center justify-center">
            <p className="text-muted-foreground">No hay películas para mostrar</p>
        </div>
    );
  }

  return (
    <div className="relative h-[60vh] md:h-[80vh] w-full">
      <Carousel
        setApi={setApi}
        plugins={[plugin.current]}
        className="w-full h-full"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
      >
        <CarouselContent className="h-full">
          {movies.map((movie, index) => {
            const mediaType = movie.media_type || (movie.title ? 'movie' : 'tv');
            const title = movie.title || (movie as any).name;
            return (
              <CarouselItem key={index} className="h-full">
                <div className="relative w-full h-full">
                  <div className="absolute inset-0">
                    <Image
                      src={movie.backdrop_path}
                      alt={`Backdrop for ${title}`}
                      fill
                      className="object-cover"
                      priority={index === 0}
                      data-ai-hint="movie scene"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-background via-background/10 to-transparent" />
                  </div>
                  <div className="relative z-10 flex h-full items-end pb-12 md:pb-20">
                    <div className="container px-4 md:px-6 lg:px-8">
                      <div className="max-w-xl">
                        <h1 className="text-3xl font-black tracking-tighter sm:text-4xl md:text-6xl lg:text-7xl font-headline mb-4 text-primary shadow-2xl">
                          {title}
                        </h1>
                        <p className="max-w-prose text-foreground/80 md:text-lg mb-6 line-clamp-3">
                          {movie.overview}
                        </p>
                        <div className="flex flex-wrap items-center gap-4">
                           {user ? (
                             <Button asChild size="lg" className="bg-primary hover:bg-primary/80 text-primary-foreground">
                                <Link href={`/watch/${mediaType}/${movie.id}?title=${encodeURIComponent(title)}`}>
                                  <PlayCircle className="mr-2 h-5 w-5" />
                                  Ver Ahora
                                </Link>
                              </Button>
                           ) : (
                            <Button asChild size="lg" variant="outline" className="bg-yellow-400 text-yellow-900 hover:bg-yellow-500 font-bold border-yellow-500">
                                <Link href="/login">
                                    <AlertTriangle className="mr-2 h-5 w-5" /> 
                                    Iniciar Sesión para Ver
                                </Link>
                            </Button>
                           )}
                          <Link href={`/${mediaType}/${movie.id}`}>
                            <Button size="lg" variant="outline" className="bg-card/50 backdrop-blur-sm">
                              <Info className="mr-2 h-5 w-5" />
                              Más Información
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {movies.map((_, index) => (
          <button
            key={index}
            onClick={() => api?.scrollTo(index)}
            className={cn(
              'h-2 w-2 rounded-full transition-all',
              current === index ? 'w-6 bg-primary' : 'bg-white/50'
            )}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
