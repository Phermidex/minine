export interface UserProfile {
    email: string;
    displayName?: string;
    role: 'user' | 'admin' | 'editor';
}

export interface ContentData {
    overrideUrl?: string;
    scrapedUrls?: string[];
    userSubmittedUrls?: string[];
    scrapedAt?: string; // ISO String
    title?: string;
    media_type?: 'movie' | 'tv';
    viewCount?: number;
    createdAt?: string; // ISO String
}
