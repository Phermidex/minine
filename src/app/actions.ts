'use server';

import { getCachedVideo, setCachedVideo } from '@/lib/cache';
import { scrapeVideoUrls } from '@/lib/scraper';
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
  urls: string[] | null;
  reason: string;
}

export async function getVideo(params: GetVideoParams): Promise<GetVideoResult> {
  const { contentId, title, contentType, preference } = params;

  const cachedData = await getCachedVideo(contentId);

  if (cachedData && cachedData.urls.length > 0) {
    try {
      const freshnessCheck = await intelligentLinkFreshener({
        cachedLinkUrl: cachedData.urls[0], // Use the first URL for the freshness check
        lastScrapedAt: cachedData.scrapedAt,
        contentTitle: title,
        contentType: contentType,
        userFreshnessPreference: preference,
      });

      if (freshnessCheck.isFresh) {
        return {
          urls: cachedData.urls,
          reason: `Usando enlaces de caché. ${freshnessCheck.reason}`,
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
    const newUrls = await scrapeVideoUrls(title);
    
    if (!newUrls || newUrls.length === 0) {
        throw new Error('No se encontraron fuentes de video durante el raspado.');
    }

    await setCachedVideo(contentId, {
      urls: newUrls,
      scrapedAt: new Date().toISOString(),
    });

    return {
      urls: newUrls,
      reason: 'Se obtuvieron nuevas fuentes de video.',
    };
  } catch (scrapeError) {
    console.error("Scraping failed:", scrapeError);
    const message = scrapeError instanceof Error ? scrapeError.message : 'No se pudo obtener un nuevo enlace de video. Por favor, inténtalo de nuevo más tarde.';
    return {
      urls: null,
      reason: message
    };
  }
}

export async function getMoreMovies({ query, page }: { query: string; page: number }): Promise<{ movies: Movie[], hasMore: boolean }> {
  if (query) {
    return searchMovies(query, page);
  }
  return getPopularMovies(page);
}
