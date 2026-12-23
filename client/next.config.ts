import type { NextConfig } from "next";

// The browser always calls /api/... on the Next.js domain. Next.js forwards it to the Express server.
// Because of this the auth cookie is first-party and production needs no CORS.
const apiUrl = process.env.API_URL ?? "http://localhost:5000";

const nextConfig: NextConfig = {
  // Builds a small self-contained server in .next/standalone for the Docker image. Vercel ignores it.
  output: "standalone",
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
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
