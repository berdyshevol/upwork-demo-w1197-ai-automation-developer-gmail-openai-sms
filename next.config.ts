import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // This app sits inside a larger workspace that has its own lockfile; pin the
  // root so the bundler does not infer the parent directory.
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
