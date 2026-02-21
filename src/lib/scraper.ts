/**
 * Genera URLs de incrustación de video de varios proveedores de terceros.
 * Para mayor fiabilidad, construimos las URL directamente utilizando
 * los puntos finales de API de incrustación conocidos de estos servicios.
 */
import type { ContentType } from '@/types';

export async function scrapeVideoUrls(contentType: ContentType, contentId: string, imdbId?: string | null): Promise<string[]> {
  const tmdbId = contentId;
  const providers: string[] = [];

  // Lista de proveedores ordenados por fiabilidad.
  // vidsrc.to y vidsrc.pro suelen ser buenas opciones principales.
  if (contentType === 'series') {
    providers.push(
      `https://vidsrc.to/embed/tv/${tmdbId}`,
      `https://vidsrc.pro/embed/tv/${tmdbId}`,
      `https://www.2embed.cc/embedtv/${tmdbId}`
    );
  } else { // 'movie'
    providers.push(
      `https://vidsrc.to/embed/movie/${tmdbId}`,
      `https://vidsrc.pro/embed/movie/${tmdbId}`,
      `https://www.2embed.cc/embed/${tmdbId}`
    );
  }

  // Smashy.stream a veces da problemas de "sandbox", así que lo dejamos como opción secundaria.
  // Usa el ID de IMDb y puede tener mejor soporte para contenido en español.
  if (imdbId) {
    if (contentType === 'series') {
      providers.push(`https://player.smashy.stream/tv/${imdbId}`);
    } else {
      providers.push(`https://player.smashy.stream/movie/${imdbId}`);
    }
  }

  return providers;
}
