import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Movie } from '@/types/tmdb';

interface MovieCardProps {
  movie: Movie;
}

export function MovieCard({ movie }: MovieCardProps) {
  return (
    <Card className="overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1">
      <CardContent className="p-0">
        <div className="aspect-[2/3] relative">
          <Image
            src={movie.poster_path}
            alt={movie.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
            data-ai-hint="movie poster"
          />
        </div>
        <div className="p-3">
          <h3 className="font-semibold text-sm truncate group-hover:text-primary">{movie.title}</h3>
          <p className="text-xs text-muted-foreground">{movie.release_date.split('-')[0]}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function MovieCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <Skeleton className="aspect-[2/3] w-full" />
        <div className="p-3 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/4" />
        </div>
      </CardContent>
    </Card>
  );
}
