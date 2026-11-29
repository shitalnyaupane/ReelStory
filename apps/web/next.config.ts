import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../../'),
  transpilePackages: [
    '@reelstory/ui-tokens',
    '@reelstory/core',
    '@reelstory/validation',
    '@reelstory/profile-import',
    '@reelstory/movie-providers',
    '@reelstory/storage',
    '@reelstory/templates',
    '@reelstory/renderer',
    '@reelstory/export',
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
