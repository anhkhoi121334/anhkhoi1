"use client";

import { useState, useEffect } from 'react';
import { Movie, Country } from '@/types';

interface CountryMoviesResult {
  movies: Movie[];
  country: Country | null;
  loading: boolean;
  error: string | null;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
  } | null;
}

export const useCountryMovies = (slug: string, page: number = 1): CountryMoviesResult => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [country, setCountry] = useState<Country | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<{
    currentPage: number;
    totalPages: number;
    totalItems: number;
  } | null>(null);

  useEffect(() => {
    const fetchCountryMovies = async () => {
      if (!slug) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Sử dụng API proxy mới
        const endpoint = `/api/proxy/quoc-gia/${slug}?page=${page}`;
        console.log('Fetching country movies from:', endpoint);
        
        const response = await fetch(endpoint);
        
        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Country movies data:', data);
        
        if (!data.status) {
          throw new Error(`Failed to fetch movies for country ${slug}`);
        }
        
        // Truy cập đúng cấu trúc dữ liệu từ API ophim
        setMovies(data.data.items);
        
        // Extract country from params
        if (data.data.params) {
          setCountry({
            name: data.data.params.name || slug,
            slug: slug,
            id: slug
          });
        }
        
        setPagination({
          currentPage: data.data.params.pagination.currentPage,
          totalPages: data.data.params.pagination.totalPages,
          totalItems: data.data.params.pagination.totalItems,
        });
      } catch (err) {
        console.error(`Error fetching country movies for ${slug}:`, err);
        setError(err instanceof Error ? err.message : `Failed to fetch movies for country ${slug}`);
      } finally {
        setLoading(false);
      }
    };

    fetchCountryMovies();
  }, [slug, page]);

  return { movies, country, loading, error, pagination };
}; 