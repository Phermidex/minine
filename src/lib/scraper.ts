/**
 * Genera URLs de incrustación de video de varios proveedores de terceros.
 * Para mayor fiabilidad, construimos las URL directamente utilizando
 * los puntos finales de API de incrustación conocidos de estos servicios.
 * Se da prioridad a los proveedores que suelen ofrecer contenido en español.
 */
import type { ContentType } from '@/types';

export async function scrapeVideoUrls(contentType: ContentType, contentId: string, imdbId?: string | null, season?: number, episode?: number): Promise<string[]> {
  const tmdbId = contentId;
  const providers: string[] = [];

  if (contentType === 'series') {
    if (!season || !episode) return [];
    
    // Prioridad 1: Streamwish (requiere IMDb ID)
    if (imdbId) {
        providers.push(`https://streamwish.to/e/${imdbId}?s=${season}&e=${episode}`);
    }
    
    // Fallbacks
    providers.push(`https://www.2embed.to/embed/tmdb/tv?id=${tmdbId}&s=${season}&e=${episode}`);
    providers.push(`https://vidsrc.to/embed/tv/${tmdbId}/${season}-${episode}`);
    providers.push(`https://vidsrc.pro/embed/tv/${tmdbId}/${season}/${episode}`);
    if (imdbId) {
      providers.push(`https://player.smashy.stream/tv/${imdbId}?s=${season}&e=${episode}`);
    }
  } else { // 'movie'
    // Prioridad 1: Streamwish (requiere IMDb ID)
    if (imdbId) {
        providers.push(`https://streamwish.to/e/${imdbId}`);
    }
    
    // Fallbacks
    providers.push(
      `https://www.2embed.to/embed/tmdb/movie?id=${tmdbId}`,
      `https://vidsrc.to/embed/movie/${tmdbId}`,
      `https://vidsrc.pro/embed/movie/${tmdbId}`
    );
    if (imdbId) {
      providers.push(`https://player.smashy.stream/movie/${imdbId}`);
    }
  }

  return providers;
}
