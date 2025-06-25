"use client";

import { useState, useEffect } from 'react';
import { MovieDetail, Episode, EpisodeData } from '@/types';
import { useMovieDetail } from './useMovieDetail';

interface WatchMovieResult {
  movie: MovieDetail | null;
  loading: boolean;
  error: string | null;
  currentServer: Episode | null;
  currentEpisode: EpisodeData | null;
  setServerIndex: (index: number) => void;
  setEpisodeIndex: (index: number) => void;
  serverIndex: number;
  episodeIndex: number;
}

export const useWatchMovie = (
  slug: string, 
  initialServerIndex: number = 0,
  initialEpisodeIndex: number = 0
): WatchMovieResult => {
  const { movie, loading, error } = useMovieDetail(slug);
  const [serverIndex, setServerIndex] = useState<number>(initialServerIndex);
  const [episodeIndex, setEpisodeIndex] = useState<number>(initialEpisodeIndex);
  const [currentServer, setCurrentServer] = useState<Episode | null>(null);
  const [currentEpisode, setCurrentEpisode] = useState<EpisodeData | null>(null);

  // Update current server and episode when movie or indices change
  useEffect(() => {
    if (movie && movie.episodes && movie.episodes.length > 0) {
      // Ensure server index is valid
      const validServerIndex = Math.max(0, Math.min(serverIndex, movie.episodes.length - 1));
      
      if (validServerIndex !== serverIndex) {
        setServerIndex(validServerIndex);
        return;
      }
      
      const server = movie.episodes[validServerIndex];
      setCurrentServer(server);
      
      if (server && server.server_data && server.server_data.length > 0) {
        // Ensure episode index is valid
        const validEpisodeIndex = Math.max(0, Math.min(episodeIndex, server.server_data.length - 1));
        
        if (validEpisodeIndex !== episodeIndex) {
          setEpisodeIndex(validEpisodeIndex);
          return;
        }
        
        setCurrentEpisode(server.server_data[validEpisodeIndex]);
      } else {
        setCurrentEpisode(null);
      }
    } else {
      setCurrentServer(null);
      setCurrentEpisode(null);
    }
  }, [movie, serverIndex, episodeIndex]);

  return {
    movie,
    loading,
    error,
    currentServer,
    currentEpisode,
    setServerIndex,
    setEpisodeIndex,
    serverIndex,
    episodeIndex
  };
}; 