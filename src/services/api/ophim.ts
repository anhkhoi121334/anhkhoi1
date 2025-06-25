import axios from 'axios';
import { OPHIM_API_URL } from '@/lib/config';

// API base URL from config
const OPHIM_API_BASE_URL = OPHIM_API_URL;

// Types
export interface Movie {
  _id: string;
  name: string;
  origin_name: string;
  slug: string;
  type: string;
  thumb_url: string;
  poster_url?: string;
  sub_docquyen: boolean;
  chieurap?: boolean;
  time: string;
  episode_current: string;
  quality: string;
  lang: string;
  year: number;
  category: Category[];
  country: Country[];
  tmdb?: {
    type: string;
    id: string;
    season: number | null;
    vote_average: number;
    vote_count: number;
  };
  imdb?: {
    id: string;
    vote_average: number;
    vote_count: number;
  };
  modified?: {
    time: string;
  };
}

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

export interface SeoOnPage {
  titleHead: string;
  descriptionHead: string;
  og_type: string;
  og_image: string[];
  og_url?: string;
}

export interface PaginationParams {
  totalItems: number;
  totalItemsPerPage: number;
  currentPage: number;
  pageRanges: number;
}

export interface BreadCrumb {
  name: string;
  slug?: string;
  isCurrent: boolean;
  position: number;
}

export interface HomeResponse {
  status: string;
  message: string;
  data: {
    seoOnPage: SeoOnPage;
    items: Movie[];
    itemsSportsVideos: any[];
    params: {
      type_slug: string;
      filterCategory: any[];
      filterCountry: any[];
      filterYear: string;
      sortField: string;
      pagination: PaginationParams;
      itemsUpdateInDay: number;
      totalSportsVideos: number;
      itemsSportsVideosUpdateInDay: number;
    };
    type_list: string;
    APP_DOMAIN_FRONTEND: string;
    APP_DOMAIN_CDN_IMAGE: string;
  };
}

export interface ListResponse {
  status: string;
  message: string;
  data: {
    seoOnPage: SeoOnPage;
    breadCrumb?: BreadCrumb[];
    titlePage?: string;
    items: Movie[];
    params: {
      type_slug: string;
      filterCategory: string[];
      filterCountry: string[];
      filterYear: string;
      filterType?: string;
      sortField: string;
      sortType?: string;
      pagination: PaginationParams;
    };
    type_list: string;
    APP_DOMAIN_FRONTEND: string;
    APP_DOMAIN_CDN_IMAGE: string;
  };
}

export interface CategoryListResponse {
  status: string;
  message: string;
  data: {
    items: Category[];
  };
}

export interface CountryListResponse {
  status: string;
  message: string;
  data: {
    items: Country[];
  };
}

export interface CategoryDetailResponse {
  status: string;
  message: string;
  data: {
    seoOnPage: SeoOnPage;
    breadCrumb: BreadCrumb[];
    titlePage: string;
    items: Movie[];
    params: {
      type_slug: string;
      slug: string;
      filterCategory: string[];
      filterCountry: string[];
      filterYear: string;
      filterType: string;
      sortField: string;
      sortType: string;
      pagination: PaginationParams;
    };
    type_list: string;
    APP_DOMAIN_FRONTEND: string;
    APP_DOMAIN_CDN_IMAGE: string;
  };
}

export interface CountryDetailResponse {
  status: string;
  message: string;
  data: {
    seoOnPage: SeoOnPage;
    breadCrumb: BreadCrumb[];
    titlePage: string;
    items: Movie[];
    params: {
      type_slug: string;
      slug: string;
      filterCategory: string[];
      filterCountry: string[];
      filterYear: string;
      filterType: string;
      sortField: string;
      sortType: string;
      pagination: PaginationParams;
    };
    type_list: string;
    APP_DOMAIN_FRONTEND: string;
    APP_DOMAIN_CDN_IMAGE: string;
  };
}

export interface MovieDetailResponse {
  status: string;
  message: string;
  data: {
    seoOnPage: SeoOnPage;
    breadCrumb: BreadCrumb[];
    params: {
      slug: string;
    };
    item: MovieDetail;
  };
}

export interface MovieDetail {
  _id: string;
  name: string;
  origin_name: string;
  content: string;
  type: string;
  status: string;
  thumb_url: string;
  poster_url?: string;
  is_copyright: boolean;
  sub_docquyen: boolean;
  chieurap: boolean;
  trailer_url?: string;
  time: string;
  episode_current: string;
  episode_total: string;
  quality: string;
  lang: string;
  notify?: string;
  showtimes?: string;
  slug: string;
  year: number;
  view: number;
  actor: string[];
  director: string[];
  category: Category[];
  country: Country[];
  episodes: Episode[];
  tmdb?: {
    type: string;
    id: string;
    season: number | null;
    vote_average: number;
    vote_count: number;
  };
  imdb?: {
    id: string | null;
    vote_average: number;
    vote_count: number;
  };
  created?: {
    time: string;
  };
  modified?: {
    time: string;
  };
}

export interface Episode {
  server_name: string;
  server_data: EpisodeData[];
}

export interface EpisodeData {
  name: string;
  slug: string;
  filename: string;
  link_embed: string;
  link_m3u8: string;
}

