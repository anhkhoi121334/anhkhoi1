export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Country {
  id: string;
  name: string;
  slug: string;
}

export interface EpisodeData {
  name: string;
  slug: string;
  filename: string;
  link_embed: string;
  link_m3u8: string;
}

export interface EpisodeServer {
  server_name: string;
  server_data: EpisodeData[];
}

export interface Movie {
  _id: string;
  name: string;
  origin_name: string;
  slug: string;
  year: number;
  thumb_url: string;
  poster_url: string;
  time: string;
  episode_current: string;
  episode_total: string;
  quality: string;
  lang: string;
  view: number;
  category: Category[];
  country: Country[];
  type: string;
}

export interface MovieDetail extends Movie {
  content: string;
  trailer_url?: string;
  actor: string[];
  director: string[];
  episodes: Episode[];
}

export interface Episode {
  server_name: string;
  server_data: EpisodeData[];
}

export interface Year {
  id: string;
  name: string;
  slug: string;
}

export interface PaginatedResponse<T> {
  status: boolean;
  items: T[];
  params: {
    pagination: {
      totalItems: number;
      totalItemsPerPage: number;
      currentPage: number;
      totalPages: number;
    };
    [key: string]: any;
  };
}

export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

export interface MovieListData {
  items: Movie[];
  params: {
    pagination: {
      totalItems: number;
      totalItemsPerPage: number;
      currentPage: number;
      totalPages: number;
    };
    [key: string]: any;
  };
}

export interface MovieDetailData {
  item: MovieDetail;
  params: {
    slug: string;
  };
}

export interface HomeData {
  recommendedMovies: Movie[];
  latestMovies: Movie[];
  latestSeries: Movie[];
  latestCartoons: Movie[];
}

export interface FilterParams {
  category?: string;
  country?: string;
  year?: string;
  type?: string;
  page?: number;
}

export interface SearchParams {
  keyword: string;
  page?: number;
} 