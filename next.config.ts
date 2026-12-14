import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  devIndicators: false,
  turbopack: { root: process.cwd() },
  // Development serves unknown catch-all paths as 404 without export validation.
  output: process.env.NODE_ENV === 'development' ? undefined : 'export',
  images: { unoptimized: true },
  transpilePackages: ['three'],
};

export default nextConfig;
