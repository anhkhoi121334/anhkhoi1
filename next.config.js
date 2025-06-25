/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  env: {
    NEXT_PUBLIC_OPHIM_API_URL: 'https://ophim1.com/v1/api',
    NEXT_PUBLIC_CDN_IMAGE_URL: 'https://img.ophim.live',
    NEXT_PUBLIC_APP_NAME: 'My Phim',
    NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
    
    // MongoDB Connection - replace with actual value in production
    MONGODB_URI: 'mongodb://localhost:27017/my-phim',
    
    // NextAuth and JWT secrets - replace with secure values in production
    NEXTAUTH_SECRET: 'your-secret-key-here-replace-in-production',
    NEXTAUTH_URL: 'http://localhost:3000',
    JWT_SECRET: 'your-jwt-secret-key-replace-in-production',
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
  async rewrites() {
    return [
      {
        source: '/api/ophim/:path*',
        destination: 'https://ophim1.com/v1/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig; 