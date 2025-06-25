"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const SOURCES = [
  { value: "ophim", label: "Ophim" },
  // { value: "phimmoi", label: "Phimmoi" }, // nếu có thêm nguồn
];

export default function AdminCrawlerPage() {
  const [sourceUrl, setSourceUrl] = useState("");
  const [fromEp, setFromEp] = useState(1);
  const [toEp, setToEp] = useState(1);
  const [isAll, setIsAll] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [source, setSource] = useState("ophim");
  const [crawlMode, setCrawlMode] = useState<'list' | 'single' | 'search'>('search');
  const [singleMovieUrl, setSingleMovieUrl] = useState("");
  const [singleMovieResult, setSingleMovieResult] = useState<any>(null);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isCrawling, setIsCrawling] = useState<{[key: string]: boolean}>({});
  const [crawlResults, setCrawlResults] = useState<{[key: string]: any}>({}); 

  const handleBatchCrawl = async () => {
    setIsLoading(true);
    setError('');
    setResults(null);

    try {
      const params = new URLSearchParams({
        url: sourceUrl,
        from: fromEp.toString(),
        to: toEp.toString(),
        all: isAll ? "true" : "false",
      });
      const res = await fetch(`/api/crawler?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Có lỗi xảy ra khi crawl dữ liệu');
      setResults(data);
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi crawl dữ liệu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSingleCrawl = async () => {
    if (!singleMovieUrl) {
      setError('Vui lòng nhập URL phim cần crawl');
      return;
    }
    
    setIsLoading(true);
    setError('');
    setSingleMovieResult(null);

    try {
      const params = new URLSearchParams({
        url: singleMovieUrl,
        single: "true",
      });
      const res = await fetch(`/api/crawler?${params.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Có lỗi xảy ra khi crawl phim');
      setSingleMovieResult(data);
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi crawl phim');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchKeyword) {
      setError('Vui lòng nhập từ khóa tìm kiếm');
      return;
    }

    setIsSearching(true);
    setError('');
    setSearchResults([]);

    try {
      const params = new URLSearchParams({
        keyword: searchKeyword,
        source
      });
      const res = await fetch(`/api/crawler/search?${params.toString()}`);
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Có lỗi xảy ra khi tìm kiếm phim');
      }
      
      setSearchResults(data.results || []);
      
      if (data.results.length === 0) {
        setError('Không tìm thấy phim phù hợp');
      }
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi tìm kiếm phim');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchResultCrawl = async (movie: any) => {
    const slug = movie.slug;
    if (isCrawling[slug]) return;

    setIsCrawling(prev => ({ ...prev, [slug]: true }));

    try {
      // Tạo URL phim từ slug
      const movieUrl = `https://ophim1.com/phim/${slug}`;
      
      const params = new URLSearchParams({
        url: movieUrl,
        single: "true",
      });
      
      const res = await fetch(`/api/crawler?${params.toString()}`);
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || `Lỗi khi crawl phim ${movie.name}`);
      }
      
      setCrawlResults(prev => ({ 
        ...prev, 
        [slug]: data 
      }));
    } catch (err: any) {
      setError(`Lỗi khi crawl "${movie.name}": ${err.message}`);
    } finally {
      setIsCrawling(prev => ({ ...prev, [slug]: false }));
    }
  };

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
        <h1 className="text-2xl font-bold text-white">Quản lý Crawler</h1>
        <p className="text-gray-400">Cập nhật dữ liệu phim tự động từ các nguồn bên ngoài</p>
      </div>

        <Link 
          href="/admin/crawler/web-scrape" 
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
          Crawl từ Web
        </Link>
      </div>

      {/* Chọn chế độ crawl */}
      <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
        <h2 className="text-xl font-semibold text-white mb-4">Chọn chế độ Crawler</h2>
        
        <div className="flex flex-wrap space-x-2 space-y-2 sm:space-y-0 mb-6">
          <button
            onClick={() => setCrawlMode('search')}
            className={`px-4 py-2 rounded-md transition-colors ${
              crawlMode === 'search' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Tìm kiếm và crawl
          </button>
          <button
            onClick={() => setCrawlMode('single')}
            className={`px-4 py-2 rounded-md transition-colors ${
              crawlMode === 'single' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Crawl phim đơn lẻ
          </button>
          <button
            onClick={() => setCrawlMode('list')}
            className={`px-4 py-2 rounded-md transition-colors ${
              crawlMode === 'list' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Crawl theo danh sách
          </button>
        </div>

        {/* Tìm kiếm và crawl */}
        {crawlMode === 'search' && (
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <h3 className="text-lg font-medium text-white mb-4">Tìm kiếm và crawl phim</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Từ khóa tìm kiếm
              </label>
              <div className="flex">
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="Nhập tên phim cần tìm"
                  className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-l-md text-white"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button
                  onClick={handleSearch}
                  disabled={isSearching || !searchKeyword}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-r-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSearching ? 'Đang tìm...' : 'Tìm kiếm'}
                </button>
              </div>
            </div>

            {/* Hiển thị kết quả tìm kiếm */}
            {searchResults.length > 0 && (
              <div className="mt-6">
                <h4 className="text-md font-medium text-white mb-2">Kết quả tìm kiếm:</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {searchResults.map(movie => (
                    <div key={movie.slug} className="border border-gray-700 rounded-md overflow-hidden bg-gray-850">
                      <div className="relative">
                        {movie.thumb_url && (
                          <img 
                            src={movie.thumb_url} 
                            alt={movie.name} 
                            className="w-full h-48 object-cover"
                            onError={(e) => {
                              // Fallback nếu ảnh lỗi
                              (e.target as HTMLImageElement).src = '/placeholder-image.jpg';
                            }}
                          />
                        )}
                      </div>
                      
                      <div className="p-4">
                        <h5 className="font-medium text-white mb-1 line-clamp-1">{movie.name}</h5>
                        <p className="text-sm text-gray-400 mb-2">
                          {movie.origin_name} ({movie.year})
                        </p>

                        <div className="flex justify-between items-center">
                          {crawlResults[movie.slug] ? (
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              crawlResults[movie.slug].result === 'created' 
                                ? 'bg-green-100 text-green-800' 
                                : crawlResults[movie.slug].result === 'updated'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-gray-100 text-gray-800'
                            }`}>
                              {crawlResults[movie.slug].result === 'created' ? 'Đã tạo mới' : 
                                crawlResults[movie.slug].result === 'updated' ? 'Đã cập nhật' : 'Không thay đổi'}
                            </span>
                          ) : (
                            <button
                              onClick={() => handleSearchResultCrawl(movie)}
                              disabled={isCrawling[movie.slug]}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isCrawling[movie.slug] ? 'Đang xử lý...' : 'Crawl ngay'}
                            </button>
                          )}
                          
                          {crawlResults[movie.slug] && (
                            <Link 
                              href={`/phim/${movie.slug}`}
                              className="text-blue-400 hover:underline text-sm"
                              target="_blank"
                            >
                              Xem phim
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isSearching && (
              <div className="flex items-center justify-center p-6">
                <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            )}
          </div>
        )}

        {/* Crawl phim đơn lẻ */}
        {crawlMode === 'single' && (
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <h3 className="text-lg font-medium text-white mb-4">Crawl phim đơn lẻ</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-1">
                URL phim cần crawl
              </label>
              <div className="flex">
                <input
                  type="text"
                  value={singleMovieUrl}
                  onChange={(e) => setSingleMovieUrl(e.target.value)}
                  placeholder="Nhập URL phim (vd: https://ophim1.com/phim/ten-phim)"
                  className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-l-md text-white"
                />
                <button
                  onClick={handleSingleCrawl}
                  disabled={isLoading || !singleMovieUrl}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-r-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Đang xử lý...' : 'Crawl ngay'}
                </button>
              </div>
              <p className="mt-1 text-sm text-gray-400">
                Ví dụ: https://ophim1.com/phim/ten-phim
              </p>
            </div>

            {/* Hiển thị kết quả crawl phim đơn */}
            {singleMovieResult && (
              <div className="mt-6 border border-gray-700 rounded-md p-4">
                <h4 className="text-md font-medium text-white mb-2">Kết quả crawl:</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="mb-4">
                      <span className="text-gray-400 block">Tên phim:</span>
                      <span className="text-white font-medium">{singleMovieResult.movie?.name}</span>
                    </div>
                    
                    <div className="mb-4">
                      <span className="text-gray-400 block">Tên gốc:</span>
                      <span className="text-white">{singleMovieResult.movie?.origin_name}</span>
                    </div>
                    
                    <div className="mb-4">
                      <span className="text-gray-400 block">Slug:</span>
                      <span className="text-blue-400">{singleMovieResult.movie?.slug}</span>
                    </div>
                    
                    <div className="mb-4">
                      <span className="text-gray-400 block">Năm phát hành:</span>
                      <span className="text-white">{singleMovieResult.movie?.year}</span>
                    </div>
                    
                    <div className="mb-4">
                      <span className="text-gray-400 block">Trạng thái:</span>
                      <span className="text-white">{singleMovieResult.movie?.status}</span>
                    </div>
                    
                    <div className="mb-4">
                      <span className="text-gray-400 block">Số tập:</span>
                      <span className="text-white">
                        {singleMovieResult.movie?.episodes?.[0]?.server_data?.length || 0} tập
                      </span>
                    </div>
                  </div>
                  
                  <div>
                    {singleMovieResult.movie?.poster && (
                      <div className="mb-4">
                        <span className="text-gray-400 block mb-1">Poster:</span>
                        <img 
                          src={singleMovieResult.movie.poster} 
                          alt={singleMovieResult.movie.name}
                          className="h-40 object-cover rounded-md"
                        />
                      </div>
                    )}
                    
                    <div className="mb-4">
                      <span className="text-gray-400 block">Kết quả:</span>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        singleMovieResult.result === 'created' 
                          ? 'bg-green-100 text-green-800' 
                          : singleMovieResult.result === 'updated'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                      }`}>
                        {singleMovieResult.result === 'created' ? 'Đã tạo mới' : 
                         singleMovieResult.result === 'updated' ? 'Đã cập nhật' : 'Không thay đổi'}
                      </span>
                    </div>
                    
                    <div className="mt-4">
                      <Link 
                        href={`/phim/${singleMovieResult.movie?.slug}`}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors inline-flex items-center"
                        target="_blank"
                      >
                        Xem phim
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Crawl theo danh sách */}
        {crawlMode === 'list' && (
          <>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Cấu hình cơ bản */}
          <div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-1">Nguồn dữ liệu</label>
              <select
                value={source}
                onChange={e => setSource(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              >
                {SOURCES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-1">URL nguồn</label>
                  <input
                    type="text"
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder="Nhập URL danh sách phim"
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                  />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-1">Trang bắt đầu</label>
              <input
                type="number"
                min="1"
                value={page}
                onChange={(e) => setPage(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-1">Số lượng phim mỗi lần</label>
              <input
                type="number"
                min="1"
                max="50"
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value) || 10)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              />
            </div>

                <div className="mb-4 flex items-center">
                  <input
                    type="checkbox"
                    id="isAll"
                    checked={isAll}
                    onChange={(e) => setIsAll(e.target.checked)}
                    className="h-4 w-4 text-blue-600 bg-gray-700 border-gray-500 rounded"
                  />
                  <label htmlFor="isAll" className="ml-2 text-sm text-gray-300">
                    Lấy tất cả tập (nếu không chọn, chỉ lấy từ tập {fromEp} đến {toEp})
                  </label>
                </div>

                {!isAll && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">Từ tập</label>
                      <input
                        type="number"
                        min="1"
                        value={fromEp}
                        onChange={(e) => setFromEp(parseInt(e.target.value) || 1)}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">Đến tập</label>
                      <input
                        type="number"
                        min={fromEp}
                        value={toEp}
                        onChange={(e) => setToEp(parseInt(e.target.value) || fromEp)}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                      />
                    </div>
                  </div>
                )}
          </div>

          {/* Thông tin nguồn */}
          <div className="bg-gray-700/30 p-4 rounded-md">
            <h3 className="font-medium text-white mb-2">Nguồn dữ liệu</h3>
            <p className="text-gray-300 text-sm mb-2">API: <span className="text-blue-400">https://ophim1.com</span></p>
            <p className="text-gray-400 text-sm">Dữ liệu sẽ được cập nhật tự động từ nguồn này. Hệ thống sẽ kiểm tra và chỉ cập nhật những phim mới hoặc có thay đổi.</p>
          </div>
        </div>

        <div className="mt-6">
          <button
                onClick={handleBatchCrawl}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Đang xử lý...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Bắt đầu Crawl
              </>
            )}
          </button>
        </div>
          </>
        )}
      </div>

      {/* Kết quả */}
      {error && (
        <div className="bg-red-500/20 border border-red-500 text-red-100 px-4 py-3 mb-6 rounded">
          <p>{error}</p>
        </div>
      )}

      {/* Kết quả crawl danh sách */}
      {crawlMode === 'list' && results && (
        <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">Kết quả Crawl</h2>
          
          <div className="bg-gray-700/30 p-4 rounded-md mb-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-300">
                  <span className="font-medium text-white">Tổng số phim đã xử lý:</span> {results.results.length}
                </p>
                <p className="text-gray-300">
                  <span className="font-medium text-white">Trang hiện tại:</span> {results.pagination?.currentPage || page}
                </p>
              </div>
              <div>
                <p className="text-gray-300">
                  <span className="font-medium text-white">Tổng số trang:</span> {results.pagination?.totalPages || "N/A"}
                </p>
                <p className="text-gray-300">
                  <span className="font-medium text-white">Tổng số phim:</span> {results.pagination?.totalItems || "N/A"}
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-700">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Phim
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Slug
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-gray-800 divide-y divide-gray-700">
                {results.results.map((result: any, index: number) => (
                  <tr key={index} className="hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white">{result.name || result.slug}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-300">{result.slug}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        result.status === 'created' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {result.status === 'created' ? 'Đã tạo mới' : 'Đã cập nhật'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link 
                        href={`/phim/${result.slug}`}
                        className="text-blue-400 hover:text-blue-300"
                        target="_blank"
                      >
                        Xem phim
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Nút crawl trang tiếp theo */}
          {results.pagination && results.pagination.currentPage < results.pagination.totalPages && (
            <div className="mt-6">
              <button
                onClick={() => {
                  setPage(results.pagination.currentPage + 1);
                  setTimeout(() => handleBatchCrawl(), 100);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
              >
                Crawl trang tiếp theo
              </button>
            </div>
          )}
        </div>
      )}

      {/* Lịch sử Crawl */}
      <div className="bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Lập lịch tự động</h2>
        
        <div className="bg-gray-700/30 p-4 rounded-md">
          <p className="text-gray-300 mb-4">
            Để thiết lập crawl tự động, bạn có thể sử dụng cron job hoặc các dịch vụ lập lịch khác để gọi API sau:
          </p>
          <div className="bg-gray-800 p-3 rounded-md mb-3">
            <code className="text-green-400">GET /api/crawler?url=https://ophim1.com&page=1&limit=20</code>
          </div>
          <div className="bg-gray-800 p-3 rounded-md">
            <code className="text-green-400">GET /api/crawler?url=https://ophim1.com/phim/ten-phim&single=true</code>
          </div>
          
          <div className="mt-4">
            <h3 className="font-medium text-white mb-2">Gợi ý lịch trình:</h3>
            <ul className="list-disc list-inside text-gray-300 space-y-1">
              <li>Mỗi 6 giờ cho phim mới cập nhật (trang 1-3)</li>
              <li>Mỗi ngày cho việc cập nhật thông tin phim hiện có</li>
              <li>Mỗi tuần cho việc crawl toàn bộ dữ liệu</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
} 