"use client";

import React from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import MovieGrid from '@/components/movie/MovieGrid';
import Pagination from '@/components/ui/Pagination';
import { useCountryMovies } from '@/hooks/useCountryMovies';
import Link from 'next/link';

export default function CountryPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const page = Number(searchParams?.get('page') || '1');
  
  const countrySlug = params?.slug ? (Array.isArray(params.slug) ? params.slug[0] : params.slug as string) : '';
  const { movies, country, loading, error, pagination } = useCountryMovies(countrySlug, page);

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">
                {country ? `Phim ${country.name}` : 'Danh sách phim'}
              </h1>
              {country && (
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Tổng hợp phim hay đến từ {country.name}
                </p>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <Link 
                href="/quoc-gia"
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Tất cả quốc gia
              </Link>
            </div>
          </div>
          
          {/* Breadcrumbs */}
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <Link href="/" className="hover:text-primary-500">Trang chủ</Link>
            <span className="mx-2">/</span>
            <Link href="/quoc-gia" className="hover:text-primary-500">Quốc gia</Link>
            {country && (
              <>
                <span className="mx-2">/</span>
                <span className="text-primary-500">{country.name}</span>
              </>
            )}
          </div>
        </div>
        
        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center min-h-[300px]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
          </div>
        )}
        
        {/* Error State */}
        {error && !loading && (
          <div className="flex flex-col items-center justify-center min-h-[300px]">
            <h2 className="text-xl font-bold text-red-500 mb-4">Đã xảy ra lỗi</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 text-center">
              {error}
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors"
            >
              Thử lại
            </button>
          </div>
        )}
        
        {/* Movie Grid */}
        {!loading && !error && movies && movies.length > 0 && (
          <>
            <MovieGrid movies={movies as any} />
            
            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <Pagination 
                  currentPage={pagination.currentPage} 
                  totalPages={pagination.totalPages} 
                  baseUrl={`/quoc-gia/${countrySlug}`}
                />
              </div>
            )}
          </>
        )}
        
        {/* No Movies Found */}
        {!loading && !error && (!movies || movies.length === 0) && (
          <div className="flex flex-col items-center justify-center min-h-[300px]">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Không tìm thấy phim</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 text-center">
              Không có phim nào thuộc quốc gia này. Vui lòng thử quốc gia khác.
            </p>
            <Link 
              href="/quoc-gia"
              className="px-6 py-2 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors"
            >
              Xem tất cả quốc gia
            </Link>
          </div>
        )}
      </div>
    </MainLayout>
  );
} 