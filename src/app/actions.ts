'use server';

import { getCachedVideo, setCachedVideo } from '@/lib/cache';
import { scrapeVideoUrl } from '@/lib/scraper';
import { intelligentLinkFreshener } from '@/ai/flows/intelligent-link-freshener';
import type { UserFreshnessPreference, ContentType } from '@/types';
import { getPopularMovies, searchMovies } from '@/lib/tmdb';
import type { Movie } from '@/types/tmdb';

interface GetVideoParams {
  contentId: string;
  title: string;
  contentType: ContentType;
  preference: UserFreshnessPreference;
}

interface GetVideoResult {
  url: string | null;
  reason: string;
}

export async function getVideo(params: GetVideoParams): Promise<GetVideoResult> {
  const { contentId, title, contentType, preference } = params;

  const cachedData = await getCachedVideo(contentId);

  if (cachedData) {
    try {
      const freshnessCheck = await intelligentLinkFreshener({
        cachedLinkUrl: cachedData.url,
        lastScrapedAt: cachedData.scrapedAt,
        contentTitle: title,
        contentType: contentType,
        userFreshnessPreference: preference,
      });

      if (freshnessCheck.isFresh) {
        return {
          url: cachedData.url,
          reason: `Usando enlace de caché. ${freshnessCheck.reason}`,
        };
      } else {
         // Fall through to rescrape
         console.log('AI recommended rescrape:', freshnessCheck.reason);
      }
    } catch (aiError) {
      console.error("AI freshness check failed:", aiError);
      // Fallback: if AI fails, proceed to rescrape but log the error.
    }
  }

  // Scrape for a new link if no cache or cache is stale
  try {
    const newUrl = await scrapeVideoUrl(title);
    
    await setCachedVideo(contentId, {
      url: newUrl,
      scrapedAt: new Date().toISOString(),
    });

    return {
      url: newUrl,
      reason: 'Se obtuvo un nuevo enlace de video.',
    };
  } catch (scrapeError) {
    console.error("Scraping failed:", scrapeError);
    return {
      url: null,
      reason: 'No se pudo obtener un nuevo enlace de video. Por favor, inténtalo de nuevo más tarde.'
    };
  }
}

export async function getMoreMovies({ query, page }: { query: string; page: number }): Promise<{ movies: Movie[], hasMore: boolean }> {
  if (query) {
    return searchMovies(query, page);
  }
  return getPopularMovies(page);
}
