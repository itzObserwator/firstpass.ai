import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  devIndicators: false,
  turbopack: { root: process.cwd() },
  // Pages remain prerendered; the demo POST handler needs the Next.js server runtime.
  images: { unoptimized: true },
  transpilePackages: ['three'],
};

export default nextConfig;
