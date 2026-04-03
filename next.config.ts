// === next.config.ts ===
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // YouTube sirve thumbnails desde estos dominios
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
      },
    ],
  },
}

export default nextConfig
