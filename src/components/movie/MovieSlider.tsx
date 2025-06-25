"use client";

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
}

interface MovieSliderProps {
  movies: MovieBase[];
  title?: string;
}

export default function MovieSlider({ movies, title }: MovieSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const maxIndex = movies.length - 1;
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  // Auto slide
  useEffect(() => {
    if (movies.length <= 1) return;
    
    const startTimer = () => {
      timerRef.current = setTimeout(() => {
        handleNext();
      }, 6000);
    };
    
    startTimer();
    
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  // handleNext is created outside useEffect and is stable between renders
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, maxIndex, movies.length]);

  const handlePrev = () => {
    if (isAnimating) return;
    
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsAnimating(true);
    
    setCurrentIndex((prevIndex) => {
      const newIndex = prevIndex === 0 ? maxIndex : prevIndex - 1;
      setTimeout(() => setIsAnimating(false), 600);
      return newIndex;
    });
  };

  const handleNext = () => {
    if (isAnimating) return;
    
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsAnimating(true);
    
    setCurrentIndex((prevIndex) => {
      const newIndex = prevIndex === maxIndex ? 0 : prevIndex + 1;
      setTimeout(() => setIsAnimating(false), 600);
      return newIndex;
    });
  };

  const goToSlide = (index: number) => {
    if (isAnimating || index === currentIndex) return;
    
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsAnimating(true);
    setCurrentIndex(index);
    setTimeout(() => setIsAnimating(false), 600);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (sliderRef.current) {
      const { scrollLeft, clientWidth } = sliderRef.current;
      const scrollTo = direction === 'left' 
        ? scrollLeft - clientWidth / 2
        : scrollLeft + clientWidth / 2;
      
      sliderRef.current.scrollTo({
        left: scrollTo,
        behavior: 'smooth'
      });
    }
  };

  const handleScroll = () => {
    if (sliderRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    const slider = sliderRef.current;
    if (slider) {
      slider.addEventListener('scroll', handleScroll);
      // Check initially
      handleScroll();
      
      return () => slider.removeEventListener('scroll', handleScroll);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  if (movies.length === 0) {
    return null;
  }

  // Get movies to display in carousel
  const getVisibleMovies = () => {
    const result = [];
    // We want to show 5 movies at a time with currentIndex in the middle
    for (let i = -2; i <= 2; i++) {
      let index = currentIndex + i;
      // Handle wrapping
      if (index < 0) index = maxIndex + 1 + index;
      if (index > maxIndex) index = index - maxIndex - 1;
      result.push({
        movie: movies[index],
        position: i
      });
    }
    return result;
  };

  const visibleMovies = getVisibleMovies();

  return (
    <div className="space-y-6">
      {title && (
        <h2 className="text-xl md:text-3xl font-bold text-white pl-4 md:pl-6 border-l-4 border-primary-500">
          {title}
        </h2>
      )}
      
      {/* 3D Carousel style slider */}
      <div className="relative group">
        {showLeftArrow && (
          <button 
            onClick={() => scroll('left')}
            className="absolute left-2 md:left-10 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gradient-to-r from-primary-700 to-primary-900 text-white flex items-center justify-center hover:from-primary-600 hover:to-primary-800 transition-all shadow-lg hover:scale-110 disabled:opacity-50"
            aria-label="Previous slide"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}
        
        {showRightArrow && (
          <button 
            onClick={() => scroll('right')}
            className="absolute right-2 md:right-10 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gradient-to-r from-primary-700 to-primary-900 text-white flex items-center justify-center hover:from-primary-600 hover:to-primary-800 transition-all shadow-lg hover:scale-110 disabled:opacity-50"
            aria-label="Next slide"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
        
        <div 
          ref={sliderRef}
          className="carousel-container relative h-[340px] md:h-[440px] mx-auto overflow-hidden"
        >
          {visibleMovies.map(({ movie, position }, idx) => {
            // Calculate scale and opacity based on position
            const scale = position === 0 ? 1 : position === -1 || position === 1 ? 0.8 : 0.6;
            const opacity = position === 0 ? 1 : position === -1 || position === 1 ? 0.7 : 0.4;
            const zIndex = 100 - Math.abs(position) * 10;
            
            // Calculate position
            const translateX = position === 0 ? 0 : 
                             position === -1 ? '-38%' : 
                             position === 1 ? '38%' : 
                             position === -2 ? '-68%' : '68%';
            
            // Classes for the active card effect
            const activeCardClasses = position === 0 ? 
              'ring-2 ring-primary-500 shadow-[0_0_50px_rgba(139,92,246,0.5)] scale-105 rotate-0' : 
              position === -1 ? 'rotate-[-5deg]' : 
              position === 1 ? 'rotate-[5deg]' : 
              position === -2 ? 'rotate-[-10deg]' : 'rotate-[10deg]';
            
            return (
              <div
                key={movie._id}
                className={`carousel-item absolute top-0 left-0 right-0 mx-auto w-[240px] md:w-[300px] transition-all duration-600 cursor-pointer ${isAnimating ? '' : 'hover:scale-105'}`}
                style={{
                  transform: `translateX(${translateX}) scale(${scale})`,
                  opacity,
                  zIndex
                }}
                onClick={position !== 0 ? () => goToSlide(idx) : undefined}
              >
                <div className={`relative aspect-[2/3] rounded-xl overflow-hidden ${activeCardClasses} transition-all duration-500`}>
                  {/* Reflective top layer for shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-70 z-10"></div>
                  
                  {/* Movie image */}
          <Image
                    src={getSafeImageUrl(movie)}
                    alt={movie.name}
            fill
                    className="object-cover transform transition-transform duration-700 ease-in-out"
            unoptimized
          />
          
                  {/* Gradient overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-purple-950 via-purple-900/50 to-transparent"></div>
                  {position === 0 && (
                    <div className="absolute inset-0 bg-gradient-to-t from-primary-900/90 via-primary-800/20 to-transparent animate-pulse"></div>
                  )}
          
          {/* Movie info */}
                  <div className="absolute bottom-0 left-0 w-full p-4">
                    <h3 className="text-base md:text-lg font-bold text-white mb-1 truncate">
                      {movie.name}
              </h3>
                    <p className="text-xs md:text-sm text-primary-200 mb-2 truncate">
                      {movie.origin_name} • {movie.year}
              </p>
              
                    {position === 0 && (
                      <>
                        {/* Year + Categories for active slide */}
                        <div className="flex flex-wrap gap-2 mb-3">
                          {movie.category?.slice(0, 2).map((cat) => (
                            <span 
                    key={cat.id} 
                              className="text-[10px] md:text-xs bg-primary-800/60 text-primary-200 px-2 py-0.5 rounded-full"
                  >
                    {cat.name}
                            </span>
                ))}
              </div>
              
                        {/* Watch button */}
                        <div className="mt-2 flex items-center">
                <Link 
                            href={`/phim/${movie.slug}`}
                            className="px-4 py-1.5 bg-primary-600 text-white rounded-full hover:bg-primary-500 transition-all text-xs md:text-sm flex items-center gap-1 w-fit shadow-lg shadow-primary-900/50 hover:scale-105"
                >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  Xem phim
                </Link>
                
                          {/* Info badge */}
                          <div className="ml-2 text-xs text-purple-200">
                            {movie.time}
                          </div>
                        </div>
                      </>
                    )}
                    
                    {/* Quality & Episode badges */}
                    <div className="absolute top-2 right-2 flex gap-2">
                      <div className="px-2 py-0.5 bg-primary-600 text-white text-[10px] md:text-xs rounded backdrop-blur-sm shadow-md">
                        {movie.quality}
                      </div>
                      {movie.episode_current && (
                        <div className="px-2 py-0.5 bg-gray-900/80 text-white text-[10px] md:text-xs rounded backdrop-blur-sm">
                          {movie.episode_current}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Play icon overlay for inactive cards */}
                  {position !== 0 && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <div className="bg-primary-600/80 rounded-full p-2 transform scale-75">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="white">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
} 