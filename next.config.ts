import type { NextConfig } from "next";
import { buildSecurityHeaders } from "./src/lib/security/headers";

function getAllowedActionOrigins(): string[] {
  const raw = process.env.APP_ORIGIN?.trim();
  if (!raw) return [];
  try {
    return [new URL(raw).host];
  } catch {
    return [];
  }
}

const isDev = process.env.NODE_ENV !== "production";
const isProductionEnv = process.env.APP_ENV === "production";
const allowedActionOrigins = getAllowedActionOrigins();

const nextConfig: NextConfig = {
  // Client uploads already produce compressed WebP (1600px + 400px thumb),
  // so skip redundant server-side image optimizer CPU/bandwidth.
  images: {
    unoptimized: true,
  },
  ...(allowedActionOrigins.length > 0
    ? {
        experimental: {
          serverActions: {
            allowedOrigins: allowedActionOrigins,
          },
        },
      }
    : {}),
  async headers() {
    return [
      {
        source: "/:path*",
        headers: buildSecurityHeaders({ isDev, isProductionEnv }),
      },
    ];
  },
};

export default nextConfig;
