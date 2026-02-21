'use client';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, PlayCircle } from 'lucide-react';
import type { Episode } from '@/types/tmdb';

interface EpisodeCardProps {
  episode: Episode;
  onWatch: (season: number, episode: number) => void;
  isLoading: boolean;
}

export function EpisodeCard({ episode, onWatch, isLoading }: EpisodeCardProps) {
  return (
    <Card className="flex flex-col md:flex-row overflow-hidden bg-card/50">
      <div className="md:w-1/3 relative aspect-video bg-muted">
        <Image
          src={episode.still_path}
          alt={`Episodio ${episode.episode_number}: ${episode.name}`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      <CardContent className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h4 className="font-bold">{`Episodio ${episode.episode_number}: ${episode.name}`}</h4>
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{episode.overview}</p>
        </div>
        <Button 
          size="sm" 
          className="mt-4 self-start" 
          onClick={() => onWatch(episode.season_number, episode.episode_number)}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlayCircle className="mr-2 h-4 w-4" />}
          {isLoading ? 'Cargando...' : 'Ver Episodio'}
        </Button>
      </CardContent>
    </Card>
  );
}
