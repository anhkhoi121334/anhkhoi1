"use client";

import { useState, useEffect } from 'react';
import { Movie, Category } from '@/types';

interface CategoryMoviesResult {
  movies: Movie[];
  category: Category | null;
  loading: boolean;
  error: string | null;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
  } | null;
}

export const useCategoryMovies = (slug: string, page: number = 1): CategoryMoviesResult => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<{
    currentPage: number;
    totalPages: number;
    totalItems: number;
  } | null>(null);

  useEffect(() => {
    const fetchCategoryMovies = async () => {
      if (!slug) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Sử dụng API proxy mới
        const endpoint = `/api/proxy/the-loai/${slug}?page=${page}`;
        console.log('Fetching category movies from:', endpoint);
        
        const response = await fetch(endpoint);
        
        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Category movies data:', data);
        
        if (!data.status) {
          throw new Error(`Failed to fetch movies for category ${slug}`);
        }
        
        // Truy cập đúng cấu trúc dữ liệu từ API ophim
        setMovies(data.data.items);
        
        // Extract category from params
        if (data.data.params) {
          setCategory({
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
        console.error(`Error fetching category movies for ${slug}:`, err);
        setError(err instanceof Error ? err.message : `Failed to fetch movies for category ${slug}`);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryMovies();
  }, [slug, page]);

  return { movies, category, loading, error, pagination };
}; 