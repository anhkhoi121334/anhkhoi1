import { useState, useEffect } from 'react';
import axios from 'axios';
import { Category, CategoryListResponse } from '@/services/api/ophim';

interface UseCategoriesProps {
  initialData?: CategoryListResponse;
}

interface UseCategoriesResult {
  data: CategoryListResponse | null;
  categories: Category[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching categories from the API
 */
export function useCategories({ initialData }: UseCategoriesProps = {}): UseCategoriesResult {
  const [data, setData] = useState<CategoryListResponse | null>(initialData || null);
  const [loading, setLoading] = useState<boolean>(!initialData);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get<CategoryListResponse>('/api/categories');
      setData(response.data);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Failed to fetch categories. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialData) {
      fetchCategories();
    }
  }, [initialData]);

  return {
    data,
    categories: data?.data?.items || [],
    loading,
    error,
    refetch: fetchCategories
  };
} 