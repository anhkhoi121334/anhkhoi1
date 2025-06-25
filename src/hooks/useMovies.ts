"use client";

import { useState, useEffect } from 'react';
import { Movie, PaginatedResponse } from '@/types';

interface MoviesResult {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
  } | null;
  source: 'mongodb' | 'ophim' | 'combined';
}

export const useMovies = (type: string = 'phim-moi', page: number = 1, useLocalDb: boolean = true): MoviesResult => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<{
    currentPage: number;
    totalPages: number;
    totalItems: number;
  } | null>(null);
  const [source, setSource] = useState<'mongodb' | 'ophim' | 'combined'>('mongodb');

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      setError(null);
      
      // Hàm để tạo endpoint cho MongoDB
      const getMongoDbEndpoint = () => {
        let queryType = '';
        let endpoint = '';
        
        switch(type) {
          case 'phim-moi':
            // Không cần filter theo type
            break;
          case 'phim-bo':
            queryType = 'series';
            break;
          case 'phim-le':
            queryType = 'single';
            break;
          case 'hoat-hinh':
            // Tìm theo category có slug là hoat-hinh
            queryType = 'series'; // Hoạt hình thường là phim bộ
            endpoint = `/api/movies?type=${queryType}&category=hoat-hinh&page=${page}`;
            break;
          default:
            queryType = type;
        }
        
        // Nếu endpoint chưa được set (cho trường hợp hoat-hinh)
        if (!endpoint) {
          endpoint = queryType ? `/api/movies?type=${queryType}&page=${page}` : `/api/movies?page=${page}`;
        }
        
        return endpoint;
      };
      
      // Hàm để tạo endpoint cho Ophim API
      const getOphimEndpoint = () => {
        return `/api/proxy/danh-sach/${type}?page=${page}`;
      };
      
      try {
        // Nếu chỉ sử dụng một nguồn dữ liệu
        if (!useLocalDb) {
          // Chỉ sử dụng API Ophim
          const ophimEndpoint = getOphimEndpoint();
          console.log('Fetching movies from Ophim API:', ophimEndpoint);
          
          const ophimResponse = await fetch(ophimEndpoint);
          
          if (!ophimResponse.ok) {
            throw new Error(`Error ${ophimResponse.status}: ${ophimResponse.statusText}`);
          }
          
          const ophimData = await ophimResponse.json();
          
          if (!ophimData.status) {
            throw new Error(`Failed to fetch movies from Ophim API for ${type}`);
          }
          
          setMovies(ophimData.data.items);
          setPagination({
            currentPage: ophimData.data.params.pagination.currentPage,
            totalPages: ophimData.data.params.pagination.totalPages,
            totalItems: ophimData.data.params.pagination.totalItems,
          });
          setSource('ophim');
        } else {
          // Chạy song song cả hai API
          const mongoDbEndpoint = getMongoDbEndpoint();
          const ophimEndpoint = getOphimEndpoint();
          
          console.log('Fetching movies from MongoDB:', mongoDbEndpoint);
          console.log('Fetching movies from Ophim API:', ophimEndpoint);
          
          // Sử dụng Promise.all để chạy song song
          const [mongoDbResponse, ophimResponse] = await Promise.all([
            fetch(mongoDbEndpoint).catch(err => {
              console.error('MongoDB API error:', err);
              return null; // Trả về null nếu có lỗi
            }),
            fetch(ophimEndpoint).catch(err => {
              console.error('Ophim API error:', err);
              return null; // Trả về null nếu có lỗi
            })
          ]);
          
          // Xử lý dữ liệu từ MongoDB
          let mongoDbMovies: Movie[] = [];
          let mongoDbPagination = null;
          
          if (mongoDbResponse && mongoDbResponse.ok) {
            const mongoDbData = await mongoDbResponse.json();
            if (mongoDbData.status && mongoDbData.data.items.length > 0) {
              mongoDbMovies = mongoDbData.data.items;
              mongoDbPagination = {
                currentPage: mongoDbData.data.params.pagination.currentPage,
                totalPages: mongoDbData.data.params.pagination.totalPages,
                totalItems: mongoDbData.data.params.pagination.totalItems,
              };
            }
          }
          
          // Xử lý dữ liệu từ Ophim API
          let ophimMovies: Movie[] = [];
          let ophimPagination = null;
          
          if (ophimResponse && ophimResponse.ok) {
            const ophimData = await ophimResponse.json();
            if (ophimData.status) {
              ophimMovies = ophimData.data.items;
              ophimPagination = {
                currentPage: ophimData.data.params.pagination.currentPage,
                totalPages: ophimData.data.params.pagination.totalPages,
                totalItems: ophimData.data.params.pagination.totalItems,
              };
            }
          }
          
          // Kết hợp kết quả từ cả hai nguồn
          if (mongoDbMovies.length > 0 && ophimMovies.length > 0) {
            // Tạo map để theo dõi các phim đã thêm theo slug
            const movieMap = new Map<string, Movie>();
            
            // Thêm phim từ MongoDB trước
            mongoDbMovies.forEach(movie => {
              movieMap.set(movie.slug, movie);
            });
            
            // Thêm phim từ Ophim nếu chưa có trong map
            ophimMovies.forEach(movie => {
              if (!movieMap.has(movie.slug)) {
                movieMap.set(movie.slug, movie);
              }
            });
            
            // Chuyển map thành mảng
            const combinedMovies = Array.from(movieMap.values());
            
            // Sắp xếp theo năm mới nhất
            combinedMovies.sort((a, b) => (b.year || 0) - (a.year || 0));
            
            setMovies(combinedMovies);
            
            // Sử dụng pagination từ nguồn có nhiều phim hơn
            setPagination(mongoDbPagination || ophimPagination);
            setSource('combined');
          } else if (mongoDbMovies.length > 0) {
            // Chỉ có dữ liệu từ MongoDB
            setMovies(mongoDbMovies);
            setPagination(mongoDbPagination);
            setSource('mongodb');
          } else if (ophimMovies.length > 0) {
            // Chỉ có dữ liệu từ Ophim API
            setMovies(ophimMovies);
            setPagination(ophimPagination);
            setSource('ophim');
          } else {
            // Không có dữ liệu từ cả hai nguồn
            throw new Error(`Failed to fetch movies for ${type} from both sources`);
          }
        }
      } catch (err) {
        console.error(`Error fetching movies for ${type}:`, err);
        setError(err instanceof Error ? err.message : `Failed to fetch movies for ${type}`);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [type, page, useLocalDb]);

  return { movies, loading, error, pagination, source };
}; 