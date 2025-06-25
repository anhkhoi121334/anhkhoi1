"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getMoviePosterUrl, getMovieThumbUrl } from '@/lib/imageUtils';

// Tạo type mới để chấp nhận cả hai loại Movie
interface MovieBase {
  _id: string;
  name: string;
  origin_name: string;
  slug: string;
  year: number;
  thumb_url: string;
  poster_url?: string;
  time?: string;
  episode_current?: string;
  episode_total?: string;
  quality?: string;
  lang?: string;
  view?: number;
  category?: any[];
  country?: any[];
  type: string;
  sub_docquyen?: boolean;
}

interface MovieGridProps {
  movies: MovieBase[];
  loading?: boolean;
  title?: string;
  emptyMessage?: string;
}

const MovieGrid: React.FC<MovieGridProps> = ({
  movies,
  loading = false,
  title,
  emptyMessage = 'Không có phim nào để hiển thị'
}) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">{emptyMessage}</p>
      </div>
    );
  }

  // Hàm xử lý URL hình ảnh an toàn
  const getSafeImageUrl = (movie: MovieBase): string => {
    try {
      // Ưu tiên poster_url nếu có
      if (movie.poster_url) {
        return getMoviePosterUrl(movie.poster_url);
      }
      // Nếu không có poster, dùng thumb_url
      if (movie.thumb_url) {
        return getMovieThumbUrl(movie.thumb_url);
      }
      // Nếu không có cả hai, dùng hình mặc định
      return '/placeholder-poster.jpg';
    } catch (error) {
      console.error("Lỗi xử lý URL hình ảnh:", error);
      return '/placeholder-poster.jpg';
    }
  };

  return (
    <div className="space-y-4">
      {title && (
        <h2 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white">
          {title}
        </h2>
      )}
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {movies.map((movie) => (
          <div key={movie._id} className="flex flex-col">
            <Link href={`/phim/${movie.slug}`} className="block group">
              <div className="relative aspect-[2/3] overflow-hidden rounded-lg">
                <Image
                  src={getSafeImageUrl(movie)}
                  alt={movie.name}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 16vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {/* Episode badge */}
                {movie.episode_current && (
                  <div className="absolute top-2 left-2 bg-primary-500 text-white text-xs font-medium px-2 py-1 rounded">
                    Tập {movie.episode_current}
                  </div>
                )}
                
                {/* Quality badge */}
                {movie.quality && (
                  <div className="absolute top-2 right-2 bg-black/70 text-white text-xs font-medium px-2 py-1 rounded">
                    {movie.quality}
                  </div>
                )}
                
                {/* Exclusive badge */}
                {movie.sub_docquyen && (
                  <div className="absolute bottom-2 left-2 bg-red-600 text-white text-xs font-medium px-2 py-1 rounded">
                    Độc quyền
                  </div>
                )}
                
                {/* Play button overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="bg-primary-500/80 rounded-full p-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>
              
              <h3 className="mt-2 text-white font-medium truncate group-hover:text-primary-400 transition-colors">
                {movie.name}
              </h3>
              <p className="text-gray-400 text-sm truncate">
                {movie.origin_name} {movie.year && `(${movie.year})`}
              </p>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MovieGrid; 