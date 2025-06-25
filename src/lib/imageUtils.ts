/**
 * Utility functions for handling movie image URLs
 */

import { CDN_IMAGE_URL } from '@/lib/config';

/**
 * Constructs a full image URL from a relative path
 * 
 * @param path - The relative image path from the API
 * @returns Full image URL
 */
export const getImageUrl = (path: string): string => {
  if (!path) return '/placeholder-image.jpg'; // Return placeholder if no path
  
  // Check if path is already a full URL
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.substring(1) : path;
  
  // If path contains "movies/", it's likely a movie thumbnail
  if (cleanPath.includes('movies/')) {
    return `${CDN_IMAGE_URL}/${cleanPath}`;
  }
  
  // Otherwise, assume it's a direct filename in the movies directory
  return `${CDN_IMAGE_URL}/uploads/movies/${cleanPath}`;
};

/**
 * Get movie poster image URL
 * 
 * @param thumbUrl - The thumb_url value from the API
 * @returns Full image URL for the movie poster
 */
export const getMoviePosterUrl = (thumbUrl: string): string => {
  if (!thumbUrl) return '/placeholder-poster.jpg'; // Return placeholder if no URL
  
  if (thumbUrl.startsWith('http://') || thumbUrl.startsWith('https://')) {
    return thumbUrl;
  }
  
  // If path already contains "uploads/movies", don't add it again
  if (thumbUrl.includes('uploads/movies/')) {
    return `${CDN_IMAGE_URL}/${thumbUrl}`;
  }
  
  return `${CDN_IMAGE_URL}/uploads/movies/${thumbUrl}`;
};

/**
 * Format a movie's thumbnail URL for display
 * 
 * @param movie - The movie object with thumb_url property
 * @returns Full image URL for the movie thumbnail
 */
export const getMovieThumbUrl = (thumbUrl: string): string => {
  return getMoviePosterUrl(thumbUrl);
}; 