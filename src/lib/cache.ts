import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import type { ContentData } from '@/types/firebase';

const CONTENT_COLLECTION = 'content';
const CACHE_STALE_MINUTES = 60 * 24; // 1 day

export async function getOverrideUrl(contentId: string): Promise<string | null> {
    if (!firestore) return null;
    const docRef = doc(firestore, CONTENT_COLLECTION, contentId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        const data = docSnap.data() as ContentData;
        return data.overrideUrl || null;
    }
    return null;
}

export async function setOverrideUrl(contentId: string, url: string): Promise<void> {
    if (!firestore) throw new Error("Firestore not initialized");
    const docRef = doc(firestore, CONTENT_COLLECTION, contentId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        await updateDoc(docRef, { overrideUrl: url });
    } else {
        await setDoc(docRef, { overrideUrl: url });
    }
}


interface CachedVideo {
  urls: string[];
  scrapedAt: string; // ISO string
}

export async function getCachedVideo(contentId: string): Promise<CachedVideo | null> {
  if (!firestore) return null;
  const docRef = doc(firestore, CONTENT_COLLECTION, contentId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data() as ContentData;
    if (data.scrapedUrls && data.scrapedAt) {
      const now = new Date();
      const scrapedAt = new Date(data.scrapedAt);
      const diffMinutes = (now.getTime() - scrapedAt.getTime()) / (1000 * 60);

      if (diffMinutes < CACHE_STALE_MINUTES) {
        return {
          urls: data.scrapedUrls,
          scrapedAt: data.scrapedAt,
        };
      }
    }
  }
  return null;
}

export async function setCachedVideo(contentId: string, data: CachedVideo): Promise<void> {
    if (!firestore) throw new Error("Firestore not initialized");
    const docRef = doc(firestore, CONTENT_COLLECTION, contentId);
    const docSnap = await getDoc(docRef);

    const partialData = {
        scrapedUrls: data.urls,
        scrapedAt: data.scrapedAt,
    }

    if (docSnap.exists()) {
        await updateDoc(docRef, partialData);
    } else {
        await setDoc(docRef, partialData);
    }
}
