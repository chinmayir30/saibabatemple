import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Client uploads already produce compressed WebP (1600px + 400px thumb),
  // so skip redundant server-side image optimizer CPU/bandwidth.
  images: {
    unoptimized: true,
  },
  async headers() {
    // Stage 1 baseline headers. Full CSP, HSTS, and Permissions-Policy
    // are added in Stage 3 once Firebase & Razorpay domains are wired.
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
