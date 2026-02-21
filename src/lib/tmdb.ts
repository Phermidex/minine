import type { Movie } from '@/types/tmdb';
import placeholderData from '@/lib/placeholder-images.json';

// In a real application, this would come from process.env.TMDB_API_KEY
// const API_KEY = 'YOUR_TMDB_API_KEY'; 
// const BASE_URL = 'https://api.themoviedb.org/3';

export const mockGenres = [
  { id: 28, name: 'Acción' },
  { id: 12, name: 'Aventura' },
  { id: 16, name: 'Animación' },
  { id: 35, name: 'Comedia' },
  { id: 80, name: 'Crimen' },
  { id: 99, name: 'Documental' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Familiar' },
  { id: 14, name: 'Fantasía' },
  { id: 36, name: 'Historia' },
  { id: 27, name: 'Terror' },
  { id: 10402, name: 'Música' },
  { id: 9648, name: 'Misterio' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Ciencia ficción' },
  { id: 10770, name: 'Película de TV' },
  { id: 53, name: 'Suspense' },
  { id: 10752, name: 'Bélica' },
  { id: 37, name: 'Western' },
];

const mockMovies: Movie[] = [
  {
    id: 1,
    title: 'Invasión Intergaláctica',
    overview: 'Cuando una raza alienígena amenaza la Tierra, un equipo de héroes inadaptados es la única esperanza de la humanidad.',
    poster_path: placeholderData.placeholderImages[0].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg1/1280/720',
    vote_average: 8.5,
    release_date: '2024-05-15',
    genre_ids: [878, 28],
    videos: {
      results: [
        { id: '1a', key: 'dQw4w9WgXcQ', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' },
        { id: '1b', key: 'L0MK7qz13bU', name: 'Teaser', site: 'YouTube', type: 'Teaser' }
      ]
    }
  },
  {
    id: 2,
    title: 'El Último Hechizo',
    overview: 'En un mundo donde la magia se desvanece, una joven hechicera se embarca en un peligroso viaje para restaurarla.',
    poster_path: placeholderData.placeholderImages[1].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg2/1280/720',
    vote_average: 7.9,
    release_date: '2024-03-22',
    genre_ids: [14, 12],
    videos: {
      results: [
        { id: '2a', key: 's_p8hCrm2ao', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }
      ]
    }
  },
  {
    id: 3,
    title: 'Código Cero',
    overview: 'Un hacker de élite descubre una conspiración que podría derribar la economía mundial y debe correr para detenerla.',
    poster_path: placeholderData.placeholderImages[2].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg3/1280/720',
    vote_average: 8.1,
    release_date: '2024-06-01',
    genre_ids: [53, 80],
    videos: { results: [] }
  },
  {
    id: 4,
    title: 'Crónicas de Neón',
    overview: 'En una ciudad futurista distópica, un detective cínico investiga una serie de crímenes que lo llevan a los secretos más oscuros de la élite.',
    poster_path: placeholderData.placeholderImages[3].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg4/1280/720',
    vote_average: 8.8,
    release_date: '2023-11-10',
    genre_ids: [878, 9648],
     videos: {
      results: [
        { id: '4a', key: 'XtFI7A-1E3s', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }
      ]
    }
  },
  {
    id: 5,
    title: 'Aventura en la Jungla Perdida',
    overview: 'Un grupo de exploradores busca una ciudad antigua perdida en el Amazonas, pero encuentran algo mucho más misterioso.',
    poster_path: placeholderData.placeholderImages[4].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg5/1280/720',
    vote_average: 7.5,
    release_date: '2024-01-19',
    genre_ids: [12, 28],
    videos: {
      results: [
        { id: '5a', key: 'r_pUE7Oc_kU', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }
      ]
    }
  },
  {
    id: 6,
    title: 'El Ladrón de Risas',
    overview: 'Una comedia sobre un desafortunado ladrón cuyos atracos siempre salen cómicamente mal.',
    poster_path: placeholderData.placeholderImages[5].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg6/1280/720',
    vote_average: 7.2,
    release_date: '2024-02-14',
    genre_ids: [35],
    videos: {
      results: [
        { id: '6a', key: 'h3MuIUNd5I4', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }
      ]
    }
  },
    {
    id: 7,
    title: 'Ecos del Pasado',
    overview: 'Una historiadora descubre un diario que la transporta a un romance de una época pasada, desdibujando las líneas entre el tiempo.',
    poster_path: placeholderData.placeholderImages[6].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg7/1280/720',
    vote_average: 8.3,
    release_date: '2024-04-05',
    genre_ids: [10749, 18],
    videos: {
      results: [
        { id: '7a', key: '3WO6t0-jGsc', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }
      ]
    }
  },
  {
    id: 8,
    title: 'Proyecto Quimera',
    overview: 'Científicos en un laboratorio secreto crean una nueva forma de vida con consecuencias imprevistas y aterradoras.',
    poster_path: placeholderData.placeholderImages[7].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg8/1280/720',
    vote_average: 7.8,
    release_date: '2023-12-25',
    genre_ids: [878, 27],
    videos: {
      results: [
        { id: '8a', key: 'gYYdwA0lC9M', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }
      ]
    }
  },
  {
    id: 9,
    title: 'La Sinfonía Silenciosa',
    overview: 'Un drama conmovedor sobre un compositor brillante que pierde la audición y debe encontrar una nueva forma de crear música.',
    poster_path: placeholderData.placeholderImages[8].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg9/1280/720',
    vote_average: 8.9,
    release_date: '2024-07-12',
    genre_ids: [18, 10402],
    videos: {
      results: [
        { id: '9a', key: 'A52--5c3A9E', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }
      ]
    }
  },
  {
    id: 10,
    title: 'Guardianes del Océano',
    overview: 'Un equipo de biólogos marinos lucha para proteger un arrecife de coral mágico de una corporación codiciosa.',
    poster_path: placeholderData.placeholderImages[9].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg10/1280/720',
    vote_average: 7.6,
    release_date: '2024-08-02',
    genre_ids: [12, 10751],
    videos: {
      results: [
        { id: '10a', key: 'Ua2pxiL_O2M', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }
      ]
    }
  },
  {
    id: 11,
    title: 'La Autopista Infinita',
    overview: 'En un mundo post-apocalíptico, un viajero solitario conduce por una carretera interminable, encontrando restos de civilización.',
    poster_path: placeholderData.placeholderImages[10].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg11/1280/720',
    vote_average: 8.0,
    release_date: '2024-09-20',
    genre_ids: [18, 878],
    videos: {
      results: [
        { id: '11a', key: 'oNqI3Yq_N8E', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }
      ]
    }
  },
  {
    id: 12,
    title: 'El Relojero',
    overview: 'Un misterio intrincado sobre un relojero que puede retroceder en el tiempo, pero cada salto tiene un costo.',
    poster_path: placeholderData.placeholderImages[11].imageUrl,
    backdrop_path: 'https://picsum.photos/seed/bg12/1280/720',
    vote_average: 8.6,
    release_date: '2024-10-18',
    genre_ids: [9648, 53, 878],
    videos: {
      results: [
        { id: '12a', key: 'E7zG3a3cl34', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }
      ]
    }
  },
  {
    id: 13,
    title: 'Pesadilla en la cabaña',
    overview: 'Un grupo de amigos de vacaciones en una cabaña remota se da cuenta de que no están solos.',
    poster_path: 'https://picsum.photos/seed/p13/500/750',
    backdrop_path: 'https://picsum.photos/seed/bg13/1280/720',
    vote_average: 7.1,
    release_date: '2024-10-25',
    genre_ids: [27, 53],
    videos: { results: [{ id: '13a', key: 'ABC...', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }] }
  },
  {
    id: 14,
    title: 'Amor en París',
    overview: 'Dos extraños se conocen en París y pasan un día inolvidable juntos, sin saber si se volverán a ver.',
    poster_path: 'https://picsum.photos/seed/p14/500/750',
    backdrop_path: 'https://picsum.photos/seed/bg14/1280/720',
    vote_average: 8.2,
    release_date: '2024-02-14',
    genre_ids: [10749, 18],
    videos: { results: [{ id: '14a', key: 'ABC...', name: 'Official Trailer', site: 'YouTube', type: 'Trailer' }] }
  },
];

const MOVIES_PER_PAGE = 8;

// Mock API functions
export async function getPopularMovies(page = 1): Promise<{ movies: Movie[]; hasMore: boolean; }> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  const start = (page - 1) * MOVIES_PER_PAGE;
  const end = start + MOVIES_PER_PAGE;
  const movies = mockMovies.slice(start, end);
  return { movies, hasMore: end < mockMovies.length };
}

export async function getTrendingMovies(): Promise<Movie[]> {
  await new Promise(resolve => setTimeout(resolve, 300));
  // Return movies released recently, sorted by release date
  const sorted = [...mockMovies].sort((a, b) => new Date(b.release_date).getTime() - new Date(a.release_date).getTime());
  return sorted.slice(0, 10);
}

export async function getMovie(id: string | number): Promise<Movie | undefined> {
  await new Promise(resolve => setTimeout(resolve, 500));
  const movieId = Number(id);
  return mockMovies.find(movie => movie.id === movieId);
}

export async function searchMovies(query: string, page = 1): Promise<{ movies: Movie[]; hasMore: boolean; }> {
  await new Promise(resolve => setTimeout(resolve, 500));
  const filtered = mockMovies.filter(movie =>
    movie.title.toLowerCase().includes(query.toLowerCase())
  );
  const start = (page - 1) * MOVIES_PER_PAGE;
  const end = start + MOVIES_PER_PAGE;
  const movies = filtered.slice(start, end);
  return { movies, hasMore: end < filtered.length };
}

export async function getMoviesByGenre(genreId: number): Promise<Movie[]> {
  await new Promise(resolve => setTimeout(resolve, 400));
  return mockMovies.filter(movie => movie.genre_ids?.includes(genreId));
}

export async function getGenres(): Promise<{id: number, name: string}[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockGenres;
}
