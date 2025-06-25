"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Movie } from '@/services/api/ophim';
import { getImageUrl } from '@/lib/imageUtils';

interface MovieCardProps {
  movie: Movie;
}

export default function MovieCard({ movie }: MovieCardProps) {
  return (
    <Link href={`/phim/${movie.slug}`} className="group">
      <div className="relative overflow-hidden rounded-lg aspect-[2/3] bg-gray-800">
        <Image
          src={getImageUrl(movie.thumb_url)}
          alt={movie.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
          className="object-cover transition-transform duration-300 group-hover:scale-110"
          unoptimized
        />
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"></div>
        
        {/* Movie info */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="text-sm font-medium text-white line-clamp-2 group-hover:text-primary-400 transition-colors">
            {movie.name}
          </h3>
          <p className="text-xs text-gray-300 mt-1 line-clamp-1">
            {movie.origin_name}
          </p>
        </div>
        
        {/* Quality badge */}
        <div className="absolute top-2 left-2 bg-primary-500 text-white text-xs px-2 py-1 rounded">
          {movie.quality}
        </div>
        
        {/* Episode badge */}
        {movie.episode_current && (
          <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
            {movie.episode_current}
          </div>
        )}
      </div>
    </Link>
  );
} 