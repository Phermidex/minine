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

export async function scrapeVideoUrls(title: string, contentType: ContentType, contentId: string): Promise<string[]> {
  console.log(`Simulando scraping de iframes para: ${title} (${contentType}: ${contentId})`);
  
  // Simula el retardo de la red y el tiempo de scraping
  await new Promise(resolve => setTimeout(resolve, 1500));

  console.log("Simulación de scraping completada.");

  // Basado en la información del usuario, simulamos la extracción de URLs de iframes.
  // Estos son formatos de ejemplo. Un scraper real analizaría el HTML de un sitio como sololatino.net
  // para encontrar estas URLs en etiquetas <iframe src="...">.
  // Usamos el ID de TMDB (`contentId`) para que las URLs simuladas sean más realistas.
  const tmdbId = contentId;

  // Diferentes sitios tienen diferentes estructuras de URL para películas y series.
  if (contentType === 'series') {
    return [
      `https://vidsrc.to/embed/tv/${tmdbId}`,
      `https://vidsrc.me/embed/tv?tmdb_id=${tmdbId}`,
      `https://www.2embed.cc/embedtv/${tmdbId}`, // Nota "embedtv" para series
      `https://moviesapi.club/embed/tv-${tmdbId}`,
    ];
  }

  // Por defecto, se devuelven URLs de películas
  return [
    `https://vidsrc.to/embed/movie/${tmdbId}`,
    `https://vidsrc.me/embed/movie?tmdb_id=${tmdbId}`,
    `https://www.2embed.cc/embed/${tmdbId}`,
    `https://moviesapi.club/embed/${tmdbId}`,
  ];
}
