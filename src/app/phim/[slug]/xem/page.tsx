"use client";

import React, { useState, useEffect } from 'react';
import { useWatchMovie } from '@/hooks/useWatchMovie';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getImageUrl } from '@/lib/imageUtils';
import MainLayout from '@/components/layout/MainLayout';

export default function WatchMoviePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const movieSlug = params?.slug as string;
  
  // Get server and episode from URL params
  const serverParam = searchParams?.get('server');
  const episodeParam = searchParams?.get('episode');
  
  const initialServer = serverParam ? parseInt(serverParam) : 0;
  const initialEpisode = episodeParam ? parseInt(episodeParam) : 0;
  
  const [showInfo, setShowInfo] = useState(false);
  const [videoStarted, setVideoStarted] = useState(false);
  
  const { 
    movie, 
    loading, 
    error, 
    currentServer, 
    currentEpisode, 
    setServerIndex, 
    setEpisodeIndex,
    serverIndex,
    episodeIndex
  } = useWatchMovie(movieSlug, initialServer, initialEpisode);

  // Update URL when server or episode changes
  useEffect(() => {
    if (movie) {
      router.replace(`/phim/${movieSlug}/xem?server=${serverIndex}&episode=${episodeIndex}`);
    }
  }, [serverIndex, episodeIndex, movieSlug, router, movie]);

  // Reset video state when episode changes
  useEffect(() => {
    setVideoStarted(false);
  }, [currentEpisode]);

  const handlePlayVideo = () => {
    setVideoStarted(true);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center p-10">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </MainLayout>
    );
  }

  if (error || !movie) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center flex-col p-10">
          <h2 className="text-2xl font-bold mb-4">
            {error || "Không tìm thấy phim"}
          </h2>
          <button 
            onClick={() => router.back()} 
            className="px-6 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-md"
          >
            Quay lại
          </button>
        </div>
      </MainLayout>
    );
  }

  // Check if movie has episodes
  const hasEpisodes = movie.episodes && Array.isArray(movie.episodes) && movie.episodes.length > 0;

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-4">
        {/* Breadcrumb */}
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-4">
          <Link href="/" className="hover:text-primary-500">Trang chủ</Link>
          <span className="mx-2">/</span>
          <Link href={`/phim/${movie.slug}`} className="hover:text-primary-500">{movie.name}</Link>
          <span className="mx-2">/</span>
          <span className="text-primary-500">Xem phim</span>
      </div>

        {/* Movie Title */}
        <h1 className="text-2xl font-bold mb-2">{movie.name}</h1>
        <h2 className="text-lg text-gray-500 dark:text-gray-400 mb-4">
          {movie.origin_name} {currentEpisode && `- ${currentEpisode.name}`}
        </h2>

      {/* Video Player */}
        <div className="w-full bg-black rounded-lg overflow-hidden mb-6 shadow-xl">
          <div className="aspect-video relative">
        {currentEpisode ? (
              <>
                {videoStarted ? (
          <>
            {currentEpisode.link_m3u8 && (currentEpisode.link_m3u8.includes('.m3u8') || currentEpisode.link_m3u8.includes('.mp4')) ? (
              <div className="w-full h-full">
                <video
                  src={currentEpisode.link_m3u8}
                  className="w-full h-full"
                  controls
                  autoPlay
                  playsInline
                ></video>
              </div>
            ) : (
              <iframe
                src={currentEpisode.link_embed}
                className="w-full h-full"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                title={`${movie.name} - ${currentEpisode.name}`}
              ></iframe>
            )}
          </>
        ) : (
                  <div className="w-full h-full relative">
                    {/* Video Thumbnail */}
                    <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                      <Image 
                        src={getImageUrl(movie.thumb_url)}
                        alt={movie.name}
                        fill
                        className="object-contain opacity-40"
                      />
                    </div>
                    
                    {/* Play Button Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <button 
                        onClick={handlePlayVideo}
                        className="flex items-center justify-center w-20 h-20 bg-primary-600 hover:bg-primary-700 text-white rounded-full transition-transform transform hover:scale-110 focus:outline-none"
                        aria-label="Phát video"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                    
                    {/* Video Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black to-transparent">
                      <h3 className="text-white text-lg font-medium">{movie.name}</h3>
                      <p className="text-gray-300 text-sm">{currentEpisode.name}</p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-800 text-white">
                <div className="text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p>Không có nguồn phát</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Server Selection */}
        {hasEpisodes && movie.episodes.length > 1 && (
          <div className="mb-6 bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">Chọn Server:</h3>
            <div className="flex flex-wrap gap-2">
              {movie.episodes.map((server, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setServerIndex(idx);
                    setEpisodeIndex(0);
                  }}
                  className={`py-2 px-4 rounded-md text-center transition-colors ${
                    serverIndex === idx
                      ? 'bg-primary-600 text-white font-medium'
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
        {currentServer && currentServer.server_data && currentServer.server_data.length > 0 && (
          <div className="mb-8 bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">Danh sách tập phim:</h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2">
              {currentServer.server_data.map((episode, index) => (
              <button
                key={index}
                onClick={() => setEpisodeIndex(index)}
                  className={`py-2 px-1 rounded-md text-center transition-colors ${
                  index === episodeIndex
                      ? 'bg-primary-600 text-white font-medium'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                {episode.name}
              </button>
            ))}
          </div>
        </div>
      )}

        {/* Toggle Info Button */}
        <div className="flex justify-center mb-6">
          <button 
            onClick={() => setShowInfo(!showInfo)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            {showInfo ? (
              <>
                <span>Ẩn thông tin phim</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
              </>
            ) : (
              <>
                <span>Xem thông tin phim</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </>
            )}
          </button>
        </div>

        {/* Movie Info (Collapsible) */}
        {showInfo && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-1">
              <div className="rounded-lg overflow-hidden mb-4 bg-gray-100 dark:bg-gray-800 shadow-md">
            <Image
                  src={getImageUrl(movie.thumb_url)}
              alt={movie.name || "Movie poster"}
              width={300}
              height={450}
              className="w-full h-auto"
            />
          </div>
              <div className="space-y-3 bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                <p className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Trạng thái:</span> 
                  <span>{movie.episode_current}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Thời lượng:</span> 
                  <span>{movie.time || 'N/A'}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Chất lượng:</span> 
                  <span>{movie.quality}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Năm:</span> 
                  <span>{movie.year}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Lượt xem:</span> 
                  <span>{movie.view?.toLocaleString() || '0'}</span>
                </p>
          </div>
        </div>
        
            <div className="md:col-span-2">
              <div className="mb-6 bg-gray-100 dark:bg-gray-800 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-3">Nội dung phim</h3>
            <div 
                  className="text-gray-700 dark:text-gray-300"
              dangerouslySetInnerHTML={{ __html: movie.content || 'Không có mô tả.' }}
            />
          </div>
          
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {movie.category && movie.category.length > 0 && (
                  <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2">Thể loại</h3>
              <div className="flex flex-wrap gap-2">
                {movie.category.map((cat, index) => (
                  <Link
                    key={index}
                    href={`/the-loai/${cat.slug}`}
                          className="bg-gray-200 dark:bg-gray-700 hover:bg-primary-100 dark:hover:bg-primary-900 py-1 px-3 rounded-full text-sm transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
          
          {movie.country && movie.country.length > 0 && (
                  <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2">Quốc gia</h3>
              <div className="flex flex-wrap gap-2">
                {movie.country.map((country, index) => (
                  <Link
                    key={index}
                    href={`/quoc-gia/${country.slug}`}
                          className="bg-gray-200 dark:bg-gray-700 hover:bg-primary-100 dark:hover:bg-primary-900 py-1 px-3 rounded-full text-sm transition-colors"
                  >
                    {country.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
          
          {movie.actor && movie.actor.length > 0 && (
                  <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2">Diễn viên</h3>
              <div className="flex flex-wrap gap-2">
                {movie.actor.map((actor, index) => (
                  <span
                    key={index}
                          className="bg-gray-200 dark:bg-gray-700 py-1 px-3 rounded-full text-sm"
                  >
                    {actor}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {movie.director && movie.director.length > 0 && (
                  <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2">Đạo diễn</h3>
              <div className="flex flex-wrap gap-2">
                {movie.director.map((director, index) => (
                  <span
                    key={index}
                          className="bg-gray-200 dark:bg-gray-700 py-1 px-3 rounded-full text-sm"
                  >
                    {director}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
        )}
      </div>
    </MainLayout>
  );
} 