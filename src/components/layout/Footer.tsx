"use client";

import React from 'react';
import Link from 'next/link';
import { APP_NAME } from '@/lib/config';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-gradient-to-b from-indigo-900 to-purple-950 text-primary-200">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Về {APP_NAME}</h3>
            <p className="text-sm">
              {APP_NAME} là website xem phim trực tuyến với kho phim đồ sộ, 
              đa dạng thể loại, cập nhật nhanh chóng và hoàn toàn miễn phí.
            </p>
          </div>
          
          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Liên kết nhanh</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link href="/phim-le" className="hover:text-white transition-colors">
                  Phim lẻ
                </Link>
              </li>
              <li>
                <Link href="/phim-bo" className="hover:text-white transition-colors">
                  Phim bộ
                </Link>
              </li>
              <li>
                <Link href="/phim-moi" className="hover:text-white transition-colors">
                  Phim mới
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Thể loại */}
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Thể loại phim</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/the-loai/hanh-dong" className="hover:text-white transition-colors">
                  Phim hành động
                </Link>
              </li>
              <li>
                <Link href="/the-loai/tinh-cam" className="hover:text-white transition-colors">
                  Phim tình cảm
                </Link>
              </li>
              <li>
                <Link href="/the-loai/hai-huoc" className="hover:text-white transition-colors">
                  Phim hài hước
                </Link>
              </li>
              <li>
                <Link href="/the-loai/co-trang" className="hover:text-white transition-colors">
                  Phim cổ trang
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Quốc gia */}
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Quốc gia</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/quoc-gia/viet-nam" className="hover:text-white transition-colors">
                  Phim Việt Nam
                </Link>
              </li>
              <li>
                <Link href="/quoc-gia/han-quoc" className="hover:text-white transition-colors">
                  Phim Hàn Quốc
                </Link>
              </li>
              <li>
                <Link href="/quoc-gia/trung-quoc" className="hover:text-white transition-colors">
                  Phim Trung Quốc
                </Link>
              </li>
              <li>
                <Link href="/quoc-gia/my" className="hover:text-white transition-colors">
                  Phim Mỹ
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        {/* Copyright */}
        <div className="border-t border-purple-800 mt-8 pt-6 text-center text-sm">
          <p>© {currentYear} {APP_NAME}. Tất cả nội dung thuộc về chủ sở hữu gốc.</p>
          <p className="mt-2">
            Website này chỉ lưu trữ các liên kết đến nội dung phim từ các nguồn khác trên internet.
            Chúng tôi không lưu trữ hoặc tải lên bất kỳ video, phim hay nội dung nào khác.
          </p>
        </div>
      </div>
    </footer>
  );
} 