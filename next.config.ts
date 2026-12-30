import type { NextConfig } from "next";

// Upload URLs come from the backend. Read the API port from NEXT_PUBLIC_API_URL
// so the image config stays in sync when the backend port changes.
const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: apiUrl.protocol === "https:" ? "https" : "http",
        hostname: apiUrl.hostname,
        port: apiUrl.port || undefined,
        pathname: "/api/uploads/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
