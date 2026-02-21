/**
 * Genera URLs de incrustación de video de varios proveedores de terceros.
 * Para mayor fiabilidad, construimos las URL directamente utilizando
 * los puntos finales de API de incrustación conocidos de estos servicios.
 */
import type { ContentType } from '@/types';

export async function scrapeVideoUrls(contentType: ContentType, contentId: string, imdbId?: string | null): Promise<string[]> {
  const tmdbId = contentId;
  const providers: string[] = [];

  // Priorizamos proveedores que usan IMDb ID, ya que a menudo son más fiables
  // para contenido específico y pueden tener mejores opciones de idioma, como español.
  // Smashy.stream es una buena primera opción.
  if (imdbId) {
    if(contentType === 'series') {
        // La sintaxis para smashy.stream puede requerir temporada/episodio,
        // pero a menudo funciona con solo el ID para el primer episodio.
        providers.push(`https://player.smashy.stream/tv/${imdbId}`);
    } else {
        providers.push(`https://player.smashy.stream/movie/${imdbId}`);
    }
  }

  // A continuación, agregamos proveedores que usan TMDB ID como respaldo.
  // El reproductor de video del frontend probará cada uno hasta que encuentre uno que funcione.
  if (contentType === 'series') {
    providers.push(
      `https://vidsrc.pro/embed/tv/${tmdbId}`,
      `https://vidsrc.to/embed/tv/${tmdbId}`,
      `https://www.2embed.cc/embedtv/${tmdbId}`
    );
  } else { // 'movie'
    providers.push(
      `https://vidsrc.pro/embed/movie/${tmdbId}`,
      `https://vidsrc.to/embed/movie/${tmdbId}`,
      `https://www.2embed.cc/embed/${tmdbId}`
    );
  }

  return providers;
}
