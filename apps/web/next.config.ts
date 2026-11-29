import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

// Güvenlik başlıkları: başka sitenin uygulamayı çerçeve içinde açıp tıklatmasını (clickjacking),
// tarayıcının dosya türü tahminini ve gereksiz donanım izinlerini kapatır. HSTS'yi Vercel zaten ekliyor.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  // Yalnızca canlıda: geliştirmede web↔mobil karşılaştırması uygulamayı iframe içinde açıyor
  async headers() {
    return process.env.NODE_ENV === "production" ? [{ source: "/:path*", headers: securityHeaders }] : [];
  },
  // Paylaşılan hesap mantığı (packages/core) TypeScript kaynağı olarak gelir, Next derler
  transpilePackages: ["@mesai/core"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Sentry: kaynak haritaları yalnızca SENTRY_AUTH_TOKEN varsa (Vercel ortam değişkeni) yüklenir; yoksa derleme normal sürer.
// Organizasyon AB bölgesinde (de.sentry.io).
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  sentryUrl: "https://de.sentry.io/",
  silent: !process.env.CI,
  widenClientFileUpload: true,
  telemetry: false,
});
