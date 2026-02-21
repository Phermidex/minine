'use server';

import { getCachedVideo, setCachedVideo, getOverrideUrl } from '@/lib/cache';
import { scrapeVideoUrls } from '@/lib/scraper';
import type { ContentType } from '@/types';
import { getPopularMovies, searchMulti, getSeasonEpisodes } from '@/lib/tmdb';
import type { Movie, Episode } from '@/types/tmdb';
import { doc, updateDoc, increment, setDoc, getDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import type { ContentData } from '@/types/firebase';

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

export async function incrementViewCount(contentId: string, contentType: 'movie' | 'tv', title: string) {
    if (!firestore) return;
    const docRef = doc(firestore, 'content', contentId);
    
    try {
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            const updatePayload: any = {
                viewCount: increment(1),
                title: title,
                media_type: contentType,
            };
            if (!data.createdAt) {
                updatePayload.createdAt = new Date().toISOString();
            }
            await updateDoc(docRef, updatePayload);
        } else {
            await setDoc(docRef, {
                title: title,
                media_type: contentType,
                viewCount: 1,
                createdAt: new Date().toISOString()
            });
        }
    } catch (error) {
        console.error("Failed to update content data:", error);
    }
}

export async function getAdminDashboardData(): Promise<{ mostViewed: (ContentData & {id: string})[], recentlyAdded: (ContentData & {id: string})[] }> {
    if (!firestore) return { mostViewed: [], recentlyAdded: [] };

    const contentRef = collection(firestore, 'content');

    const mostViewedQuery = query(contentRef, orderBy('viewCount', 'desc'), limit(10));
    const mostViewedSnap = await getDocs(mostViewedQuery);
    const mostViewed = mostViewedSnap.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as ContentData & { id: string }))
        .filter(item => item.viewCount && item.viewCount > 0);

    const recentlyAddedQuery = query(contentRef, orderBy('createdAt', 'desc'), limit(10));
    const recentlyAddedSnap = await getDocs(recentlyAddedQuery);
    const recentlyAdded = recentlyAddedSnap.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as ContentData & { id: string }))
        .filter(item => item.createdAt);

    return { mostViewed, recentlyAdded };
}
