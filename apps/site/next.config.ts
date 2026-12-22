import path from "node:path";
import type { NextConfig } from "next";

// Static export → раздаётся nginx:alpine в Docker-образе, проксируется
// host-nginx на istokmebel.by (ADR-009).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },

  // Workspace-пакеты с TypeScript-исходниками транспилируются Next.js,
  // иначе Turbopack/Webpack не обработает .ts из node_modules.
  transpilePackages: ["@istok/pb-schemas"],

  // Design-system переехал в apps/site/src/shared/design-system/ (ADR-016).
  // loadPaths = src/, поэтому `@use "shared/design-system/..."` резолвится.
  sassOptions: {
    loadPaths: [path.resolve(__dirname, "src")],
  },

  // turbopack.root = корень монорепо (apps/site + packages/*).
  // Нужен чтобы Turbopack видел packages/pb-schemas через tsconfig paths.
  // В Docker: /app; локально: корень монорепо.
  turbopack: {
    root: path.resolve(__dirname, "../.."),
  },
};

export default nextConfig;
