import { useMemo } from 'react';

interface UsePaginationProps {
  totalItems: number;
  pageSize: number;
  currentPage: number;
  siblingCount?: number;
}

/**
 * Hook for generating pagination range
 */
export function usePagination({
  totalItems,
  pageSize,
  currentPage,
  siblingCount = 1
}: UsePaginationProps) {
  const paginationRange = useMemo(() => {
    // Calculate total pages
    const totalPages = Math.ceil(totalItems / pageSize);

    // Pages count is determined as siblingCount + firstPage + lastPage + currentPage + 2*DOTS
    const totalPageNumbers = siblingCount * 2 + 5;

    /*
     * If the number of pages is less than the page numbers we want to show,
     * we return the range [1..totalPages]
     */
    if (totalPageNumbers >= totalPages) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
    const rightSiblingIndex = Math.min(
      currentPage + siblingCount,
      totalPages
    );

    /*
     * We do not want to show dots if there is only one position
     * left after/before the left/right page count
     */
    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < totalPages - 2;

    const firstPageIndex = 1;
    const lastPageIndex = totalPages;

    if (!shouldShowLeftDots && shouldShowRightDots) {
      // No left dots to show, but rights dots to be shown
      const leftItemCount = 3 + 2 * siblingCount;
      const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);

      return [...leftRange, 'DOTS', totalPages];
    }

    if (shouldShowLeftDots && !shouldShowRightDots) {
      // No right dots to show, but left dots to be shown
      const rightItemCount = 3 + 2 * siblingCount;
      const rightRange = Array.from(
        { length: rightItemCount },
        (_, i) => totalPages - rightItemCount + i + 1
      );
      return [firstPageIndex, 'DOTS', ...rightRange];
    }

    if (shouldShowLeftDots && shouldShowRightDots) {
      // Both left and right dots to be shown
      const middleRange = Array.from(
        { length: rightSiblingIndex - leftSiblingIndex + 1 },
        (_, i) => leftSiblingIndex + i
      );
      return [firstPageIndex, 'DOTS', ...middleRange, 'DOTS', lastPageIndex];
    }

    return [];
  }, [totalItems, pageSize, siblingCount, currentPage]);

  return {
    paginationRange,
    totalPages: Math.ceil(totalItems / pageSize),
    currentPage,
    hasPreviousPage: currentPage > 1,
    hasNextPage: currentPage < Math.ceil(totalItems / pageSize)
  };
} 