import type { NextConfig } from "next";

const springBootUrl =
  process.env.SPRING_BOOT_API_URL ?? "http://localhost:8080";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${springBootUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
