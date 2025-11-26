// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // ✅ Build sırasında TypeScript hataları olsa bile derlemeye devam et
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
