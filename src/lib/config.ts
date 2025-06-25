/**
 * Application configuration
 * 
 * This file centralizes all configuration values and provides
 * fallback values for when environment variables are not set.
 */

// API URLs
export const OPHIM_API_URL = process.env.NEXT_PUBLIC_OPHIM_API_URL || 'https://ophim1.com/v1/api';
export const CDN_IMAGE_URL = process.env.NEXT_PUBLIC_CDN_IMAGE_URL || 'https://img.ophim.live';

// App info
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'My Phim';
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

// Database settings
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/my-phim';

// Auth settings
export const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET;
export const NEXTAUTH_URL = process.env.NEXTAUTH_URL || 'http://localhost:3000';
export const JWT_SECRET = process.env.JWT_SECRET;

console.log('Config loaded:', {
  OPHIM_API_URL,
  CDN_IMAGE_URL,
  APP_NAME,
  APP_URL,
  // Don't log sensitive info in production
  MONGODB_URI: MONGODB_URI?.substring(0, 10) + '...',
});

// Other constants
export const DEFAULT_PAGE_SIZE = 24;
export const DEFAULT_PAGINATION_RANGE = 3; 