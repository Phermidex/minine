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

export interface Season {
  air_date: string | null;
  episode_count: number;
  id: number;
  name: string;
  overview: string;
  poster_path: string;
  season_number: number;
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  still_path: string;
  episode_number: number;
  season_number: number;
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
  seasons?: Season[];
  number_of_seasons?: number;
  number_of_episodes?: number;
}
