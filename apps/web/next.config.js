/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['localhost', 'skillswap-uploads.s3.amazonaws.com'],
  },
  transpilePackages: ['@skillswap/shared'],
};

module.exports = nextConfig;
