import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  env: {
    NEXT_PUBLIC_OPHIM_API_URL: process.env.NEXT_PUBLIC_OPHIM_API_URL || 'https://ophim1.com/v1/api',
    NEXT_PUBLIC_CDN_IMAGE_URL: process.env.NEXT_PUBLIC_CDN_IMAGE_URL || 'https://img.ophim.live',
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || 'My Phim',
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },
  images: {
    domains: ['img.ophim.live', 'ophim1.com', 'ophim.cc', 'ophim17.cc', 'ophim9.cc'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
