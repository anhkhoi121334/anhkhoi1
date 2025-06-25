"use client";

import { useState, useEffect } from 'react';
import { MovieDetail } from '@/types';

export const useMovieDetail = (slug: string) => {
  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<'mongodb' | 'ophim' | null>(null);

  useEffect(() => {
    const fetchMovieDetail = async () => {
      if (!slug) {
        setError("Slug không hợp lệ");
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setError(null);
      
      try {
        // Thử lấy dữ liệu từ MongoDB trước
        console.log(`Đang lấy thông tin phim từ MongoDB: ${slug}`);
        const localResponse = await fetch(`/api/movies/${slug}`);
        
        if (localResponse.ok) {
          const localData = await localResponse.json();
          
          if (localData.status && localData.data) {
            console.log('Đã tìm thấy phim trong MongoDB:', localData);
            setMovie(localData.data);
            setSource('mongodb');
            setLoading(false);
            return;
          }
        }
        
        // Nếu không tìm thấy trong MongoDB, thử lấy từ API Ophim
        console.log(`Không tìm thấy trong MongoDB, đang lấy từ API Ophim: ${slug}`);
        const ophimResponse = await fetch(`/api/proxy/phim/${slug}`);
        
        if (!ophimResponse.ok) {
          throw new Error(`Error ${ophimResponse.status}: ${ophimResponse.statusText}`);
        }
        
        const ophimData = await ophimResponse.json();
        
        if (!ophimData.status) {
          throw new Error(ophimData.msg || 'Failed to fetch movie details');
        }
        
        console.log('Đã tìm thấy phim từ API Ophim:', ophimData);
        
        setMovie(ophimData.data.item);
        setSource('ophim');
      } catch (err) {
        console.error('Error fetching movie details:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch movie details');
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetail();
  }, [slug]);

  return { movie, loading, error, source };
}; 