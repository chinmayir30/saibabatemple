export interface SecurityHeaderEntry {
  key: string;
  value: string;
}

/**
 * Builds the strict Content-Security-Policy header covering:
 * - Next.js runtime ('self', 'unsafe-inline' for Next hydration/style tags; 'unsafe-eval' ONLY in dev)
 * - Client WebP previews (blob:)
 * - Firebase Auth & Storage (identitytoolkit, securetoken, *.firebaseapp.com, firebasestorage)
 * - Razorpay Checkout (checkout.razorpay.com, api.razorpay.com, lumberjack.razorpay.com)
 * - Blocks plugins (object-src 'none'), clickjacking (frame-ancestors 'none'), base-uri hijacking
 */
export function buildCspHeader(isDev: boolean): string {
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(isDev ? ["'unsafe-eval'"] : []),
    "https://checkout.razorpay.com",
    "https://apis.google.com",
  ].join(" ");

  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self' https://api.razorpay.com",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://firebasestorage.googleapis.com https://*.firebasestorage.app https://*.googleusercontent.com",
    "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://*.googleapis.com https://firebasestorage.googleapis.com https://*.firebasestorage.app https://api.razorpay.com https://lumberjack.razorpay.com",
    "frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com https://*.firebaseapp.com",
    "worker-src 'self' blob:",
  ];

  if (!isDev) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

export function buildSecurityHeaders(options: {
  isDev: boolean;
  isProductionEnv: boolean;
}): SecurityHeaderEntry[] {
  const headers: SecurityHeaderEntry[] = [
    { key: "Content-Security-Policy", value: buildCspHeader(options.isDev) },
    {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
    { key: "X-Frame-Options", value: "DENY" },
  ];

  if (!options.isProductionEnv) {
    headers.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
  }

  return headers;
}
