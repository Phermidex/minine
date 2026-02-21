'use server';

import { getCachedVideo, setCachedVideo, getOverrideUrl } from '@/lib/cache';
import { scrapeVideoUrls } from '@/lib/scraper';
import type { ContentType } from '@/types';
import { getPopularMovies, searchMulti } from '@/lib/tmdb';
import type { Movie } from '@/types/tmdb';

interface GetVideoParams {
  contentId: string;
  contentType: ContentType;
  imdbId?: string | null;
}

interface GetVideoResult {
  urls: string[] | null;
  reason: string;
  fromScraping: boolean;
}

export async function getVideo(params: GetVideoParams): Promise<GetVideoResult> {
  const { contentId, contentType, imdbId } = params;

  // 1. Check for admin override
  const overrideUrl = await getOverrideUrl(contentId);
  if (overrideUrl) {
    return {
      urls: [overrideUrl],
      reason: 'Usando URL personalizada del administrador.',
      fromScraping: false,
    };
  }

  // 2. Check Firestore cache
  const cachedData = await getCachedVideo(contentId);
  if (cachedData && cachedData.urls.length > 0) {
    return {
      urls: cachedData.urls,
      reason: 'Usando enlaces de caché.',
      fromScraping: false,
    };
  }

  // 3. Scrape for a new link
  try {
    const newUrls = await scrapeVideoUrls(contentType, contentId, imdbId);
    
    if (!newUrls || newUrls.length === 0) {
        throw new Error('No se encontraron fuentes de video durante el raspado.');
    }

    // 4. Client will store in Firestore cache.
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

export async function getMoreContent({ query, page }: { query: string; page: number }): Promise<{ movies: Movie[], hasMore: boolean }> {
  if (query) {
    return searchMulti(query, page);
  }
  return getPopularMovies(page);
}
