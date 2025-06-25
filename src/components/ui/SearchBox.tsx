"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setKeyword, searchMovies } from '@/redux/slices/searchSlice';
import SearchResults from './SearchResults';

interface SearchBoxProps {
  className?: string;
  placeholder?: string;
  autoSearch?: boolean;
  redirectOnSearch?: boolean;
  showResults?: boolean;
}

const SearchBox: React.FC<SearchBoxProps> = ({
  className = '',
  placeholder = 'Tìm kiếm phim...',
  autoSearch = true,
  redirectOnSearch = false,
  showResults = true,
}) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  
  const { keyword, loading } = useAppSelector(state => state.search);
  const [inputValue, setInputValue] = useState(keyword);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    
    if (value.trim().length > 1) {
      dispatch(setKeyword(value));
      dispatch(searchMovies({ keyword: value }));
    }
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (inputValue.trim()) {
      dispatch(setKeyword(inputValue));
      
      if (!autoSearch) {
        dispatch(searchMovies({ keyword: inputValue }));
      }
      
      if (redirectOnSearch) {
        router.push(`/tim-kiem?q=${encodeURIComponent(inputValue.trim())}`);
      }
    }
  };

  // Update local state when Redux keyword changes
  useEffect(() => {
    setInputValue(keyword);
  }, [keyword]);

  return (
    <div className="relative">
      <form onSubmit={handleSubmit} className={`relative ${className}`}>
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          className="w-full px-4 py-2 pl-10 pr-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
        />
        
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 px-3 py-1 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="h-5 w-5 border-t-2 border-b-2 border-white rounded-full animate-spin"></div>
          ) : (
            'Tìm'
          )}
        </button>
      </form>

      {/* Search Results Dropdown - Always show when typing and there's input */}
      {showResults && inputValue.trim().length > 1 && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50">
          <SearchResults maxResults={5} />
        </div>
      )}
    </div>
  );
};

export default SearchBox; 