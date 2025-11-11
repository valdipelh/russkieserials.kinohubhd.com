export interface Serial {
  name: string;
  ename: string;
  url: string;
  poster: string;
  backdrop: string;
  kp_rating: string;
  imdb_rating: string;
  kp_id: string;
  imdb_id: string;
  about: string;
  type: 'serial';
}

export interface Movie {
  ru_title: string;
  origin_title: string;
  url: string;
  poster: string;
  backdrop: string;
  kp_rating: string;
  imdb_rating: string;
  kp_id: string;
  imdb_id: string;
  overview: string;
  type: 'movie';
}

export type ContentItem = Serial | Movie;

export interface ContentData {
  serials: Serial[];
  movies: Movie[];
}