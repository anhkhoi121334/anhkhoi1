"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface Movie {
  _id: string;
  name: string;
  origin_name: string;
  slug: string;
  type: string;
  status: string;
  thumb_url: string;
  year: number;
}

export default function AdminMoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedType, setSelectedType] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const itemsPerPage = 10;
  
  // Fetch movies on component mount - using mock data for now
  useEffect(() => {
    async function fetchMovies() {
      try {
        setIsLoading(true);
        // In a real implementation, this would be an API call
        // const response = await fetch('/api/admin/movies');
        // const data = await response.json();
        
        // For now, using mock data
        const mockMovies = [
          { _id: '1', name: 'Avengers: Endgame', origin_name: 'Avengers: Endgame', slug: 'avengers-endgame', type: 'movie', status: 'completed', thumb_url: '/placeholder-poster.jpg', year: 2019 },
          { _id: '2', name: 'Spider-Man: No Way Home', origin_name: 'Spider-Man: No Way Home', slug: 'spider-man-no-way-home', type: 'movie', status: 'completed', thumb_url: '/placeholder-poster.jpg', year: 2021 },
          { _id: '3', name: 'Loki', origin_name: 'Loki', slug: 'loki', type: 'series', status: 'ongoing', thumb_url: '/placeholder-poster.jpg', year: 2021 },
          { _id: '4', name: 'Black Widow', origin_name: 'Black Widow', slug: 'black-widow', type: 'movie', status: 'completed', thumb_url: '/placeholder-poster.jpg', year: 2021 },
          { _id: '5', name: 'Shang-Chi', origin_name: 'Shang-Chi and the Legend of the Ten Rings', slug: 'shang-chi', type: 'movie', status: 'completed', thumb_url: '/placeholder-poster.jpg', year: 2021 },
          { _id: '6', name: 'Eternals', origin_name: 'Eternals', slug: 'eternals', type: 'movie', status: 'completed', thumb_url: '/placeholder-poster.jpg', year: 2021 },
          { _id: '7', name: 'WandaVision', origin_name: 'WandaVision', slug: 'wandavision', type: 'series', status: 'completed', thumb_url: '/placeholder-poster.jpg', year: 2021 },
          { _id: '8', name: 'The Falcon and The Winter Soldier', origin_name: 'The Falcon and The Winter Soldier', slug: 'the-falcon-and-the-winter-soldier', type: 'series', status: 'completed', thumb_url: '/placeholder-poster.jpg', year: 2021 },
          { _id: '9', name: 'Hawkeye', origin_name: 'Hawkeye', slug: 'hawkeye', type: 'series', status: 'ongoing', thumb_url: '/placeholder-poster.jpg', year: 2021 },
          { _id: '10', name: 'Moon Knight', origin_name: 'Moon Knight', slug: 'moon-knight', type: 'series', status: 'upcoming', thumb_url: '/placeholder-poster.jpg', year: 2022 },
          { _id: '11', name: 'Doctor Strange in the Multiverse of Madness', origin_name: 'Doctor Strange in the Multiverse of Madness', slug: 'doctor-strange-in-the-multiverse-of-madness', type: 'movie', status: 'upcoming', thumb_url: '/placeholder-poster.jpg', year: 2022 },
          { _id: '12', name: 'Thor: Love and Thunder', origin_name: 'Thor: Love and Thunder', slug: 'thor-love-and-thunder', type: 'movie', status: 'upcoming', thumb_url: '/placeholder-poster.jpg', year: 2022 },
        ];
        
        setMovies(mockMovies);
      } catch (err) {
        setError('Không thể tải danh sách phim');
        console.error('Error fetching movies:', err);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchMovies();
  }, []);
  
  const handleDeleteMovie = async (movieId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa phim này?')) {
      return;
    }
    
    try {
      // In a real implementation, this would be an API call
      // const response = await fetch(`/api/admin/movies/${movieId}`, {
      //   method: 'DELETE',
      // });
      // const data = await response.json();
      
      // For now, just remove from state
      setMovies(movies.filter(movie => movie._id !== movieId));
    } catch (err) {
      setError('Không thể xóa phim');
      console.error('Error deleting movie:', err);
    }
  };

  // Get unique years for filter
  const years = [...new Set(movies.map(movie => movie.year))].sort((a, b) => b - a);

  // Filter movies based on search term, type and year
  const filteredMovies = movies.filter(movie => {
    const matchesSearch = 
      movie.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movie.origin_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedType === 'all' || movie.type === selectedType;
    const matchesYear = selectedYear === 'all' || movie.year.toString() === selectedYear;
    
    return matchesSearch && matchesType && matchesYear;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentMovies = filteredMovies.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredMovies.length / itemsPerPage);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Quản lý phim</h1>
        <p className="text-gray-400">Quản lý danh sách phim, thêm, sửa, xóa phim</p>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500 text-red-100 px-4 py-3 mb-6 rounded">
          <p>{error}</p>
        </div>
      )}

      {/* Filters and Actions */}
      <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          {/* Search */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Tìm kiếm phim..."
              className="pl-10 pr-4 py-2 w-full bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Type filter */}
          <div className="flex-shrink-0">
            <select
              className="bg-gray-700 border border-gray-600 text-white rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">Tất cả loại phim</option>
              <option value="movie">Phim lẻ</option>
              <option value="series">Phim bộ</option>
            </select>
          </div>

          {/* Year filter */}
          <div className="flex-shrink-0">
            <select
              className="bg-gray-700 border border-gray-600 text-white rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">Tất cả năm</option>
              {years.map(year => (
                <option key={year} value={year.toString()}>{year}</option>
              ))}
            </select>
          </div>

          {/* Add movie button */}
          <div className="flex-shrink-0">
            <Link 
              href="/admin/movies/new"
              className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Thêm phim mới
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div className="bg-gray-700/50 rounded-md p-4">
            <div className="text-sm text-gray-400">Tổng số phim</div>
            <div className="text-2xl font-bold text-white">{movies.length}</div>
          </div>
          <div className="bg-gray-700/50 rounded-md p-4">
            <div className="text-sm text-gray-400">Phim lẻ</div>
            <div className="text-2xl font-bold text-white">
              {movies.filter(movie => movie.type === 'movie').length}
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-md p-4">
            <div className="text-sm text-gray-400">Phim bộ</div>
            <div className="text-2xl font-bold text-white">
              {movies.filter(movie => movie.type === 'series').length}
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-md p-4">
            <div className="text-sm text-gray-400">Phim mới (30 ngày)</div>
            <div className="text-2xl font-bold text-white">
              {/* This would use real dates in a real implementation */}
              {movies.filter(movie => movie.year >= 2022).length}
            </div>
          </div>
        </div>
      </div>

      {/* Movies Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
        {currentMovies.map((movie) => (
          <div key={movie._id} className="bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col">
            <div className="relative pb-[140%] overflow-hidden">
              <img 
                src={movie.thumb_url} 
                alt={movie.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              />
              <div className="absolute top-2 right-2">
                <span className={`px-2 py-1 text-xs font-semibold rounded-md ${
                  movie.type === 'movie' ? 'bg-blue-500' : 'bg-purple-500'
                }`}>
                  {movie.type === 'movie' ? 'Phim lẻ' : 'Phim bộ'}
                </span>
              </div>
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <h3 className="text-white font-bold truncate">{movie.name}</h3>
                <p className="text-gray-300 text-sm truncate">{movie.origin_name}</p>
              </div>
            </div>
            <div className="p-4 flex-grow">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-400">Năm: {movie.year}</span>
                <span className={`px-2 py-1 text-xs font-semibold rounded-md ${
                  movie.status === 'completed' ? 'bg-green-500/20 text-green-300' : 
                  movie.status === 'ongoing' ? 'bg-yellow-500/20 text-yellow-300' : 
                  'bg-blue-500/20 text-blue-300'
                }`}>
                  {movie.status === 'completed' ? 'Hoàn thành' : 
                   movie.status === 'ongoing' ? 'Đang chiếu' : 'Sắp chiếu'}
                </span>
              </div>
            </div>
            <div className="bg-gray-700/30 p-3 flex justify-between items-center">
              <Link 
                href={`/admin/movies/${movie._id}`}
                className="text-blue-400 hover:text-blue-300 flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Sửa
              </Link>
              <button
                onClick={() => handleDeleteMovie(movie._id)}
                className="text-red-400 hover:text-red-300 flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Xóa
              </button>
            </div>
          </div>
        ))}

        {currentMovies.length === 0 && (
          <div className="col-span-full bg-gray-800 rounded-lg p-8 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
            </svg>
            <p className="text-gray-400 text-lg">
              {filteredMovies.length === 0 ? 'Không có phim nào' : 'Không tìm thấy phim phù hợp'}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredMovies.length > itemsPerPage && (
        <div className="bg-gray-800 rounded-lg shadow-lg p-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-400">
              Hiển thị {indexOfFirstItem + 1} đến {Math.min(indexOfLastItem, filteredMovies.length)} trong số {filteredMovies.length} phim
            </div>
            <div className="flex space-x-1">
              <button
                onClick={() => paginate(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded-md bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Trước
              </button>
              
              {Array.from({ length: Math.min(5, totalPages) }).map((_, index) => {
                let pageNumber;
                
                if (totalPages <= 5) {
                  pageNumber = index + 1;
                } else if (currentPage <= 3) {
                  pageNumber = index + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNumber = totalPages - 4 + index;
                } else {
                  pageNumber = currentPage - 2 + index;
                }
                
                return (
                  <button
                    key={index}
                    onClick={() => paginate(pageNumber)}
                    className={`px-3 py-1 rounded-md ${
                      currentPage === pageNumber ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}
              
              <button
                onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded-md bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Tiếp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 