'use server';

import { getCachedVideo, setCachedVideo, getOverrideUrl } from '@/lib/cache';
import { scrapeVideoUrls } from '@/lib/scraper';
import type { ContentType } from '@/types';
import { getPopularMovies, searchMulti, getSeasonEpisodes } from '@/lib/tmdb';
import type { Movie, Episode } from '@/types/tmdb';

interface GetVideoParams {
  contentId: string;
  contentType: ContentType;
  imdbId?: string | null;
  season?: number;
  episode?: number;
}

interface GetVideoResult {
  urls: string[] | null;
  reason: string;
  fromScraping: boolean;
}

export async function getVideo(params: GetVideoParams): Promise<GetVideoResult> {
  const { contentId, contentType, imdbId, season, episode } = params;

  // 1. Check for admin override (only for full movies)
  if (contentType === 'movie') {
    const overrideUrl = await getOverrideUrl(contentId);
    if (overrideUrl) {
      return {
        urls: [overrideUrl],
        reason: 'Usando URL personalizada del administrador.',
        fromScraping: false,
      };
    }
  }

  // 2. Check Firestore cache (movies only)
  if (contentType === 'movie') {
    const cachedData = await getCachedVideo(contentId);
    if (cachedData && cachedData.urls.length > 0) {
      return {
        urls: cachedData.urls,
        reason: 'Usando enlaces de caché.',
        fromScraping: false,
      };
    }
  }

  // 3. Scrape for a new link
  try {
    const newUrls = await scrapeVideoUrls(contentType, contentId, imdbId, season, episode);
    
    if (!newUrls || newUrls.length === 0) {
        throw new Error('No se encontraron fuentes de video durante el raspado.');
    }

    // 4. Client will store in Firestore cache for movies.
    return {
      urls: newUrls,
      reason: 'Se obtuvieron nuevas fuentes de video.',
      fromScraping: true,
    };
  } catch (scrapeError) {
    console.error("Scraping failed:", scrapeError);
    const message = scrapeError instanceof Error ? scrapeError.message : 'No se pudo obtener un nuevo enlace de video. Por favor, inténtalo de nuevo más tarde.';
    return {
      urls: null,
      reason: message,
      fromScraping: false,
    };
  }
}

export async function getSeasonEpisodesAction(tvId: number, seasonNumber: number): Promise<Episode[]> {
  return getSeasonEpisodes(tvId, seasonNumber);
}

export async function getMoreContent({ query, page }: { query: string; page: number }): Promise<{ movies: Movie[], hasMore: boolean }> {
  if (query) {
    return searchMulti(query, page);
  }
  return getPopularMovies(page);
}