// Enum of list types from ophim
export enum OphimListType {
  PHIM_BO = 'phim-bo',
  PHIM_LE = 'phim-le',
  HOAT_HINH = 'hoat-hinh',
  TV_SHOWS = 'tv-shows',
  PHIM_VIETSUB = 'phim-vietsub',
  PHIM_THUYET_MINH = 'phim-thuyet-minh',
  PHIM_LONG_TIENG = 'phim-long-tieng',
  PHIM_BO_DANG_CHIEU = 'phim-bo-dang-chieu',
  PHIM_BO_HOAN_THANH = 'phim-bo-hoan-thanh',
  PHIM_SAP_CHIEU = 'phim-sap-chieu',
  PHIM_MOI = 'phim-moi',
  SUBTEAM = 'subteam'
}

// Filter params interface
export interface FilterParams {
  year?: number;
  category?: string;
  country?: string;
  page?: number;
}

// API methods
export const ophimAPI = {
  /**
   * Get home page movies
   */
  getHome: async (): Promise<HomeResponse> => {
    try {
      console.log('Fetching home data from:', `${OPHIM_API_BASE_URL}/home`);
      const response = await axios.get<HomeResponse>(`${OPHIM_API_BASE_URL}/home`);
      return response.data;
    } catch (error) {
      console.error('Error fetching home data:', error);
      throw error;
    }
  },

  /**
   * Get movie details by slug
   */
  getMovieBySlug: async (slug: string): Promise<MovieDetailResponse> => {
    try {
      console.log('Fetching movie details from:', `${OPHIM_API_BASE_URL}/phim/${slug}`);
      const response = await axios.get<MovieDetailResponse>(`${OPHIM_API_BASE_URL}/phim/${slug}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching movie with slug ${slug}:`, error);
      throw error;
    }
  },

  /**
   * Get movies by list type
   * @param listType The type of list to fetch
   * @param page Page number
   */
  getMoviesByList: async (listType: OphimListType | string, page: number = 1): Promise<ListResponse> => {
    try {
      console.log('Fetching movies list from:', `${OPHIM_API_BASE_URL}/danh-sach/${listType}?page=${page}`);
      const response = await axios.get<ListResponse>(`${OPHIM_API_BASE_URL}/danh-sach/${listType}`, {
        params: { page }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching movies list ${listType}:`, error);
      throw error;
    }
  },

  /**
   * Search movies
   */
  searchMovies: async (keyword: string, page: number = 1): Promise<HomeResponse> => {
    try {
      console.log('Searching movies from:', `${OPHIM_API_BASE_URL}/tim-kiem?keyword=${keyword}&page=${page}`);
      const response = await axios.get<HomeResponse>(`${OPHIM_API_BASE_URL}/tim-kiem`, {
        params: {
          keyword,
          page
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching movies:', error);
      throw error;
    }
  },

  /**
   * Get all categories
   */
  getCategories: async (): Promise<CategoryListResponse> => {
    try {
      console.log('Fetching categories from:', `${OPHIM_API_BASE_URL}/the-loai`);
      const response = await axios.get<CategoryListResponse>(`${OPHIM_API_BASE_URL}/the-loai`);
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  /**
   * Get movies by category
   */
  getMoviesByCategory: async (categorySlug: string, page: number = 1): Promise<CategoryDetailResponse> => {
    try {
      console.log('Fetching category movies from:', `${OPHIM_API_BASE_URL}/the-loai/${categorySlug}?page=${page}`);
      const response = await axios.get<CategoryDetailResponse>(`${OPHIM_API_BASE_URL}/the-loai/${categorySlug}`, {
        params: { page }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching movies by category ${categorySlug}:`, error);
      throw error;
    }
  },

  /**
   * Get all countries
   */
  getCountries: async (): Promise<CountryListResponse> => {
    try {
      console.log('Fetching countries from:', `${OPHIM_API_BASE_URL}/quoc-gia`);
      const response = await axios.get<CountryListResponse>(`${OPHIM_API_BASE_URL}/quoc-gia`);
      return response.data;
    } catch (error) {
      console.error('Error fetching countries:', error);
      throw error;
    }
  },

  /**
   * Get movies by country
   */
  getMoviesByCountry: async (countrySlug: string, page: number = 1): Promise<CountryDetailResponse> => {
    try {
      console.log('Fetching country movies from:', `${OPHIM_API_BASE_URL}/quoc-gia/${countrySlug}?page=${page}`);
      const response = await axios.get<CountryDetailResponse>(`${OPHIM_API_BASE_URL}/quoc-gia/${countrySlug}`, {
        params: { page }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching movies by country ${countrySlug}:`, error);
      throw error;
    }
  },

  /**
   * Get filtered movies by year, category, and/or country
   */
  getFilteredMovies: async (params: FilterParams): Promise<ListResponse> => {
    try {
      // Build query params
      const queryParams: Record<string, any> = { page: params.page || 1 };
      
      // Add filter params if they exist
      if (params.year) {
        queryParams.filterYear = params.year.toString();
      }
      
      if (params.category) {
        queryParams.filterCategory = params.category;
      }
      
      if (params.country) {
        queryParams.filterCountry = params.country;
      }
      
      console.log('Fetching filtered movies from:', `${OPHIM_API_BASE_URL}/danh-sach/`, queryParams);
      
      // Use the danh-sach endpoint with filters
      const response = await axios.get<ListResponse>(`${OPHIM_API_BASE_URL}/danh-sach/`, {
        params: queryParams
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching filtered movies:', error);
      throw error;
    }
  }
};

export default ophimAPI; 