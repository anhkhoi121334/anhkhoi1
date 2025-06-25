"use client";

import { useState, useEffect } from 'react';
import { Movie } from '@/types';

interface SearchMoviesResult {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
  } | null;
}

export const useSearchMovies = (keyword: string, page: number = 1): SearchMoviesResult => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<{
    currentPage: number;
    totalPages: number;
    totalItems: number;
  } | null>(null);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!keyword || keyword.trim().length < 2) {
        setMovies([]);
        setPagination(null);
        return;
      }
      
      setLoading(true);
      setError(null);
      
      try {
        // Sử dụng API proxy mới
        const endpoint = `/api/proxy/tim-kiem?keyword=${encodeURIComponent(keyword)}&page=${page}`;
        console.log('Searching movies from:', endpoint);
        
        const response = await fetch(endpoint);
        
        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Search results data:', data);
        
        if (!data.status) {
          throw new Error(`Failed to search for "${keyword}"`);
        }
        
        // Truy cập đúng cấu trúc dữ liệu từ API ophim
        setMovies(data.data.items);
        setPagination({
          currentPage: data.data.params.pagination.currentPage,
          totalPages: data.data.params.pagination.totalPages,
          totalItems: data.data.params.pagination.totalItems,
        });
      } catch (err) {
        console.error(`Error searching for "${keyword}":`, err);
        setError(err instanceof Error ? err.message : `Failed to search for "${keyword}"`);
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [keyword, page]);

  return { movies, loading, error, pagination };
}; 