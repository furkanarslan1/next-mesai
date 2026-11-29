/**
 * Mobil hata raporları (Sentry): yalnızca derlenmiş uygulamada (geliştirmede değil) ve DSN verilmişse açık.
 * Kişisel veri gönderilmez (@mesai/core/sentry); ekran görüntüsü, görünüm ağacı, performans izleme yok.
 * Web: apps/web/sentry.shared.ts. Bölge: Sentry AB (Frankfurt) organizasyonu.
 */
import { scrubBreadcrumb, scrubEvent } from "@mesai/core/sentry";
import * as Sentry from "@sentry/react-native";

const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
export const sentryEnabled = !!dsn && !__DEV__;

Sentry.init({
  dsn,
  enabled: sentryEnabled,
  sendDefaultPii: false,
  tracesSampleRate: 0,
  attachScreenshot: false,
  attachViewHierarchy: false,
  beforeBreadcrumb: (b) => scrubBreadcrumb(b),
  beforeSend: (e) => scrubEvent(e),
});

export { Sentry };
