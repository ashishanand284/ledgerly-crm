/** @type {import('next').NextConfig} */
const nextConfig = {
  // Produces a static site in out/. The API is the separate Express backend.
  output: "export",
  reactStrictMode: true,
  images: { unoptimized: true },
};

module.exports = nextConfig;
