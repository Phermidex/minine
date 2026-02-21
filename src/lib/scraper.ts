/**
 * MOCK SCRAPER (SIMULADOR DE SCRAPING)
 * En una aplicación real, esto usaría un navegador sin cabeza (como Puppeteer o Playwright)
 * para extraer las URLs de los videos de un sitio como sololatino.net.
 * Ejecutar un navegador sin cabeza en un entorno sin servidor puede ser complejo y costoso,
 * por lo que estamos simulando la funcionalidad aquí.
 * 
 * Esta función simula el proceso y devuelve una lista de URLs de iframes para demostración.
 */
import type { ContentType } from '@/types';

export async function scrapeVideoUrls(contentType: ContentType, contentId: string, imdbId?: string | null): Promise<string[]> {
  console.log(`Simulando scraping de iframes para: ${contentType}: ${contentId} (IMDb: ${imdbId})`);
  
  // Simula el retardo de la red y el tiempo de scraping
  await new Promise(resolve => setTimeout(resolve, 1500));

  console.log("Simulación de scraping completada.");

  // Basado en la información del usuario, simulamos la extracción de URLs de iframes.
  const tmdbId = contentId;
  const providers: string[] = [];

  // Añadir un proveedor similar al del usuario si tenemos el IMDb ID.
  if (imdbId) {
    providers.push(`https://embed69.org/f/${imdbId}`);
  }

  // Añadir otros proveedores de ejemplo.
  if (contentType === 'series') {
    providers.push(
      `https://vidsrc.to/embed/tv/${tmdbId}`,
      `https://vidsrc.me/embed/tv?tmdb_id=${tmdbId}`,
      `https://www.2embed.cc/embedtv/${tmdbId}`
    );
  } else { // 'movie'
    providers.push(
      `https://vidsrc.to/embed/movie/${tmdbId}`,
      `https://vidsrc.me/embed/movie?tmdb_id=${tmdbId}`,
      `https://www.2embed.cc/embed/${tmdbId}`
    );
  }

  return providers;
}
