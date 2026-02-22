/**
 * Genera URLs de incrustación de video de varios proveedores de terceros.
 * Para mayor fiabilidad, construimos las URL directamente utilizando
 * los puntos finales de API de incrustación conocidos de estos servicios.
 * Se da prioridad a los proveedores que suelen ofrecer contenido en español.
 */
import type { ContentType } from '@/types';

export async function scrapeVideoUrls(contentType: ContentType | 'tv', contentId: string, imdbId?: string | null, season?: number, episode?: number): Promise<string[]> {
  const tmdbId = contentId;
  const providers: string[] = [];

  if (contentType === 'series' || contentType === 'tv') {
    if (!season || !episode) return [];
    
    // Prioridad 1: Gdriveplayer (buen soporte para español)
    if (imdbId) {
        providers.push(`https://database.gdriveplayer.us/player.php?imdb=${imdbId}&season=${season}&episode=${episode}`);
    }
    
    // Prioridad 2: streamforfree (buen soporte para latinoamérica)
    if (imdbId) {
        providers.push(`https://watch.streamforfree.com/v/${imdbId}-${season}-${episode}`);
    }

    // Prioridad 3: vidsrc.me (agregador popular con opciones de idioma)
    providers.push(`https://vidsrc.me/embed/tv?tmdb=${tmdbId}&season=${season}&episode=${episode}`);

    // Prioridad 4: vidsrc.to
    providers.push(`https://vidsrc.to/embed/tv/${tmdbId}/${season}-${episode}`);

  } else { // 'movie'
    // Prioridad 1: Gdriveplayer (buen soporte para español)
    if (imdbId) {
        providers.push(`https://database.gdriveplayer.us/player.php?imdb=${imdbId}`);
    }
      
    // Prioridad 2: streamforfree (buen soporte para latinoamérica)
    if (imdbId) {
        providers.push(`https://watch.streamforfree.com/v/${imdbId}`);
    }
    
    // Prioridad 3: vidsrc.me (agregador popular con opciones de idioma)
    providers.push(`https://vidsrc.me/embed/movie?tmdb=${tmdbId}`);

    // Prioridad 4: vidsrc.to
    providers.push(`https://vidsrc.to/embed/movie/${tmdbId}`);
    
  }

  return providers;
}
