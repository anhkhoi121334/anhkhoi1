"use client";

import React from 'react';
import Link from 'next/link';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
  maxDisplayed?: number;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  baseUrl,
  maxDisplayed = 5,
}) => {
  if (totalPages <= 1) return null;

  // Calculate range of pages to display
  let startPage = Math.max(1, currentPage - Math.floor(maxDisplayed / 2));
  const endPage = Math.min(totalPages, startPage + maxDisplayed - 1);

  // Adjust if we're near the end
  if (endPage - startPage + 1 < maxDisplayed) {
    startPage = Math.max(1, endPage - maxDisplayed + 1);
  }

  // Generate page numbers
  const pageNumbers = Array.from(
    { length: endPage - startPage + 1 },
    (_, i) => startPage + i
  );

  // Helper to generate page URL
  const getPageUrl = (page: number) => {
    if (page === 1 && baseUrl.indexOf('?') === -1) {
      return baseUrl;
    }
    
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}page=${page}`;
  };

  return (
    <div className="flex items-center justify-center space-x-1">
      {/* First page */}
      {startPage > 1 && (
        <Link
          href={getPageUrl(1)}
          className="px-3 py-2 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          1
        </Link>
      )}

      {/* Ellipsis if needed */}
      {startPage > 2 && (
        <span className="px-3 py-2 text-gray-500">...</span>
      )}

      {/* Page numbers */}
      {pageNumbers.map((page) => (
        <Link
          key={page}
          href={getPageUrl(page)}
          className={`px-3 py-2 rounded-md transition-colors ${
            page === currentPage
              ? 'bg-primary-500 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          {page}
        </Link>
      ))}

      {/* Ellipsis if needed */}
      {endPage < totalPages - 1 && (
        <span className="px-3 py-2 text-gray-500">...</span>
      )}

      {/* Last page */}
      {endPage < totalPages && (
        <Link
          href={getPageUrl(totalPages)}
          className="px-3 py-2 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          {totalPages}
        </Link>
      )}
    </div>
  );
};

export default Pagination; 