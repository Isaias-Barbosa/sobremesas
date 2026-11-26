import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Este app lê cookies e dados do banco em todas as páginas, então o cache
  // de componentes do Next 16 fica desligado para evitar dados obsoletos.
  cacheComponents: false,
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
