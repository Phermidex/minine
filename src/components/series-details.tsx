'use client';

import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TrailerPlayer } from '@/components/trailer-player';
import { useToast } from '@/hooks/use-toast';
import { getSeasonEpisodesAction } from '@/app/actions';
import type { Series, Episode } from '@/types/tmdb';
import { EpisodeCard } from './episode-card';
import { Skeleton } from './ui/skeleton';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export function SeriesDetails({ series }: { series: Series }) {
  const [activeSeason, setActiveSeason] = useState<string | undefined>();
  const [episodes, setEpisodes] = useState<Record<number, Episode[]>>({});
  const [loadingEpisodes, setLoadingEpisodes] = useState<Record<number, boolean>>({});

  const [loadingEpisode, setLoadingEpisode] = useState<{season: number, episode: number} | null>(null);
  const [isTrailerPlayerOpen, setIsTrailerPlayerOpen] = useState(false);
  
  const { toast } = useToast();
  const router = useRouter();

  const trailer = series.videos?.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');

  const handleSeasonToggle = async (seasonNumber: number) => {
    const seasonString = seasonNumber.toString();
    // This allows toggling the accordion item
    if (activeSeason === seasonString) {
      setActiveSeason(undefined);
      return;
    }
    setActiveSeason(seasonString);

    if (!episodes[seasonNumber]) {
      setLoadingEpisodes(prev => ({ ...prev, [seasonNumber]: true }));
      try {
        const fetchedEpisodes = await getSeasonEpisodesAction(series.id, seasonNumber);
        setEpisodes(prev => ({ ...prev, [seasonNumber]: fetchedEpisodes }));
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudieron cargar los episodios.',
        });
      } finally {
        setLoadingEpisodes(prev => ({ ...prev, [seasonNumber]: false }));
      }
    }
  };

  const handleWatchEpisode = (season: number, episode: number) => {
    setLoadingEpisode({ season, episode });
    
    const searchParams = new URLSearchParams();
    searchParams.set('title', series.name);
    if (series.external_ids?.imdb_id) {
        searchParams.set('imdbId', series.external_ids.imdb_id);
    }
    searchParams.set('season', season.toString());
    searchParams.set('episode', episode.toString());

    router.push(`/watch/series/${series.id}?${searchParams.toString()}`);
  };
  
  const handleWatchTrailer = () => {
    if (trailer) {
      setIsTrailerPlayerOpen(true);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-4 mb-8">
        {trailer && (
            <Button size="lg" variant="outline" onClick={handleWatchTrailer}>
                <Video className="mr-2 h-5 w-5" />
                Ver Trailer
            </Button>
        )}
      </div>

      <h2 className="text-2xl font-bold mb-4">Temporadas</h2>
      <Accordion
        type="single"
        collapsible
        className="w-full"
        value={activeSeason}
        onValueChange={(value) => value && handleSeasonToggle(Number(value))}
      >
        {series.seasons
          ?.filter(s => s.season_number > 0 && s.episode_count > 0) // filter out "Specials" and empty seasons
          .map(season => (
          <AccordionItem value={season.season_number.toString()} key={season.id}>
            <AccordionTrigger>
              <div className="flex items-center gap-4 text-left">
                <div className="w-16 flex-shrink-0">
                  <div className="aspect-[2/3] relative rounded-md overflow-hidden bg-muted">
                    <Image
                      src={season.poster_path}
                      alt={season.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold">{season.name}</h3>
                    <p className="text-sm text-muted-foreground">{season.episode_count} episodios &bull; {season.air_date?.split('-')[0]}</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              {loadingEpisodes[season.season_number] && (
                <div className="space-y-4 py-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
              )}
              {episodes[season.season_number] && (
                <div className="flex flex-col gap-4 py-4">
                  {episodes[season.season_number].map(episode => (
                    <EpisodeCard 
                      key={episode.id} 
                      episode={episode}
                      onWatch={handleWatchEpisode}
                      isLoading={loadingEpisode?.season === episode.season_number && loadingEpisode?.episode === episode.episode_number}
                    />
                  ))}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <TrailerPlayer
        isOpen={isTrailerPlayerOpen}
        onOpenChange={setIsTrailerPlayerOpen}
        videoKey={trailer?.key ?? null}
        title={`${series.name} - Trailer`}
      />
    </>
  );
}
