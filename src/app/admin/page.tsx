"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

// Icons
const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const MoviesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
  </svg>
);

const ViewsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const CommentsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
  </svg>
);

const TrendingUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
  </svg>
);

const TrendingDownIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" />
  </svg>
);

export default function AdminDashboard() {
  // Mock data for statistics
  const [stats, setStats] = useState({
    users: { total: 0, trend: 5.2, isUp: true },
    movies: { total: 0, trend: 12.8, isUp: true },
    views: { total: 0, trend: 3.1, isUp: false },
    comments: { total: 0, trend: 8.5, isUp: true }
  });
  
  // Mock data for recent activities
  const [recentActivities, _setRecentActivities] = useState([
    { id: 1, type: 'user', action: 'đăng ký', name: 'Nguyễn Văn A', time: '2 giờ trước' },
    { id: 2, type: 'movie', action: 'xem', name: 'Avengers: Endgame', time: '3 giờ trước' },
    { id: 3, type: 'user', action: 'đăng nhập', name: 'Trần Thị B', time: '5 giờ trước' },
    { id: 4, type: 'movie', action: 'xem', name: 'Spider-Man: No Way Home', time: '6 giờ trước' },
    { id: 5, type: 'user', action: 'bình luận', name: 'Lê Văn C', time: '8 giờ trước' },
  ]);

  // Mock data for popular movies
  const [popularMovies, _setPopularMovies] = useState([
    { id: 1, title: 'Spider-Man: No Way Home', views: 1245, trend: '+12%' },
    { id: 2, title: 'Avengers: Endgame', views: 1120, trend: '+8%' },
    { id: 3, title: 'Shang-Chi', views: 980, trend: '+5%' },
    { id: 4, title: 'Black Widow', views: 870, trend: '-2%' },
    { id: 5, title: 'Eternals', views: 760, trend: '+3%' },
  ]);

  // Simulate loading data
  useEffect(() => {
    // Simulate API call with random data
    setTimeout(() => {
      setStats({
        users: { total: 1254, trend: 5.2, isUp: true },
        movies: { total: 8765, trend: 12.8, isUp: true },
        views: { total: 45678, trend: 3.1, isUp: false },
        comments: { total: 3421, trend: 8.5, isUp: true }
      });
    }, 1000);
  }, []);

  return (
    <div className="container mx-auto px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Tổng quan</h1>
        <p className="text-gray-400">Chào mừng trở lại! Đây là tổng quan về hệ thống của bạn.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Users Stats */}
        <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-lg">
              <UsersIcon />
            </div>
            <div className={`flex items-center ${stats.users.isUp ? 'text-green-300' : 'text-red-300'}`}>
              {stats.users.isUp ? <TrendingUpIcon /> : <TrendingDownIcon />}
              <span className="ml-1">{stats.users.trend}%</span>
            </div>
          </div>
          <h3 className="text-3xl font-bold text-white mb-1">{stats.users.total.toLocaleString()}</h3>
          <p className="text-white/70">Người dùng</p>
        </div>

        {/* Movies Stats */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-lg">
              <MoviesIcon />
            </div>
            <div className={`flex items-center ${stats.movies.isUp ? 'text-green-300' : 'text-red-300'}`}>
              {stats.movies.isUp ? <TrendingUpIcon /> : <TrendingDownIcon />}
              <span className="ml-1">{stats.movies.trend}%</span>
            </div>
          </div>
          <h3 className="text-3xl font-bold text-white mb-1">{stats.movies.total.toLocaleString()}</h3>
          <p className="text-white/70">Phim</p>
        </div>

        {/* Views Stats */}
        <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-lg">
              <ViewsIcon />
            </div>
            <div className={`flex items-center ${stats.views.isUp ? 'text-green-300' : 'text-red-300'}`}>
              {stats.views.isUp ? <TrendingUpIcon /> : <TrendingDownIcon />}
              <span className="ml-1">{stats.views.trend}%</span>
            </div>
          </div>
          <h3 className="text-3xl font-bold text-white mb-1">{stats.views.total.toLocaleString()}</h3>
          <p className="text-white/70">Lượt xem</p>
        </div>

        {/* Comments Stats */}
        <div className="bg-gradient-to-br from-orange-600 to-orange-800 rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/20 rounded-lg">
              <CommentsIcon />
            </div>
            <div className={`flex items-center ${stats.comments.isUp ? 'text-green-300' : 'text-red-300'}`}>
              {stats.comments.isUp ? <TrendingUpIcon /> : <TrendingDownIcon />}
              <span className="ml-1">{stats.comments.trend}%</span>
            </div>
          </div>
          <h3 className="text-3xl font-bold text-white mb-1">{stats.comments.total.toLocaleString()}</h3>
          <p className="text-white/70">Bình luận</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden mb-6">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Thao tác nhanh</h2>
              <div className="space-y-3">
                <Link 
                  href="/admin/users" 
                  className="flex items-center justify-between w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
                >
                  <span className="text-white">Quản lý người dùng</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
                <Link 
                  href="/admin/movies" 
                  className="flex items-center justify-between w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
                >
                  <span className="text-white">Quản lý phim</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
                <Link 
                  href="/admin/statistics" 
                  className="flex items-center justify-between w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
                >
                  <span className="text-white">Xem thống kê</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
                <Link 
                  href="/admin/settings" 
                  className="flex items-center justify-between w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
                >
                  <span className="text-white">Cài đặt hệ thống</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-1">
          <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Hoạt động gần đây</h2>
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start">
                    <div className={`w-2 h-2 mt-2 rounded-full ${
                      activity.type === 'user' ? 'bg-purple-500' : 'bg-blue-500'
                    } mr-3`}></div>
                    <div>
                      <p className="text-gray-300">
                        <span className="font-medium text-white">{activity.name}</span> {activity.action} {activity.type === 'movie' ? 'phim' : ''}
                      </p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Popular Movies */}
        <div className="lg:col-span-1">
          <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Phim phổ biến</h2>
              <div className="space-y-4">
                {popularMovies.map((movie) => (
                  <div key={movie.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-2 h-10 bg-blue-500 rounded-r mr-3"></div>
                      <div>
                        <p className="font-medium text-white">{movie.title}</p>
                        <p className="text-xs text-gray-500">{movie.views.toLocaleString()} lượt xem</p>
                      </div>
                    </div>
                    <span className={movie.trend.startsWith('+') ? 'text-green-400' : 'text-red-400'}>
                      {movie.trend}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 