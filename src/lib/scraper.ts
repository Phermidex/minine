/**
 * Genera URLs de incrustación de video de varios proveedores de terceros.
 * Para mayor fiabilidad, construimos las URL directamente utilizando
 * los puntos finales de API de incrustación conocidos de estos servicios.
 */
import type { ContentType } from '@/types';

export async function scrapeVideoUrls(contentType: ContentType, contentId: string, imdbId?: string | null): Promise<string[]> {
  const tmdbId = contentId;
  const providers: string[] = [];

  // Smashy.stream a veces da problemas de "sandbox", pero puede tener buen soporte en español.
  // Lo ponemos primero como solicitó el usuario.
  if (imdbId) {
    if (contentType === 'series') {
      providers.push(`https://player.smashy.stream/tv/${imdbId}`);
    } else {
      providers.push(`https://player.smashy.stream/movie/${imdbId}`);
    }
  }

  // Lista de proveedores secundarios.
  // vidsrc.to y vidsrc.pro suelen ser buenas opciones.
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

  return providers;
}
