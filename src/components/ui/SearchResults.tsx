"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAppSelector } from '@/redux/hooks';
import { getImageUrl } from '@/lib/imageUtils';

interface SearchResultsProps {
  maxResults?: number;
  className?: string;
  onResultClick?: () => void;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  maxResults = 5,
  className = '',
  onResultClick,
}) => {
  const { results, loading, error, keyword, totalItems } = useAppSelector(state => state.search);
  
  // Show when there's a keyword and either we have results, are loading, or have an error
  const shouldShow = keyword.trim().length > 1 && (results.length > 0 || loading || error);
  
  if (!shouldShow) return null;
  
  const displayedResults = maxResults > 0 ? results.slice(0, maxResults) : results;
  const hasMoreResults = results.length > displayedResults.length;
  
  return (
    <div className={`bg-gray-900/95 backdrop-blur-md rounded-lg shadow-xl overflow-hidden w-full ${className}`}>
      {/* Loading state */}
      {loading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      )}
      
      {/* Error state */}
      {error && (
        <div className="p-4 text-center text-red-400">
          <p>{error}</p>
        </div>
      )}
      
      {/* Results */}
      {!loading && !error && displayedResults.length > 0 && (
        <div>
          {/* Results count */}
          <div className="px-4 py-2 bg-gray-800/70 border-b border-gray-700">
            <p className="text-sm text-gray-300">
              Tìm thấy {totalItems} kết quả cho &quot;{keyword}&quot;
            </p>
          </div>
          
          {/* Results list */}
          <ul className="divide-y divide-gray-800 max-h-[60vh] overflow-y-auto">
            {displayedResults.map(movie => (
              <li key={movie._id || `movie-${movie.slug}`} className="hover:bg-gray-800/50 transition-colors">
                <Link 
                  href={`/phim/${movie.slug}`} 
                  className="flex items-center p-3 space-x-3"
                  onClick={onResultClick}
                >
                  {/* Movie thumbnail */}
                  <div className="flex-shrink-0 w-12 h-16 relative overflow-hidden rounded">
                    <Image
                      src={getImageUrl(movie.thumb_url)}
                      alt={movie.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                      unoptimized
                    />
                  </div>
                  
                  {/* Movie info */}
                  <div className="flex-grow min-w-0">
                    <h4 className="text-white font-medium truncate">{movie.name}</h4>
                    <p className="text-gray-400 text-sm truncate">{movie.origin_name}</p>
                    <div className="flex items-center mt-1">
                      <span className="text-xs px-1.5 py-0.5 bg-primary-700 text-white rounded">
                        {movie.quality}
                      </span>
                      <span className="text-xs text-gray-400 ml-2">
                        {movie.year}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          
          {/* View all results link */}
          {hasMoreResults && (
            <div className="p-3 text-center border-t border-gray-700">
              <Link 
                href={`/tim-kiem?q=${encodeURIComponent(keyword)}`}
                className="text-primary-400 hover:text-primary-300 text-sm font-medium"
                onClick={onResultClick}
              >
                Xem tất cả {totalItems} kết quả
              </Link>
            </div>
          )}
        </div>
      )}
      
      {/* No results */}
      {!loading && !error && keyword && displayedResults.length === 0 && (
        <div className="p-6 text-center">
          <p className="text-gray-300 mb-1">Không tìm thấy kết quả cho &quot;{keyword}&quot;</p>
          <p className="text-gray-400 text-sm">Vui lòng thử từ khóa khác</p>
        </div>
      )}
    </div>
  );
};

export default SearchResults; 