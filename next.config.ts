import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Endereços antigos. Antes da navegação por edição, `/categories/x` era a
   * categoria da edição 2026 e `/editions` listava as edições (hoje a página inicial).
   */
  async redirects() {
    return [
      { source: "/editions", destination: "/", permanent: true },
      { source: "/categories/:slug", destination: "/editions/2026/categories/:slug", permanent: true },
    ];
  },
  turbopack: {
    root: path.resolve("."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
