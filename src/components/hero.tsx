import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Info, PlayCircle } from 'lucide-react';
import type { Movie } from '@/types/tmdb';

export function Hero({ movie }: { movie: Movie }) {
  const mediaType = movie.media_type || 'movie';
  const title = movie.title;
  
  return (
    <div className="relative h-[60vh] md:h-[80vh] w-full">
      <div className="absolute inset-0">
        <Image
          src={movie.backdrop_path}
          alt={`Backdrop for ${title}`}
          fill
          className="object-cover"
          priority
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
              <Link href={`/${mediaType}/${movie.id}`}>
                <Button size="lg" className="bg-primary hover:bg-primary/80 text-primary-foreground">
                  <PlayCircle className="mr-2 h-5 w-5" />
                  Ver Ahora
                </Button>
              </Link>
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
  );
}
