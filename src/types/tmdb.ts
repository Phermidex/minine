export interface Video {
  id: string;
  key: string;
  name: string;
  site: 'YouTube' | 'Vimeo';
  type: 'Trailer' | 'Teaser' | 'Clip' | 'Featurette' | 'Behind the Scenes';
}

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  release_date: string;
  genre_ids?: number[];
  videos?: {
    results: Video[];
  };
  media_type?: 'movie' | 'tv';
  external_ids?: {
    imdb_id?: string | null;
  };
}

export interface Series {
  id: number;
  name: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  first_air_date: string;
  genre_ids?: number[];
  videos?: {
    results: Video[];
  };
  external_ids?: {
    imdb_id?: string | null;
  };
}
