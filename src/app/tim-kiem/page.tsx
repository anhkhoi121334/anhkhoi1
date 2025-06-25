"use client";

import React, { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import MovieSearchResults from '@/components/movie/MovieSearchResults';
import Pagination from '@/components/ui/Pagination';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { searchMovies, setKeyword } from '@/redux/slices/searchSlice';
import SearchBox from '@/components/ui/SearchBox';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  
  const keyword = searchParams?.get('q') || '';
  const page = Number(searchParams?.get('page') || '1');
  
  const { results: movies, loading, error, totalItems, totalPages, currentPage } = useAppSelector(state => state.search);
  
  // Fetch search results when params change
  useEffect(() => {
    if (keyword) {
      dispatch(setKeyword(keyword));
      dispatch(searchMovies({ keyword, page }));
    }
  }, [keyword, page, dispatch]);
  
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-6">
            Tìm kiếm phim
          </h1>
          
          {/* Search Form */}
          <div className="max-w-2xl mx-auto mb-8">
            <SearchBox 
              placeholder="Nhập tên phim, diễn viên hoặc đạo diễn..." 
              redirectOnSearch={true}
              autoSearch={false}
            />
          </div>
          
          {/* Breadcrumbs */}
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <Link href="/" className="hover:text-primary-500">Trang chủ</Link>
            <span className="mx-2">/</span>
            <span className="text-primary-500">Tìm kiếm</span>
            {keyword && (
              <>
                <span className="mx-2">/</span>
                <span className="text-primary-500">&quot;{keyword}&quot;</span>
              </>
            )}
          </div>
        </div>
        
        {/* Search Results */}
        {keyword ? (
          <>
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
                  onClick={() => dispatch(searchMovies({ keyword, page }))}
                  className="px-6 py-2 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors"
                >
                  Thử lại
                </button>
              </div>
            )}
            
            {/* Results */}
            {!loading && !error && (
              <>
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Kết quả tìm kiếm: &quot;{keyword}&quot;
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Tìm thấy {totalItems} kết quả
                  </p>
                </div>
                
                {/* Movie Results */}
                <MovieSearchResults 
                  movies={movies as any}
                  loading={loading} 
                  error={error} 
                  keyword={keyword} 
                  totalItems={totalItems} 
                />
                
                {/* No Results */}
                {movies.length === 0 && !loading && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Không tìm thấy kết quả</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-center max-w-md mb-6">
                      Không tìm thấy phim nào phù hợp với từ khóa &quot;{keyword}&quot;. Vui lòng thử từ khóa khác.
                    </p>
                    <div className="flex gap-4">
                      <button 
                        onClick={() => router.push('/')}
                        className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                      >
                        Về trang chủ
                      </button>
                      <button 
                        onClick={() => router.push('/phim-moi')}
                        className="px-6 py-2 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors"
                      >
                        Xem phim mới
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex justify-center">
                    <Pagination 
                      currentPage={currentPage} 
                      totalPages={totalPages} 
                      baseUrl={`/tim-kiem?q=${encodeURIComponent(keyword)}`}
                    />
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-12">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Tìm kiếm phim</h3>
            <p className="text-gray-600 dark:text-gray-400 text-center max-w-md mb-6">
              Nhập từ khóa tìm kiếm để tìm phim bạn muốn xem.
            </p>
          </div>
        )}
      </div>
    </MainLayout>
  );
} 