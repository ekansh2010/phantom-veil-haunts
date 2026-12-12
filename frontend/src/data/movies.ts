/** Shape of a title as served by /api/movies. */
export interface Movie {
  id: string;
  title: string;
  poster: string;
  rating: number;
  duration: string;
  year: number;
  description: string;
  genre: string;
  cast: string[];
  trailer?: string;
  imdbId?: string;
  mediaType?: "movie" | "tv";
  // TMDB library fields (present for TMDB titles)
  tmdbId?: number;
  originalTitle?: string;
  originalLanguage?: string;
  tagline?: string;
  backdrop?: string;
  releaseDate?: string;
  runtime?: number;
  genres?: string[];
  subgenres?: string[];
  voteCount?: number;
  certification?: string;
  trailerKey?: string;
  directors?: string[];
  castDetails?: CastMember[];
  keywords?: string[];
  providers?: WatchProviders | null;
  /** Full-length, legal stream (public-domain films on the Internet Archive). */
  stream?: MovieStream;
}

export interface MovieStream {
  url: string;
  /** Host page (credit + downloads). */
  page: string;
  provider: string;
  runtime?: number;
}

export interface CastMember {
  name: string;
  character?: string;
  profile?: string;
}

export interface WatchProvider {
  id: number;
  name: string;
  logo: string;
}

export interface WatchProviders {
  region: string;
  link?: string;
  flatrate: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
  free: WatchProvider[];
  ads: WatchProvider[];
}
