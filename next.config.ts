import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL || "http://127.0.0.1:8765";

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
  // The browser calls /api/..., Next.js forwards it to the Python model API
  async rewrites() {
    return [{ source: "/api/:path*", destination: "http://127.0.0.1:8765/:path*" }];
  },
};

export default nextConfig;
