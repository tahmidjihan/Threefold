import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Silence workspace-root inference warning when multiple lockfiles exist.
    root: path.resolve(__dirname, ".."),
  },
};

export default nextConfig;
