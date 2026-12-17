import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const configDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    // Silence workspace-root inference warning when multiple lockfiles exist.
    root: path.resolve(configDir, ".."),
  },
};

export default nextConfig;
