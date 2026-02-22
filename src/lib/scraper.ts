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
    
    // Prioridad 1: moviesapi.club (buen soporte para español)
    if (imdbId) {
        providers.push(`https://moviesapi.club/tv/${imdbId}-${season}-${episode}`);
    }

    // Prioridad 2: showbox.lat
    if (imdbId) {
        providers.push(`https://showbox.lat/play/tv/${imdbId}?s=${season}&e=${episode}`);
    }
    
    // Prioridad 3: vidcon.xyz
    if (imdbId) {
        providers.push(`https://vidcon.xyz/v/${imdbId}-${season}-${episode}`);
    }

    // Prioridad 4: vidsrc.me (agregador popular con opciones de idioma)
    providers.push(`https://vidsrc.me/embed/tv?tmdb=${tmdbId}&season=${season}&episode=${episode}`);

    // Prioridad 5: vidsrc.to
    providers.push(`https://vidsrc.to/embed/tv/${tmdbId}/${season}-${episode}`);

    // Prioridad 6: Multiembed (agregador)
    if (imdbId) {
        providers.push(`https://multiembed.mov/directstream.php?video_id=${imdbId}&s=${season}&e=${episode}`);
    }
    
    // Prioridad 7: 2embed.to (otro agregador)
    providers.push(`https://www.2embed.to/embed/tmdb/tv?id=${tmdbId}&s=${season}&e=${episode}`);

  } else { // 'movie'
    // Prioridad 1: moviesapi.club (buen soporte para español)
    if (imdbId) {
        providers.push(`https://moviesapi.club/movie/${imdbId}`);
    }
    
    // Prioridad 2: showbox.lat
    if (imdbId) {
        providers.push(`https://showbox.lat/play/movie/${imdbId}`);
    }
    
    // Prioridad 3: vidcon.xyz
    if (imdbId) {
        providers.push(`https://vidcon.xyz/v/${imdbId}`);
    }

    // Prioridad 4: vidsrc.me (agregador popular con opciones de idioma)
    providers.push(`https://vidsrc.me/embed/movie?tmdb=${tmdbId}`);

    // Prioridad 5: vidsrc.to
    providers.push(`https://vidsrc.to/embed/movie/${tmdbId}`);

    // Prioridad 6: Multiembed (agregador)
    if (imdbId) {
        providers.push(`https://multiembed.mov/directstream.php?video_id=${imdbId}`);
    }

    // Prioridad 7: 2embed.to (otro agregador)
    providers.push(`https://www.2embed.to/embed/tmdb/movie?id=${tmdbId}`);
    
  }

  return providers;
}
