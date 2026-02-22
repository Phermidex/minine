'use server';

import { scrapeVideoUrls } from '@/lib/scraper';
import type { ContentType } from '@/types';
import { getPopularMovies, searchMulti, getSeasonEpisodes, getMovie as getMovieFromTMDB, getSeries as getSeriesFromTMDB } from '@/lib/tmdb';
import type { Movie, Episode, Series } from '@/types/tmdb';
import { doc, getDoc, collection, query, orderBy, limit, getDocs, documentId, startAfter } from 'firebase/firestore';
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
  const CACHE_STALE_MINUTES = 60 * 24; // 1 day

  const docRef = firestore ? doc(firestore, 'content', contentId) : null;
  
  try {
    // 1. Admin override is king
    if (docRef) {
        const docSnap = await getDoc(docRef);
        const docData = docSnap?.exists() ? docSnap.data() as ContentData : null;
        if (docData?.overrideUrl) {
            return {
                urls: [docData.overrideUrl],
                reason: 'Usando URL personalizada del administrador.',
                fromScraping: false,
            };
        }
    }
    
    // 2. Try scraping for fresh URLs
    const scrapedUrls = await scrapeVideoUrls(contentType, contentId, imdbId, season, episode);
    
    if (scrapedUrls && scrapedUrls.length > 0) {
        // Caching is now handled on the client-side to ensure auth context
        return {
            urls: scrapedUrls,
            reason: 'Se encontraron nuevas fuentes de video.',
            fromScraping: true, // This flag tells the client to cache it
        };
    }

    // 3. If scraping fails, try stale cache as a last resort
    if (docRef) {
        const docSnap = await getDoc(docRef);
        const docData = docSnap?.exists() ? docSnap.data() as ContentData : null;
        if (docData?.scrapedUrls && docData.scrapedUrls.length > 0) {
            const isStale = docData.scrapedAt 
                ? (new Date().getTime() - new Date(docData.scrapedAt).getTime()) / (1000 * 60) > CACHE_STALE_MINUTES
                : true;

            return {
                urls: docData.scrapedUrls,
                reason: `No se encontraron nuevas fuentes, usando enlaces de caché ${isStale ? 'antiguos' : 'recientes'}.`,
                fromScraping: false,
            };
        }
    }
    
    throw new Error('No se encontraron fuentes de video.');

  } catch (error) {
    console.error("Failed to get video:", error);
    const message = error instanceof Error ? error.message : 'No se pudo obtener el enlace de video. Por favor, inténtalo de nuevo más tarde.';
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

export async function getMovieAction(id: string): Promise<Movie | undefined> {
    return getMovieFromTMDB(id);
}

export async function getSeriesAction(id: string): Promise<Series | undefined> {
    return getSeriesFromTMDB(id);
}

export async function getMoreContent({ query, page }: { query: string; page: number }): Promise<{ movies: Movie[], hasMore: boolean }> {
  if (query) {
    return searchMulti(query, page);
  }
  return getPopularMovies(page);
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

export async function exportContentToCsv(): Promise<string> {
    if (!firestore) throw new Error("Firestore no está inicializado.");
    
    const contentRef = collection(firestore, 'content');
    const contentSnap = await getDocs(contentRef);
    
    if (contentSnap.empty) {
        return "id,title,media_type,overrideUrl\n";
    }

    const headers = "id,title,media_type,overrideUrl\n";
    const rows = contentSnap.docs.map(doc => {
        const data = doc.data() as ContentData;
        const id = doc.id;
        const title = data.title ? `"${data.title.replace(/"/g, '""')}"` : '';
        const media_type = data.media_type || '';
        const overrideUrl = data.overrideUrl || '';
        return `${id},${title},${media_type},${overrideUrl}`;
    }).join('\n');
    
    return headers + rows;
}

export async function getPaginatedContent({ lastVisibleId, limit: pageSize }: { lastVisibleId?: string | null; limit: number }): Promise<{ items: (ContentData & {id: string})[], nextCursor: string | null }> {
    if (!firestore) return { items: [], nextCursor: null };

    const contentRef = collection(firestore, 'content');
    let q;

    if (lastVisibleId) {
        const lastVisibleDoc = await getDoc(doc(firestore, 'content', lastVisibleId));
         if (!lastVisibleDoc.exists()) {
             return { items: [], nextCursor: null };
        }
        q = query(contentRef, orderBy(documentId()), startAfter(lastVisibleDoc), limit(pageSize));
    } else {
        q = query(contentRef, orderBy(documentId()), limit(pageSize));
    }

    try {
        const querySnapshot = await getDocs(q);
        
        const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ContentData & { id: string }));
        
        const lastDoc = querySnapshot.docs[querySnapshot.docs.length - 1];
        const nextCursor = lastDoc ? lastDoc.id : null;

        if (querySnapshot.docs.length < pageSize) {
            return { items, nextCursor: null };
        }

        return { items, nextCursor };

    } catch (error) {
        console.error("Failed to get paginated content:", error);
        return { items: [], nextCursor: null };
    }
}
