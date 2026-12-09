import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  output: 'export',
  images: { unoptimized: true },
  transpilePackages: ['three'],
};

export default nextConfig;
