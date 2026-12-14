import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML in ./out, for hosts with no Next.js server (e.g. Netlify Drop).
  output: "export",
  images: {
    // A static host has no image optimizer; the WebP derivatives are served as they are.
    // Originals live in ./source-assets and are never served.
    unoptimized: true,
  },
};

export default nextConfig;
