import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Permite subir varias fotos (máx. 5 MB c/u) en un solo guardado
    serverActions: { bodySizeLimit: "40mb" },
  },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
