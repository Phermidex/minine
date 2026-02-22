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
    
    // SmashyStream - High priority
    providers.push(`https://embed.smashystream.com/playere.php?tmdb=${tmdbId}&season=${season}&episode=${episode}`);
    
    if (imdbId) {
        // GdrivePlayer - High priority
        providers.push(`https://database.gdriveplayer.us/player.php?imdb=${imdbId}&season=${season}&episode=${episode}`);
    }

    // Vidsrc fallbacks
    providers.push(`https://vidsrc.me/embed/tv?tmdb=${tmdbId}&season=${season}&episode=${episode}`);
    providers.push(`https://vidsrc.to/embed/tv/${tmdbId}/${season}-${episode}`);
    providers.push(`https://vidsrc.pm/embed/tv/${tmdbId}/${season}-${episode}`);

  } else { // 'movie'
    // SmashyStream - High priority
    providers.push(`https://embed.smashystream.com/playere.php?tmdb=${tmdbId}`);
      
    if (imdbId) {
        // GdrivePlayer - High priority
        providers.push(`https://database.gdriveplayer.us/player.php?imdb=${imdbId}`);
    }
    
    // Vidsrc fallbacks
    providers.push(`https://vidsrc.me/embed/movie?tmdb=${tmdbId}`);
    providers.push(`https://vidsrc.to/embed/movie/${tmdbId}`);
    providers.push(`https://vidsrc.pm/embed/movie/${tmdbId}`);
    
  }

  return providers;
}
