/**
 * Web Sentry ayarları (tarayıcı, sunucu ve edge aynı): yalnızca canlıda ve DSN verilmişse açık.
 * Kişisel veri gönderilmez (@mesai/core/sentry); performans izleme ve oturum kaydı (replay) yok.
 * Bölge: Sentry AB (Frankfurt) organizasyonu; DSN o organizasyondan gelir.
 */
import { scrubBreadcrumb, scrubEvent } from "@mesai/core/sentry";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

export const sentryOptions = {
  dsn,
  enabled: !!dsn && process.env.NODE_ENV === "production",
  environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
  tracesSampleRate: 0,
  dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
  beforeBreadcrumb: scrubBreadcrumb,
  beforeSend: scrubEvent,
};
