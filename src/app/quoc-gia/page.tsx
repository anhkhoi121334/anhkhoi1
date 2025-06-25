"use client";

import React from 'react';
import MainLayout from '@/components/layout/MainLayout';
import Link from 'next/link';
import { useCountries } from '@/hooks/useCountries';
import { Country } from '@/types';

export default function CountriesPage() {
  const { countries, loading, error } = useCountries();

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-4">
            Quốc gia
          </h1>
          
          {/* Breadcrumbs */}
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <Link href="/" className="hover:text-primary-500">Trang chủ</Link>
            <span className="mx-2">/</span>
            <span className="text-primary-500">Quốc gia</span>
          </div>
        </div>
        
        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center min-h-[300px]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
          </div>
        )}
        
        {/* Error State */}
        {error && (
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
        
        {/* Countries Grid */}
        {!loading && !error && countries && countries.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {countries.map((country: Country, index: number) => (
              <Link 
                key={country.id || `country-${country.slug || index}`} 
                href={`/quoc-gia/${country.slug}`}
              >
                <div className="bg-gradient-to-br from-indigo-800 to-primary-700 p-6 rounded-lg shadow-md hover:shadow-lg transition-all transform hover:-translate-y-1 text-center">
                  <h3 className="font-medium text-white">{country.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        )}
        
        {/* No Countries Found */}
        {!loading && !error && (!countries || countries.length === 0) && (
          <div className="flex flex-col items-center justify-center min-h-[300px]">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Không tìm thấy quốc gia</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 text-center">
              Không có quốc gia nào để hiển thị.
            </p>
            <Link 
              href="/"
              className="px-6 py-2 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors"
            >
              Về trang chủ
            </Link>
          </div>
        )}
      </div>
    </MainLayout>
  );
} 