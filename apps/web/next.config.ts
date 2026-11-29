import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@reelstory/ui-tokens',
    '@reelstory/core',
    '@reelstory/validation',
    '@reelstory/profile-import',
    '@reelstory/movie-providers',
    '@reelstory/storage',
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'image.tmdb.org',
      },
      {
        protocol: 'https',
        hostname: 'a.ltrbxd.com',
      },
    ],
  },
};

export default nextConfig;
