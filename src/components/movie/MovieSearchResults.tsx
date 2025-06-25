"use client";

import React from 'react';
import { Movie } from '@/services/api/ophim';
import Link from 'next/link';
import Image from 'next/image';
import { getImageUrl } from '@/lib/imageUtils';

interface MovieSearchResultsProps {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  keyword: string;
  totalItems: number;
}

export default function MovieSearchResults({
  movies,
  loading,
  error,
  keyword,
  totalItems
}: MovieSearchResultsProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[200px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-red-500 mb-2">Đã xảy ra lỗi</div>
        <div>{error}</div>
      </div>
    );
  }

  if (!keyword.trim()) {
    return (
      <div className="text-center py-8">
        <div className="text-lg">Nhập từ khóa để tìm kiếm phim</div>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-lg">Không tìm thấy kết quả nào cho &quot;{keyword}&quot;</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-lg font-medium">
        Tìm thấy {totalItems} kết quả cho &quot;{keyword}&quot;
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {movies.map((movie) => (
          <Link 
            href={`/phim/${movie.slug}`} 
            key={movie._id}
            className="group"
          >
            <div className="relative overflow-hidden rounded-lg aspect-[2/3]">
              <Image
                src={getImageUrl(movie.thumb_url)}
                alt={movie.name || "Poster phim"}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                className="object-cover transition-transform duration-300 group-hover:scale-110"
                unoptimized
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                <div className="text-sm font-medium text-white line-clamp-2">{movie.name}</div>
                <div className="text-xs text-gray-300">{movie.origin_name}</div>
              </div>
              
              {/* Quality badge */}
              {movie.quality && (
                <div className="absolute top-2 left-2 bg-primary-500 text-white text-xs px-2 py-1 rounded">
                  {movie.quality}
                </div>
              )}
              
              {/* Episode badge */}
              {movie.episode_current && (
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  {movie.episode_current}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
} 