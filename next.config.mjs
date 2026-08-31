/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",          // static HTML export -> ./out
  images: { unoptimized: true }, // GitHub Pages has no image optimizer
  trailingSlash: true,       // clean folder-style URLs on static hosts
};

export default nextConfig;
