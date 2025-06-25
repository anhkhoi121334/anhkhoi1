import { useMemo } from 'react';

interface UseYearsProps {
  startYear?: number;
  endYear?: number;
}

interface UseYearsResult {
  years: number[];
  currentYear: number;
}

/**
 * Hook for generating a list of years for movie filtering
 */
export function useYears({ 
  startYear = 1990, 
  endYear 
}: UseYearsProps = {}): UseYearsResult {
  const currentYear = new Date().getFullYear();
  const finalEndYear = endYear || currentYear;
  
  // Generate years array in descending order (newest first)
  const years = useMemo(() => {
    const result: number[] = [];
    for (let year = finalEndYear; year >= startYear; year--) {
      result.push(year);
    }
    return result;
  }, [startYear, finalEndYear]);

  return {
    years,
    currentYear
  };
} 