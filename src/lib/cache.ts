/**
 * MOCK CACHE (Firestore Simulation)
 * This file simulates a Firestore database using a simple in-memory Map.
 * In a real application, you would replace this with actual Firebase Firestore calls.
 * This allows us to develop and test the caching logic without a full Firebase setup.
 */

interface CachedVideo {
  urls: string[];
  scrapedAt: string; // ISO string
}

const videoCache = new Map<string, CachedVideo>();

// Initialize with some old data to test the AI freshener
const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
videoCache.set('4', {
  urls: ['https://archive.org/download/ElephantsDream/ed_1024_512kb.mp4'],
  scrapedAt: oneWeekAgo,
});

export async function getCachedVideo(contentId: string): Promise<CachedVideo | null> {
  // Simulate async nature of a database call
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const cachedData = videoCache.get(contentId);
  console.log(`[Cache] Get for ID ${contentId}: ${cachedData ? 'Found' : 'Not Found'}`);
  return cachedData || null;
}

export async function setCachedVideo(contentId: string, data: CachedVideo): Promise<void> {
  // Simulate async nature of a database call
  await new Promise(resolve => setTimeout(resolve, 100));

  videoCache.set(contentId, data);
  console.log(`[Cache] Set for ID ${contentId}:`, data);
}
