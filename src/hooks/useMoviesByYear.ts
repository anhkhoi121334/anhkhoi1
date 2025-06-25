import { useState, useEffect } from 'react';
import axios from 'axios';
import { HomeResponse, Movie } from '@/services/api/ophim';

interface UseMoviesByYearProps {
  year: number;
  page?: number;
  initialData?: HomeResponse;
}

interface UseMoviesByYearResult {
  data: HomeResponse | null;
  movies: Movie[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  totalItems: number;
  totalPages: number;
  currentPage: number;
  setPage: (page: number) => void;
}

/**
 * Hook for fetching movies by year from the API
 */
export function useMoviesByYear({ 
  year, 
  page: initialPage = 1,
  initialData 
}: UseMoviesByYearProps): UseMoviesByYearResult {
  const [data, setData] = useState<HomeResponse | null>(initialData || null);
  const [loading, setLoading] = useState<boolean>(!initialData);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(initialPage);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get<HomeResponse>('/api/filter', {
        params: {
          year,
          page
        }
      });
      setData(response.data);
    } catch (err) {
      console.error(`Error fetching movies for year ${year}:`, err);
      setError('Failed to fetch movies. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialData) {
      fetchMovies();
    }
  }, [initialData, year, page]);

  // Extract pagination info
  const totalItems = data?.data?.params?.pagination?.totalItems || 0;
  const totalItemsPerPage = data?.data?.params?.pagination?.totalItemsPerPage || 24;
  const currentPage = data?.data?.params?.pagination?.currentPage || 1;
  const totalPages = Math.ceil(totalItems / totalItemsPerPage);

  return {
    data,
    movies: data?.data?.items || [],
    loading,
    error,
    refetch: fetchMovies,
    totalItems,
    totalPages,
    currentPage,
    setPage
  };
} 