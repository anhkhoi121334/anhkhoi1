"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Movie } from '@/services/api/ophim';
import { getImageUrl, getMoviePosterUrl, getMovieThumbUrl } from '@/lib/imageUtils';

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
  content?: string;
}

interface HeroBannerProps {
  movie: MovieBase;
}

export default function HeroBanner({ movie }: HeroBannerProps) {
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
    <div className="relative w-full h-[90vh] overflow-hidden">
      {/* Background image with overlay */}
      <div className="absolute inset-0">
        <Image 
          src={getSafeImageUrl(movie)}
          alt={movie.name}
          fill
          priority
          className="object-cover"
          unoptimized
        />
        
        {/* Gradient overlays - dark version like screenshot */}
        <div className="absolute inset-0 bg-black/60"></div>
      </div>
      
      {/* Content container */}
      <div className="relative z-10 container mx-auto h-full flex flex-col justify-center px-4">
        <div className="max-w-5xl">
          {/* Very large title like screenshot */}
          <h1 className="text-6xl md:text-8xl font-bold text-white mb-5 leading-tight">
            {movie.name}
          </h1>
          
          {/* Movie info with dots between items */}
          <div className="flex flex-wrap items-center space-x-2 mb-8 text-white/80">
            <span>{movie.origin_name}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-white/50 inline-block"></span>
            <span>{movie.year}</span>
            {movie.time && (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-white/50 inline-block"></span>
                <span>{movie.time}</span>
              </>
            )}
            {movie.episode_current && (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-white/50 inline-block"></span>
                <span>{movie.episode_current}</span>
              </>
            )}
          </div>
          
          {/* Simple description - one line only */}
          <p className="text-white/80 text-base mb-8 line-clamp-1 max-w-3xl">
            Không có mô tả
          </p>
          
          {/* Button group with minimal styling like screenshot */}
          <div className="flex items-center gap-4 mt-4">
            <Link
              href={`/phim/${movie.slug}/xem`}
              className="group flex items-center"
            >
              <span className="flex items-center justify-center w-12 h-12 rounded-full bg-white/10 mr-2 group-hover:bg-white/20 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
              </span>
              <span className="text-white font-medium">Phát</span>
            </Link>
            
            <Link
              href={`/phim/${movie.slug}`}
              className="group flex items-center"
            >
              <span className="flex items-center justify-center w-12 h-12 rounded-full bg-white/10 mr-2 group-hover:bg-white/20 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2h-1v-3a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </span>
              <span className="text-white font-medium">Chi Tiết</span>
            </Link>
          </div>
        </div>
      </div>
      
      {/* Quality badge */}
      <div className="absolute top-4 right-4 z-20">
        <div className="px-3 py-1 bg-yellow-500 text-white text-sm font-medium rounded">
          HD
        </div>
      </div>
      
      {/* Episode badge if available */}
      {movie.episode_current && (
        <div className="absolute top-4 right-20 z-20">
          <div className="px-3 py-1 bg-white/20 text-white text-sm font-medium rounded backdrop-blur-sm">
            {movie.episode_current.includes('Tập') ? movie.episode_current : `Tập ${movie.episode_current}`}
          </div>
        </div>
      )}
    </div>
  );
} 