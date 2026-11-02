import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Web derivatives only; originals live in ./source-assets and are never served.
    localPatterns: [{ pathname: "/media/**" }],
    qualities: [85],
  },
};

export default nextConfig;
