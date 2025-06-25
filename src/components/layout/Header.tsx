"use client";

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { APP_NAME } from '@/lib/config';
import SearchBox from '@/components/ui/SearchBox';
import { signOut, useSession } from 'next-auth/react';

export default function Header() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
    if (searchOpen) setSearchOpen(false);
    if (userMenuOpen) setUserMenuOpen(false);
  };
  
  const toggleSearch = () => {
    setSearchOpen(!searchOpen);
    if (mobileMenuOpen) setMobileMenuOpen(false);
    if (userMenuOpen) setUserMenuOpen(false);
  };

  const toggleUserMenu = () => {
    setUserMenuOpen(!userMenuOpen);
    if (mobileMenuOpen) setMobileMenuOpen(false);
    if (searchOpen) setSearchOpen(false);
  };
  
  // Close search results or user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' });
  };

  // Check if user is admin
  const isAdmin = session?.user && (session.user.role === 'admin' || session.user.role === 'superadmin');

  return (
    <header className="bg-gradient-to-r from-purple-900 to-indigo-900 shadow-lg relative z-30">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo and Main Navigation */}
          <div className="flex items-center">
            {/* Logo */}
            <Link href="/" className="flex items-center mr-6">
              <span className="text-xl font-bold text-white">{APP_NAME}</span>
            </Link>

            {/* Navigation - Moved closer to logo */}
            <nav className="hidden md:flex space-x-4">
              <Link href="/" className="text-white hover:text-primary-200 transition-colors font-medium">
                Trang chủ
              </Link>
              <Link href="/phim-le" className="text-white hover:text-primary-200 transition-colors font-medium">
                Phim lẻ
              </Link>
              <Link href="/phim-bo" className="text-white hover:text-primary-200 transition-colors font-medium">
                Phim bộ
              </Link>
              <Link href="/the-loai" className="text-white hover:text-primary-200 transition-colors font-medium">
                Thể loại
              </Link>
              <Link href="/quoc-gia" className="text-white hover:text-primary-200 transition-colors font-medium">
                Quốc gia
              </Link>
            </nav>
          </div>

          {/* Search, User Menu and Mobile Menu */}
          <div className="flex items-center space-x-4">
            {/* Search Box (Desktop) */}
            <div className="hidden md:block relative" ref={searchContainerRef}>
              <div className="w-64">
                <SearchBox 
                  autoSearch={true}
                  redirectOnSearch={true}
                  placeholder="Tìm kiếm phim..."
                  showResults={true}
                />
              </div>
            </div>
            
            {/* User Menu (Desktop) */}
            <div className="hidden md:block relative">
              {status === 'authenticated' && session ? (
                <div className="relative" ref={userMenuRef}>
                  <button 
                    onClick={toggleUserMenu}
                    className="flex items-center space-x-2 text-white hover:text-primary-200 focus:outline-none transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-purple-700 flex items-center justify-center text-white">
                      {session.user?.name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <span className="hidden lg:inline">{session.user?.name?.split(' ')[0] || 'User'}</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </button>
                  
                  {userMenuOpen && (
                    <div className="absolute left-0 mt-2 w-48 bg-gray-800 rounded-md shadow-lg z-50 transform -translate-x-1">
                      <div className="py-1 border-b border-gray-700 px-4 pb-2">
                        <p className="text-white font-medium truncate">{session.user?.name || 'User'}</p>
                        <p className="text-gray-400 text-sm truncate">{session.user?.email || ''}</p>
                      </div>
                      <div className="py-1">
                        {isAdmin && (
                          <Link
                            href="/admin"
                            className="block px-4 py-2 text-sm text-white hover:bg-purple-700 cursor-pointer"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            Quản trị
                          </Link>
                        )}
                        <Link
                          href="/profile"
                          className="block px-4 py-2 text-sm text-white hover:bg-purple-700 cursor-pointer"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          Tài khoản
                        </Link>
                        <button
                          className="block w-full text-left px-4 py-2 text-sm text-white hover:bg-purple-700 cursor-pointer"
                          onClick={(e) => {
                            e.preventDefault();
                            setUserMenuOpen(false);
                            handleSignOut();
                          }}
                        >
                          Đăng xuất
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-x-2">
                  <Link href="/dang-nhap" className="text-white hover:text-primary-200 transition-colors font-medium">
                    Đăng nhập
                  </Link>
                  <span className="text-gray-400">|</span>
                  <Link href="/dang-ky" className="text-white hover:text-primary-200 transition-colors font-medium">
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
            
            {/* Search Button (Mobile) */}
            <button 
              className="md:hidden text-white hover:text-primary-200 transition-colors"
              onClick={toggleSearch}
              aria-label="Toggle search"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            {/* User Button (Mobile) */}
            {status === 'authenticated' && (
              <button 
                className="md:hidden text-white hover:text-primary-200 transition-colors"
                onClick={toggleUserMenu}
                aria-label="Toggle user menu"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </button>
            )}
            
            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-white hover:text-primary-200 transition-colors"
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        {searchOpen && (
          <div className="md:hidden py-4 border-t border-purple-800 mt-3" ref={searchContainerRef}>
            <SearchBox 
              autoSearch={true}
              redirectOnSearch={true}
              placeholder="Tìm kiếm phim..."
              showResults={true}
            />
          </div>
        )}

        {/* Mobile User Menu */}
        {userMenuOpen && status === 'authenticated' && session && (
          <div className="md:hidden py-4 border-t border-purple-800 mt-3" ref={userMenuRef}>
            <div className="flex flex-col space-y-2">
              <div className="py-2 border-b border-purple-800">
                <p className="text-white font-medium">{session.user?.name || 'User'}</p>
                <p className="text-gray-300 text-sm">{session.user?.email || ''}</p>
              </div>
              {isAdmin && (
                <Link 
                  href="/admin" 
                  className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium block"
                  onClick={() => setUserMenuOpen(false)}
                >
                  Quản trị
                </Link>
              )}
              <Link 
                href="/profile" 
                className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium block"
                onClick={() => setUserMenuOpen(false)}
              >
                Tài khoản
              </Link>
              <button 
                className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium block text-left w-full"
                onClick={(e) => {
                  e.preventDefault();
                  setUserMenuOpen(false);
                  handleSignOut();
                }}
              >
                Đăng xuất
              </button>
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-purple-800 mt-3">
            <nav className="flex flex-col space-y-4">
              <Link 
                href="/" 
                className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Trang chủ
              </Link>
              <Link 
                href="/phim-le" 
                className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Phim lẻ
              </Link>
              <Link 
                href="/phim-bo" 
                className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Phim bộ
              </Link>
              <Link 
                href="/the-loai" 
                className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Thể loại
              </Link>
              <Link 
                href="/quoc-gia" 
                className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Quốc gia
              </Link>
              <Link 
                href="/tim-kiem" 
                className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Tìm kiếm
              </Link>
              {status !== 'authenticated' && (
                <>
                  <div className="border-t border-purple-800 pt-2 mt-2">
                    <Link 
                      href="/dang-nhap" 
                      className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Đăng nhập
                    </Link>
                  </div>
                  <Link 
                    href="/dang-ky" 
                    className="text-white hover:text-primary-200 transition-colors px-2 py-1 font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Đăng ký
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
} 