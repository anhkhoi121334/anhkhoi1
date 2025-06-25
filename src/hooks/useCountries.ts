import { useState, useEffect } from 'react';
import axios from 'axios';
import { Country, CountryListResponse } from '@/services/api/ophim';

interface UseCountriesProps {
  initialData?: CountryListResponse;
}

interface UseCountriesResult {
  data: CountryListResponse | null;
  countries: Country[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching countries from the API
 */
export function useCountries({ initialData }: UseCountriesProps = {}): UseCountriesResult {
  const [data, setData] = useState<CountryListResponse | null>(initialData || null);
  const [loading, setLoading] = useState<boolean>(!initialData);
  const [error, setError] = useState<string | null>(null);

  const fetchCountries = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get<CountryListResponse>('/api/countries');
      setData(response.data);
    } catch (err) {
      console.error('Error fetching countries:', err);
      setError('Failed to fetch countries. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialData) {
      fetchCountries();
    }
  }, [initialData]);

  return {
    data,
    countries: data?.data?.items || [],
    loading,
    error,
    refetch: fetchCountries
  };
} 