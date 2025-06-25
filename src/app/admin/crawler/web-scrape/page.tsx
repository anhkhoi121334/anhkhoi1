"use client";

import React, { useState } from 'react';
import Link from 'next/link';

// Danh sách các trang web hỗ trợ
const SUPPORTED_SITES = [
  { name: 'PhimMoiPlus', domain: 'phimmoiplus.net', example: 'https://phimmoiplus.net/phim/phim-demo' },
  { name: 'PhimMoi', domain: 'phimmoi.net', example: 'https://phimmoi.net/phim/phim-demo' },
  { name: 'DongPhim', domain: 'dongphim.net', example: 'https://dongphim.net/phim/phim-demo' },
  { name: 'HoatHinh3D', domain: 'hoathinh3d.gg', example: 'https://hoathinh3d.gg/phim/tien-nghich' },
  { name: 'HH3DSub', domain: 'hh3dsub.com', example: 'https://hh3dsub.com/phim/tien-nghich.html' },
];

export default function WebScrapeCrawlerPage() {
  const [url, setUrl] = useState('');
  const [htmlContent, setHtmlContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'url' | 'html'>('url');
  const [episodeOptions, setEpisodeOptions] = useState<{
    fetchAll: boolean;
    startEpisode: string;
    endEpisode: string;
  }>({
    fetchAll: true,
    startEpisode: '1',
    endEpisode: '1'
  });

  // Xử lý crawl từ URL
  const handleCrawl = async () => {
    if (mode === 'url' && !url) {
      setError('Vui lòng nhập URL phim');
      return;
    }

    if (mode === 'html' && !htmlContent) {
      setError('Vui lòng nhập nội dung HTML');
      return;
    }
    
    setIsLoading(true);
    setResult(null);
    setError('');
    
    try {
      console.log('Gửi yêu cầu crawl:', mode === 'url' ? url : 'HTML content');

      const endpoint = '/api/crawler/web-scrape';
      let body: any = {};

      if (mode === 'url') {
        body = { 
          url,
          episodeOptions: {
            fetchAll: episodeOptions.fetchAll,
            startEpisode: parseInt(episodeOptions.startEpisode) || 1,
            endEpisode: parseInt(episodeOptions.endEpisode) || 1
          }
        };
      } else {
        // Tạo slug từ tên phim nếu có
        const titleMatch = htmlContent.match(/<title>(.*?)<\/title>/i);
        const tempUrl = titleMatch 
          ? `https://example.com/${titleMatch[1].toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')}`
          : 'https://example.com/unknown-movie';
        
        body = { 
          html: htmlContent, 
          url: tempUrl,
          episodeOptions: {
            fetchAll: episodeOptions.fetchAll,
            startEpisode: parseInt(episodeOptions.startEpisode) || 1,
            endEpisode: parseInt(episodeOptions.endEpisode) || 1
          }
        };
      }
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error('Lỗi từ API:', data);
        throw new Error(data.error || 'Có lỗi xảy ra khi crawl dữ liệu');
      }
      
      if (!data.success) {
        console.error('Lỗi từ API (success: false):', data);
        throw new Error(data.error || 'Có lỗi xảy ra khi xử lý dữ liệu');
      }
      
      console.log('Kết quả crawl:', data);
      setResult(data);
    } catch (err: any) {
      console.error('Lỗi khi gọi API:', err);
      setError(err.message || 'Có lỗi xảy ra khi crawl dữ liệu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Crawl từ trang phim</h1>
          <p className="text-gray-400">Trích xuất thông tin phim từ các trang web phim phổ biến</p>
        </div>
        <Link
          href="/admin/crawler"
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition-colors"
        >
          Quay lại
        </Link>
      </div>

      {/* Khung nhập URL */}
      <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
        <h2 className="text-xl font-semibold text-white mb-4">Nhập URL phim cần crawl</h2>
        
        {/* Chọn chế độ crawl */}
        <div className="mb-4">
          <div className="flex space-x-4">
            <button
              onClick={() => setMode('url')}
              className={`px-4 py-2 rounded-md ${
                mode === 'url' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
              }`}
            >
              Crawl từ URL
            </button>
            <button
              onClick={() => setMode('html')}
              className={`px-4 py-2 rounded-md ${
                mode === 'html' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
              }`}
            >
              Dùng nội dung HTML
            </button>
          </div>
        </div>
        
        {mode === 'url' ? (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              URL phim
            </label>
            <div className="flex">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Nhập URL phim (vd: https://phimmoiplus.net/phim/ten-phim)"
                className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-l-md text-white"
                onKeyDown={(e) => e.key === 'Enter' && handleCrawl()}
              />
              <button
                onClick={handleCrawl}
                disabled={isLoading || !url}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-r-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Đang xử lý...' : 'Crawl ngay'}
              </button>
            </div>
          </div>
        ) : (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Nội dung HTML
            </label>
            <textarea
              value={htmlContent}
              onChange={(e) => setHtmlContent(e.target.value)}
              placeholder="Dán nội dung HTML của trang phim vào đây"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white min-h-[200px]"
            />
            <p className="mt-1 text-sm text-gray-400">
              Hướng dẫn: Mở trang phim trong trình duyệt, nhấn F12, chọn Elements, nhấp chuột phải vào thẻ {'<html>'}, chọn &quot;Copy outerHTML&quot;, và dán vào đây.
            </p>
            <button
              onClick={handleCrawl}
              disabled={isLoading || !htmlContent}
              className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Đang xử lý...' : 'Parse HTML'}
            </button>
          </div>
        )}

        {/* Tùy chọn tập phim */}
        <div className="mt-6 bg-gray-700/30 p-4 rounded-md">
          <h3 className="font-medium text-white mb-3">Tùy chọn tập phim:</h3>
          
          <div className="flex items-center mb-3">
            <input
              type="checkbox"
              id="fetchAll"
              checked={episodeOptions.fetchAll}
              onChange={(e) => setEpisodeOptions({
                ...episodeOptions,
                fetchAll: e.target.checked
              })}
              className="mr-2 h-4 w-4"
            />
            <label htmlFor="fetchAll" className="text-gray-300">
              Lấy tất cả các tập
            </label>
          </div>
          
          {!episodeOptions.fetchAll && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Tập bắt đầu
                </label>
                <input
                  type="number"
                  min="1"
                  value={episodeOptions.startEpisode}
                  onChange={(e) => setEpisodeOptions({
                    ...episodeOptions,
                    startEpisode: e.target.value
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Tập kết thúc
                </label>
                <input
                  type="number"
                  min={episodeOptions.startEpisode}
                  value={episodeOptions.endEpisode}
                  onChange={(e) => setEpisodeOptions({
                    ...episodeOptions,
                    endEpisode: e.target.value
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                />
              </div>
            </div>
          )}
          
          <p className="mt-3 text-sm text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {episodeOptions.fetchAll 
              ? 'Hệ thống sẽ tự động lấy tất cả các tập phim có sẵn.' 
              : `Hệ thống sẽ chỉ lấy từ tập ${episodeOptions.startEpisode} đến tập ${episodeOptions.endEpisode}.`
            }
          </p>
        </div>

        {/* Các trang web hỗ trợ */}
        <div className="bg-gray-700/30 p-4 rounded-md">
          <h3 className="font-medium text-white mb-2">Các trang web hỗ trợ:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {SUPPORTED_SITES.map((site) => (
              <div key={site.domain} className="bg-gray-700 p-3 rounded-md">
                <h4 className="font-medium text-white">{site.name}</h4>
                <p className="text-sm text-gray-300 mb-2">Domain: {site.domain}</p>
                <p className="text-xs text-gray-400 truncate">{site.example}</p>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Chức năng này sẽ tự động trích xuất thông tin phim từ trang web, tải hình ảnh và lưu vào cơ sở dữ liệu.
            </p>
          </div>
        </div>
      </div>

      {/* Hiển thị lỗi */}
      {error && (
        <div className="bg-red-500/20 border border-red-500 text-red-100 px-4 py-3 rounded mb-6">
          <p className="font-medium">Lỗi:</p>
          <p>{error}</p>
          <p className="mt-2 text-xs text-red-200">
            Vui lòng kiểm tra URL và đảm bảo trang web hỗ trợ. Nếu vẫn lỗi, hãy liên hệ admin.
            <br />
            Đường dẫn URL cần phải là URL phim cụ thể, ví dụ: https://hoathinh3d.gg/phim/tien-nghich
            {error.includes('403') && (
              <>
                <br /><br />
                <strong>Lỗi 403 Forbidden:</strong> Trang web đang chặn truy cập. Bạn có thể thử:
                <br />
                1. Sao chép nội dung HTML từ trang web và tạo một API riêng để parse
                <br />
                2. Sử dụng trang web khác không có cơ chế chặn
                <br />
                3. Liên hệ admin để được hỗ trợ
              </>
            )}
          </p>
        </div>
      )}

      {/* Hiển thị kết quả */}
      {result && (
        <div className="bg-gray-700 rounded-lg p-6 mt-6">
          <h2 className="text-xl font-bold text-white mb-4">Kết quả crawl</h2>
          <div className="mb-2 text-white">
            <b>Tên phim:</b> {result.movie?.name || 'N/A'}
          </div>
          <div className="mb-2 text-white">
            <b>Tên gốc:</b> {result.movie?.origin_name || 'N/A'}
          </div>
          <div className="mb-2 text-white">
            <b>Slug:</b> {result.movie?.slug || 'N/A'}
          </div>
          <div className="mb-2 text-white">
            <b>Loại phim:</b> {result.movie?.type || 'N/A'}
          </div>
          <div className="mb-2 text-white">
            <b>Thể loại:</b> {(result.movie?.category && result.movie.category.length > 0 && result.movie.category[0] !== 'N/A') ? result.movie.category.join(', ') : 'N/A'}
          </div>
          <div className="mb-2 text-white">
            <b>Quốc gia:</b> {(result.movie?.country && result.movie.country.length > 0 && result.movie.country[0] !== 'N/A') ? result.movie.country.join(', ') : 'N/A'}
          </div>
          <div className="mb-2 text-white">
            <b>Đạo diễn:</b> {result.movie?.director && result.movie.director !== 'N/A' ? result.movie.director : 'N/A'}
          </div>
          <div className="mb-2 text-white">
            <b>Diễn viên:</b> {(result.movie?.actor && result.movie.actor.length > 0 && result.movie.actor[0] !== 'N/A') ? result.movie.actor.join(', ') : 'N/A'}
          </div>
          <div className="mb-2 text-white">
            <b>Năm phát hành:</b> {result.movie?.year && result.movie.year !== 'N/A' ? result.movie.year : 'N/A'}
          </div>
          <div className="mb-2 text-white">
            <b>Thời lượng:</b> {result.movie?.duration && result.movie.duration !== 'N/A' ? result.movie.duration : 'N/A'}
          </div>
          <div className="mt-4">
            <Link 
              href={`/phim/${result.movie?.slug}`}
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
      )}

      {/* Hướng dẫn sử dụng */}
      <div className="bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Hướng dẫn sử dụng</h2>
        
        <div className="bg-gray-700/30 p-4 rounded-md">
          <div className="space-y-3">
            <div>
              <h3 className="font-medium text-white mb-1">1. Tìm URL phim cần crawl</h3>
              <p className="text-sm text-gray-300">
                Truy cập vào một trong các trang web được hỗ trợ, tìm phim bạn muốn và sao chép URL của trang chi tiết phim.
              </p>
            </div>
            
            <div>
              <h3 className="font-medium text-white mb-1">2. Dán URL vào ô nhập liệu</h3>
              <p className="text-sm text-gray-300">
                Dán URL vào ô nhập liệu và nhấn nút &quot;Crawl ngay&quot;. Hệ thống sẽ tự động trích xuất thông tin, tải hình ảnh và lưu vào cơ sở dữ liệu.
              </p>
            </div>
            
            <div>
              <h3 className="font-medium text-white mb-1">3. Kiểm tra kết quả</h3>
              <p className="text-sm text-gray-300">
                Sau khi crawl xong, bạn có thể kiểm tra thông tin phim và xem phim ngay trên website của mình.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 