"use client";

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import { useMovieDetail } from '@/hooks/useMovieDetail';
import Image from 'next/image';
import Link from 'next/link';
import { getImageUrl } from '@/lib/imageUtils';
import { Category, Country } from '@/types';

export default function MovieDetailPage() {
  const params = useParams();
  const slug = params?.slug;
  const movieSlug = Array.isArray(slug) ? slug[0] : (slug as string);
  
  const { movie, loading, error, source } = useMovieDetail(movieSlug);

  // Tabs state
  const [activeTab, setActiveTab] = useState<'info' | 'episodes'>('info');
  // Server state for episodes
  const [activeServer, setActiveServer] = useState<number>(0);

  if (loading) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </MainLayout>
    );
  }

  if (error || !movie) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[50vh]">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Không tìm thấy phim</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {error || "Không thể tải thông tin phim. Vui lòng thử lại sau."}
          </p>
          <Link 
            href="/"
            className="px-6 py-2 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors"
          >
            Quay lại trang chủ
          </Link>
        </div>
      </MainLayout>
    );
  }

  // Xử lý dữ liệu khác nhau từ MongoDB và Ophim API
  const getCategories = () => {
    if (!movie.category) return [];
    
    // Kiểm tra nếu category là mảng chuỗi (từ MongoDB)
    if (Array.isArray(movie.category) && typeof movie.category[0] === 'string') {
      return (movie.category as unknown as string[]).map((name: string) => ({
        id: name,
        name: name,
        slug: name.toLowerCase().replace(/\s+/g, '-')
      }));
    }
    
    // Nếu là mảng object (từ Ophim API)
    return movie.category as Category[];
  };
  
  const getCountries = () => {
    if (!movie.country) return [];
    
    // Kiểm tra nếu country là mảng chuỗi (từ MongoDB)
    if (Array.isArray(movie.country) && typeof movie.country[0] === 'string') {
      return (movie.country as unknown as string[]).map((name: string) => ({
        id: name,
        name: name,
        slug: name.toLowerCase().replace(/\s+/g, '-')
      }));
    }
    
    // Nếu là mảng object (từ Ophim API)
    return movie.country as Country[];
  };
  
  // Check if episodes exist and have proper structure
  const hasEpisodes = movie.episodes && Array.isArray(movie.episodes) && movie.episodes.length > 0;
  
  // Debug episodes structure
  console.log('Episodes structure:', hasEpisodes ? movie.episodes : 'No episodes');
  console.log('Data source:', source);

  const categories = getCategories();
  const countries = getCountries();

  return (
    <MainLayout>
      {/* Movie Hero Section */}
      <div className="relative mb-8">
        {/* Background Image */}
        <div className="relative h-[300px] md:h-[400px] w-full overflow-hidden">
          <Image
            src={getImageUrl(movie.poster_url || movie.thumb_url)}
            alt={movie.name}
            fill
            className="object-cover blur-sm opacity-30"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent"></div>
        </div>

        {/* Movie Info */}
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-6 -mt-32 relative z-10">
            {/* Movie Poster */}
            <div className="w-full md:w-1/4 lg:w-1/5">
              <div className="relative aspect-[2/3] rounded-lg overflow-hidden shadow-lg">
                <Image
                  src={getImageUrl(movie.thumb_url)}
                  alt={movie.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              
              {/* Source Badge */}
              {source && (
                <div className="mt-2 text-center">
                  <span className={`px-2 py-1 rounded text-xs ${
                    source === 'mongodb' ? 'bg-blue-500 text-white' : 'bg-green-500 text-white'
                  }`}>
                    {source === 'mongodb' ? 'MongoDB' : 'Ophim API'}
                  </span>
                </div>
              )}
            </div>

            {/* Movie Details */}
            <div className="w-full md:w-3/4 lg:w-4/5 text-white">
              <h1 className="text-2xl md:text-4xl font-bold mb-2">{movie.name}</h1>
              <h2 className="text-lg md:text-xl text-gray-300 mb-4">{movie.origin_name} ({movie.year})</h2>
              
              {/* Movie Meta */}
              <div className="flex flex-wrap gap-2 mb-4">
                {movie.quality && (
                  <span className="px-2 py-1 bg-primary-500 rounded text-xs">
                    {movie.quality}
                  </span>
                )}
                {movie.episode_current && (
                  <span className="px-2 py-1 bg-gray-700 rounded text-xs">
                    {movie.episode_current}
                  </span>
                )}
                {movie.time && (
                  <span className="px-2 py-1 bg-gray-700 rounded text-xs">
                    {movie.time}
                  </span>
                )}
                {movie.lang && (
                  <span className="px-2 py-1 bg-gray-700 rounded text-xs">
                    {movie.lang}
                  </span>
                )}
              </div>

              {/* Categories */}
              {categories && categories.length > 0 && (
                <div className="mb-4">
                  <span className="text-gray-400">Thể loại: </span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {categories.map((cat, index) => (
                      <Link 
                        key={cat.id || index} 
                        href={`/the-loai/${cat.slug}`}
                        className="px-3 py-1 bg-gray-800 text-white text-xs rounded-full hover:bg-primary-500 transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Countries */}
              {countries && countries.length > 0 && (
                <div className="mb-4">
                  <span className="text-gray-400">Quốc gia: </span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {countries.map((country, index) => (
                      <Link 
                        key={country.id || index} 
                        href={`/quoc-gia/${country.slug}`}
                        className="px-3 py-1 bg-gray-800 text-white text-xs rounded-full hover:bg-primary-500 transition-colors"
                      >
                        {country.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Director & Cast */}
              {movie.director && movie.director.length > 0 && (
                <div className="mb-2">
                  <span className="text-gray-400">Đạo diễn: </span>
                  <span>{movie.director.join(', ')}</span>
                </div>
              )}
              
              {movie.actor && movie.actor.length > 0 && (
                <div className="mb-4">
                  <span className="text-gray-400">Diễn viên: </span>
                  <span>{movie.actor.join(', ')}</span>
                </div>
              )}

              {/* Watch Button */}
              <div className="mt-6">
                <Link 
                  href={`/phim/${movieSlug}/xem`}
                  className="px-6 py-3 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors font-medium flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  Xem phim
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs and Content */}
      <div className="container mx-auto px-4">
        {/* Tabs */}
        <div className="flex border-b border-gray-700 mb-6">
          <button 
            className={`px-4 py-2 font-medium ${activeTab === 'info' ? 'text-primary-500 border-b-2 border-primary-500' : 'text-gray-400 hover:text-gray-300'}`}
            onClick={() => setActiveTab('info')}
          >
            Thông tin phim
          </button>
          <button 
            className={`px-4 py-2 font-medium ${activeTab === 'episodes' ? 'text-primary-500 border-b-2 border-primary-500' : 'text-gray-400 hover:text-gray-300'}`}
            onClick={() => setActiveTab('episodes')}
          >
            Danh sách tập
          </button>
        </div>

        {/* Tab Content */}
        <div className="mb-12">
          {activeTab === 'info' ? (
            <div>
              <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Nội dung phim</h3>
              <div 
                className="text-gray-700 dark:text-gray-300 leading-relaxed" 
                dangerouslySetInnerHTML={{ __html: movie.content }}
              />
            </div>
          ) : (
            <div>
              {hasEpisodes ? (
                <div>
                  <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">Danh sách tập phim</h3>
                  
                  {/* Server Selection */}
                  {movie.episodes.length > 1 && (
                    <div className="mb-4">
                      <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Chọn Server:</div>
                      <div className="flex flex-wrap gap-2">
                        {movie.episodes.map((server, idx) => (
                          <button
                            key={idx}
                            onClick={() => setActiveServer(idx)}
                            className={`px-3 py-1 rounded ${
                              activeServer === idx 
                                ? 'bg-primary-500 text-white' 
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600'
                            }`}
                          >
                            {server.server_name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Episode List */}
                  {movie.episodes[activeServer] && movie.episodes[activeServer].server_data && (
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                      {movie.episodes[activeServer].server_data.map((episode, index) => (
                        <Link
                          key={index}
                          href={`/phim/${movieSlug}/xem?server=${activeServer}&episode=${index}`}
                          className="px-3 py-2 rounded text-center bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600"
                        >
                          {episode.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-100 dark:bg-gray-800 rounded">
                  <p className="text-gray-500 dark:text-gray-400">Không có tập phim nào</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
} 