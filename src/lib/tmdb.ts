import type { Movie, Series, Season, Episode } from '@/types/tmdb';

const API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/';

async function fetchFromTMDB(endpoint: string, params: Record<string, string> = {}) {
  if (!API_KEY || API_KEY === 'YOUR_TMDB_API_KEY_HERE') {
    console.error('TMDB_API_KEY is not defined in your environment variables.');
    return null;
  }

  const url = new URL(`${BASE_URL}/${endpoint}`);
  url.searchParams.append('api_key', API_KEY);
  url.searchParams.append('language', 'es-MX');

  for (const key in params) {
    url.searchParams.append(key, params[key]);
  }

  try {
    const response = await fetch(url.toString());
    if (!response.ok) {
      console.error(`TMDB API error: ${response.statusText}`);
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch from TMDB:', error);
    return null;
  }
}

const buildImageUrl = (path: string | null, size: 'w500' | 'original' = 'w500') => {
  if (!path) return '/placeholder.png'; // A local placeholder might be better
  return `${IMAGE_BASE_URL}${size}${path}`;
};


const normalizeMovie = (movie: any): Movie => ({
  id: movie.id,
  title: movie.title,
  overview: movie.overview,
  poster_path: buildImageUrl(movie.poster_path, 'w500'),
  backdrop_path: buildImageUrl(movie.backdrop_path, 'original'),
  vote_average: movie.vote_average,
  release_date: movie.release_date || '',
  genre_ids: movie.genre_ids,
  videos: movie.videos,
  media_type: 'movie',
  external_ids: movie.external_ids,
});

const normalizeSeason = (season: any): Season => ({
    air_date: season.air_date,
    episode_count: season.episode_count,
    id: season.id,
    name: season.name,
    overview: season.overview,
    poster_path: buildImageUrl(season.poster_path, 'w500'),
    season_number: season.season_number,
});

const normalizeEpisode = (episode: any): Episode => ({
    id: episode.id,
    name: episode.name,
    overview: episode.overview,
    still_path: buildImageUrl(episode.still_path, 'w500'),
    episode_number: episode.episode_number,
    season_number: episode.season_number,
});

const normalizeSeries = (series: any): Series => ({
    id: series.id,
    name: series.name,
    overview: series.overview,
    poster_path: buildImageUrl(series.poster_path, 'w500'),
    backdrop_path: buildImageUrl(series.backdrop_path, 'original'),
    vote_average: series.vote_average,
    first_air_date: series.first_air_date || '',
    genre_ids: series.genre_ids,
    videos: series.videos,
    external_ids: series.external_ids,
    seasons: series.seasons?.map(normalizeSeason),
    number_of_seasons: series.number_of_seasons,
    number_of_episodes: series.number_of_episodes,
});

const normalizeSeriesToMovie = (series: any): Movie => ({
    ...normalizeSeries(series),
    title: series.name,
    release_date: series.first_air_date || '',
    media_type: 'tv',
});


// Movie Functions
export async function getPopularMovies(page = 1): Promise<{ movies: Movie[]; hasMore: boolean; }> {
  const data = await fetchFromTMDB('movie/popular', { page: page.toString(), region: 'MX' });
  if (!data) return { movies: [], hasMore: false };

  return {
    movies: data.results.map(normalizeMovie),
    hasMore: data.page < data.total_pages,
  };
}

export async function getMovie(id: string | number): Promise<Movie | undefined> {
  const data = await fetchFromTMDB(`movie/${id}`, { append_to_response: 'videos,external_ids' });
  return data ? normalizeMovie(data) : undefined;
}

export async function getMoviesByGenre(genreId: number): Promise<Movie[]> {
    const data = await fetchFromTMDB('discover/movie', { with_genres: genreId.toString(), page: '1', region: 'MX' });
    if (!data) return [];
    return data.results.slice(0, 15).map(normalizeMovie);
}

export async function getAdultMovies(page = 1): Promise<Movie[]> {
  const data = await fetchFromTMDB('discover/movie', { 
      include_adult: 'true',
      sort_by: 'popularity.desc',
      page: page.toString() 
  });
  if (!data) return [];
  // Filter out movies without a poster, as this is common with adult content
  return data.results.filter((m: any) => m.poster_path).slice(0, 15).map(normalizeMovie);
}


// Series Functions
export async function getPopularSeries(page = 1): Promise<{ movies: Movie[]; hasMore: boolean; }> {
    const data = await fetchFromTMDB('tv/popular', { page: page.toString(), region: 'MX' });
    if (!data) return { movies: [], hasMore: false };
  
    return {
      movies: data.results.map(normalizeSeriesToMovie),
      hasMore: data.page < data.total_pages,
    };
}

export async function getSeries(id: string | number): Promise<Series | undefined> {
    const data = await fetchFromTMDB(`tv/${id}`, { append_to_response: 'videos,external_ids' });
    return data ? normalizeSeries(data) : undefined;
}

export async function getSeasonEpisodes(tvId: string | number, seasonNumber: number): Promise<Episode[]> {
    const data = await fetchFromTMDB(`tv/${tvId}/season/${seasonNumber}`);
    if (!data || !data.episodes) return [];
    return data.episodes.map(normalizeEpisode);
}

export async function getSeriesByGenre(genreId: number): Promise<Movie[]> {
    const data = await fetchFromTMDB('discover/tv', { with_genres: genreId.toString(), page: '1', region: 'MX' });
    if (!data) return [];
    return data.results.slice(0, 15).map(normalizeSeriesToMovie);
}


// Multi (Movie + Series) Functions
export async function getTrending(media_type: 'all' | 'movie' | 'tv' = 'all', time_window: 'day' | 'week' = 'week'): Promise<Movie[]> {
    const data = await fetchFromTMDB(`trending/${media_type}/${time_window}`);
    if (!data) return [];
    return data.results
      .filter((item: any) => item.media_type === 'movie' || item.media_type === 'tv')
      .map((item: any) => item.media_type === 'movie' ? normalizeMovie(item) : normalizeSeriesToMovie(item));
}

export async function searchMulti(query: string, page = 1): Promise<{ movies: Movie[]; hasMore: boolean; }> {
  const data = await fetchFromTMDB('search/multi', { query, page: page.toString(), region: 'MX' });
  if (!data) return { movies: [], hasMore: false };

  const moviesAndSeries = data.results
    .filter((item: any) => (item.media_type === 'movie' || item.media_type === 'tv') && item.poster_path)
    .map((item: any) => {
        if (item.media_type === 'tv') {
            return normalizeSeriesToMovie(item);
        }
        return normalizeMovie(item);
    });

  return {
    movies: moviesAndSeries,
    hasMore: data.page < data.total_pages,
  };
}

export async function getGenres(type: 'movie' | 'tv'): Promise<{id: number, name: string}[]> {
    const data = await fetchFromTMDB(`genre/${type}/list`);
    return data?.genres || [];
}
