/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  distDir: 'out',
  images: {
    unoptimized: true,
  },
  // Tauri expects a static export
  trailingSlash: true,
};

module.exports = nextConfig;
