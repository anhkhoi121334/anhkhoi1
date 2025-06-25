"use client";

import React, { useEffect, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import MovieSlider from '@/components/movie/MovieSlider';
import MovieGrid from '@/components/movie/MovieGrid';
import HeroBanner from '@/components/movie/HeroBanner';
import Link from 'next/link';
import { Movie } from '@/types';
import { useMovies } from '@/hooks/useMovies';

export default function HomePage() {
  // Sử dụng useMovies với tham số useLocalDb=true để chạy song song cả hai API
  const { 
    movies: latestMovies, 
    loading: loadingLatest, 
    error: latestError,
    source: latestSource
  } = useMovies('phim-moi', 1, true);
  
  const { 
    movies: seriesMovies, 
    loading: loadingSeries, 
    error: seriesError,
    source: seriesSource
  } = useMovies('phim-bo', 1, true);
  
  const { 
    movies: singleMovies, 
    loading: loadingSingle, 
    error: singleError,
    source: singleSource
  } = useMovies('phim-le', 1, true);
  
  const { 
    movies: cartoonMovies, 
    loading: loadingCartoon, 
    error: cartoonError,
    source: cartoonSource
  } = useMovies('hoat-hinh', 1, true);

  // Featured movies (random selection from latest)
  const [featuredMovies, setFeaturedMovies] = useState<Movie[]>([]);
  const [heroBannerMovie, setHeroBannerMovie] = useState<Movie | null>(null);

  useEffect(() => {
    if (latestMovies && latestMovies.length > 0) {
      // Set a featured movie for the hero banner (prefer anime or popular movies)
      const animeMovies = latestMovies.filter(m => 
        m.category?.some((c: any) => 
          (c.name && c.name.toLowerCase().includes('anime')) || 
          (c.name && c.name.toLowerCase().includes('hoạt hình')) ||
          (typeof c === 'string' && (c.toLowerCase().includes('anime') || c.toLowerCase().includes('hoạt hình')))
        )
      );
      
      // Pick either an anime movie or the first movie with good poster
      const heroMovie = animeMovies.length > 0 
        ? animeMovies[Math.floor(Math.random() * animeMovies.length)]
        : latestMovies.find(m => m.poster_url) || latestMovies[0];
      
      setHeroBannerMovie(heroMovie);
      
      // Select random movies for the carousel, excluding the hero banner movie
      const otherMovies = latestMovies.filter(m => m._id !== heroMovie._id);
      const randomMovies = [...otherMovies]
        .sort(() => 0.5 - Math.random())
        .slice(0, 8);
      
      setFeaturedMovies(randomMovies);
    }
  }, [latestMovies]);

  const isLoading = loadingLatest || loadingSeries || loadingSingle || loadingCartoon;

  // Hiển thị nguồn dữ liệu
  const getSourceBadge = (source: string) => {
    switch(source) {
      case 'mongodb':
        return <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full ml-2">MongoDB</span>;
      case 'ophim':
        return <span className="text-xs bg-green-500 text-white px-2 py-1 rounded-full ml-2">Ophim API</span>;
      case 'combined':
        return <span className="text-xs bg-purple-500 text-white px-2 py-1 rounded-full ml-2">Kết hợp</span>;
      default:
        return null;
    }
  };

  return (
    <MainLayout>
      {isLoading ? (
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      ) : (
        <>
          {/* Hero Banner */}
          {heroBannerMovie && (
            <section className="w-full">
              <HeroBanner movie={heroBannerMovie} />
            </section>
          )}
          
          <div className="container mx-auto px-4 py-12">
            {/* Section divider */}
            <div className="border-l-4 border-primary-500 pl-4 mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-white">Phim Đề Xuất</h2>
            </div>
            
          {/* Featured Movies Slider */}
          {featuredMovies.length > 0 && (
              <section className="mb-16">
                <MovieSlider movies={featuredMovies} />
            </section>
          )}
          
          {/* Latest Movies */}
            <section className="mb-16">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white pl-4 border-l-4 border-primary-500">
                  Phim Mới Cập Nhật
                  {getSourceBadge(latestSource)}
                </h2>
              <Link 
                href="/phim-moi" 
                  className="text-primary-400 hover:text-primary-300 transition-colors font-medium flex items-center gap-1 group"
              >
                  <span>Xem tất cả</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
              </Link>
            </div>
            {latestMovies && latestMovies.length > 0 ? (
              <MovieGrid movies={latestMovies.slice(0, 12)} />
            ) : (
                <div className="text-center py-8 bg-purple-900/20 rounded-lg">Không có phim mới</div>
            )}
          </section>
          
          {/* Series */}
            <section className="mb-16">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white pl-4 border-l-4 border-primary-500">
                  Phim Bộ Mới
                  {getSourceBadge(seriesSource)}
                </h2>
              <Link 
                href="/phim-bo" 
                  className="text-primary-400 hover:text-primary-300 transition-colors font-medium flex items-center gap-1 group"
              >
                  <span>Xem tất cả</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
              </Link>
            </div>
            {seriesMovies && seriesMovies.length > 0 ? (
              <MovieGrid movies={seriesMovies.slice(0, 6)} />
            ) : (
                <div className="text-center py-8 bg-purple-900/20 rounded-lg">Không có phim bộ mới</div>
            )}
          </section>
          
          {/* Single Movies */}
            <section className="mb-16">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white pl-4 border-l-4 border-primary-500">
                  Phim Lẻ Mới
                  {getSourceBadge(singleSource)}
                </h2>
              <Link 
                href="/phim-le" 
                  className="text-primary-400 hover:text-primary-300 transition-colors font-medium flex items-center gap-1 group"
              >
                  <span>Xem tất cả</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
              </Link>
            </div>
            {singleMovies && singleMovies.length > 0 ? (
              <MovieGrid movies={singleMovies.slice(0, 6)} />
            ) : (
                <div className="text-center py-8 bg-purple-900/20 rounded-lg">Không có phim lẻ mới</div>
            )}
          </section>
          
          {/* Cartoons */}
          <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white pl-4 border-l-4 border-primary-500">
                  Hoạt Hình Mới
                  {getSourceBadge(cartoonSource)}
                </h2>
              <Link 
                href="/danh-sach/hoat-hinh" 
                  className="text-primary-400 hover:text-primary-300 transition-colors font-medium flex items-center gap-1 group"
              >
                  <span>Xem tất cả</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
              </Link>
            </div>
            {cartoonMovies && cartoonMovies.length > 0 ? (
              <MovieGrid movies={cartoonMovies.slice(0, 6)} />
            ) : (
                <div className="text-center py-8 bg-purple-900/20 rounded-lg">Không có phim hoạt hình mới</div>
            )}
          </section>
        </div>
        </>
      )}
    </MainLayout>
  );
}
