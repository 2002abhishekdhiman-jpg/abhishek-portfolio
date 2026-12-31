import type { NextConfig } from "next";

// Upload URLs come from the backend. Read the API port from NEXT_PUBLIC_API_URL
// so the image config stays in sync when the backend port changes.
const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");
// Optional backend origin (for example https://api.example.com).
// When set, the frontend proxies /api-proxy/* to the backend so the browser
// talks to the frontend origin and auth cookies stay first-party.
const backendUrl = (process.env.BACKEND_URL || "").replace(/\/+$/, "");
const backendHost = backendUrl ? new URL(backendUrl).hostname : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      ...(backendHost
        ? [
            {
              protocol: "https" as const,
              hostname: backendHost,
              pathname: "/api/uploads/**",
            },
          ]
        : []),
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
  async rewrites() {
    if (!backendUrl) {
      return [];
    }
    return [
      {
        source: "/api-proxy/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Keep client-side navigation cache short so edits show up immediately.
    staleTimes: {
      dynamic: 0,
      static: 0,
    },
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
