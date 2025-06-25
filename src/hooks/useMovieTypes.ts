import { useMemo } from 'react';
import { OphimListType } from '@/services/api/ophim';

interface MovieType {
  id: string;
  name: string;
  slug: OphimListType;
}

interface UseMovieTypesResult {
  movieTypes: MovieType[];
}

/**
 * Hook for managing movie types
 */
export function useMovieTypes(): UseMovieTypesResult {
  const movieTypes = useMemo<MovieType[]>(() => [
    {
      id: 'phim-bo',
      name: 'Phim Bộ',
      slug: OphimListType.PHIM_BO
    },
    {
      id: 'phim-le',
      name: 'Phim Lẻ',
      slug: OphimListType.PHIM_LE
    },
    {
      id: 'hoat-hinh',
      name: 'Hoạt Hình',
      slug: OphimListType.HOAT_HINH
    },
    {
      id: 'tv-shows',
      name: 'TV Shows',
      slug: OphimListType.TV_SHOWS
    },
    {
      id: 'phim-vietsub',
      name: 'Phim Vietsub',
      slug: OphimListType.PHIM_VIETSUB
    },
    {
      id: 'phim-thuyet-minh',
      name: 'Phim Thuyết Minh',
      slug: OphimListType.PHIM_THUYET_MINH
    },
    {
      id: 'phim-long-tieng',
      name: 'Phim Lồng Tiếng',
      slug: OphimListType.PHIM_LONG_TIENG
    },
    {
      id: 'phim-bo-dang-chieu',
      name: 'Phim Bộ Đang Chiếu',
      slug: OphimListType.PHIM_BO_DANG_CHIEU
    },
    {
      id: 'phim-bo-hoan-thanh',
      name: 'Phim Bộ Hoàn Thành',
      slug: OphimListType.PHIM_BO_HOAN_THANH
    },
    {
      id: 'phim-sap-chieu',
      name: 'Phim Sắp Chiếu',
      slug: OphimListType.PHIM_SAP_CHIEU
    },
    {
      id: 'subteam',
      name: 'Subteam',
      slug: OphimListType.SUBTEAM
    }
  ], []);

  return {
    movieTypes
  };
} 