'use server';

import { scrapeVideoUrls } from '@/lib/scraper';
import type { ContentType } from '@/types';
import { getPopularMovies, searchMulti, getSeasonEpisodes, getMovie as getMovieFromTMDB, getSeries as getSeriesFromTMDB } from '@/lib/tmdb';
import type { Movie, Episode, Series } from '@/types/tmdb';
import { doc, updateDoc, increment, setDoc, getDoc, collection, query, orderBy, limit, getDocs, writeBatch, documentId, startAfter, arrayUnion } from 'firebase/firestore';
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

  // For movies, check our advanced cache first
  if (contentType === 'movie' && firestore) {
    const docRef = doc(firestore, 'content', contentId);
    try {
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            const data = docSnap.data() as ContentData;

            // 1. Admin override is king
            if (data.overrideUrl) {
                return {
                    urls: [data.overrideUrl],
                    reason: 'Usando URL personalizada del administrador.',
                    fromScraping: false,
                };
            }

            const availableUrls = new Set<string>();
            
            // 2. Add user-submitted URLs (high priority)
            if (data.userSubmittedUrls && data.userSubmittedUrls.length > 0) {
                data.userSubmittedUrls.forEach(url => availableUrls.add(url));
            }

            // 3. Add valid cached scraped URLs
            const CACHE_STALE_MINUTES = 60 * 24; // 1 day
            if (data.scrapedUrls && data.scrapedAt) {
                const now = new Date();
                const scrapedAt = new Date(data.scrapedAt);
                const diffMinutes = (now.getTime() - scrapedAt.getTime()) / (1000 * 60);

                if (diffMinutes < CACHE_STALE_MINUTES) {
                    data.scrapedUrls.forEach(url => availableUrls.add(url));
                }
            }

            if (availableUrls.size > 0) {
                 return {
                    urls: Array.from(availableUrls),
                    reason: 'Usando enlaces de la comunidad y de caché.',
                    fromScraping: false,
                };
            }
        }
    } catch (error) {
        console.error("Error fetching from Firestore cache:", error);
    }
  }
  
  // 4. Scrape for a new link (for series or if movie cache is empty/stale)
  try {
    const newUrls = await scrapeVideoUrls(contentType, contentId, imdbId, season, episode);
    
    if (!newUrls || newUrls.length === 0) {
        throw new Error('No se encontraron fuentes de video durante el raspado.');
    }

    // For movies, we should cache the newly scraped results.
    if (contentType === 'movie' && firestore) {
        const docRef = doc(firestore, 'content', contentId);
        const payload = {
            scrapedUrls: newUrls,
            scrapedAt: new Date().toISOString()
        };
        await setDoc(docRef, payload, { merge: true });
    }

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

export async function addUserSubmittedUrl(contentId: string, url: string): Promise<{ success: boolean; error?: string }> {
  if (!firestore) return { success: false, error: 'Firestore no está inicializado' };

  try {
    const docRef = doc(firestore, 'content', contentId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        await updateDoc(docRef, {
            userSubmittedUrls: arrayUnion(url)
        });
    } else {
        await setDoc(docRef, {
            userSubmittedUrls: [url],
            createdAt: new Date().toISOString()
        });
    }
    
    return { success: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Ocurrió un error desconocido.';
    console.error('Error adding user-submitted URL:', message);
    return { success: false, error: message };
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

export async function setOverrideUrl(contentId: string, url: string): Promise<{ success: boolean; error?: string }> {
  if (!firestore) return { success: false, error: 'Firestore no está inicializado' };

  try {
    const docRef = doc(firestore, 'content', contentId);
    await setDoc(docRef, { overrideUrl: url }, { merge: true });
    return { success: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Ocurrió un error desconocido.';
    console.error('Error setting override URL:', message);
    return { success: false, error: message };
  }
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

export async function importContentFromCsv(csvString: string): Promise<{success: boolean, error?: string, updatedCount?: number}> {
    if (!firestore) return { success: false, error: "Firestore no está inicializado." };

    const lines = csvString.trim().split('\n');
    const headerLine = lines.shift()?.trim();
    if (!headerLine) return { success: false, error: "Archivo CSV vacío o con formato incorrecto." };

    const headers = headerLine.split(',');
    
    const idIndex = headers.indexOf('id');
    const urlIndex = headers.indexOf('overrideUrl');
    
    if (idIndex === -1 || urlIndex === -1) {
        return { success: false, error: 'El CSV debe contener las columnas "id" y "overrideUrl".' };
    }

    try {
        let batch = writeBatch(firestore);
        let opCount = 0;
        let updatedCount = 0;
        
        for (const line of lines) {
            if (!line.trim()) continue;

            const values = line.split(',');
            const contentId = values[idIndex]?.trim();
            const overrideUrl = values[urlIndex]?.trim() || "";

            if (contentId) {
                const docRef = doc(firestore, 'content', contentId);
                batch.set(docRef, { overrideUrl: overrideUrl }, { merge: true });
                opCount++;
                updatedCount++;
            }

            if (opCount === 499) {
                await batch.commit();
                batch = writeBatch(firestore);
                opCount = 0;
            }
        }
        
        if (opCount > 0) {
            await batch.commit();
        }

        return { success: true, updatedCount };
    } catch(e) {
        const error = e instanceof Error ? e.message : 'Error desconocido durante la importación.';
        console.error('Error importing CSV', error);
        return { success: false, error };
    }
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
