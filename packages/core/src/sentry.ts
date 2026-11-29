/**
 * Hata raporlarının (Sentry) kişisel veri taşımaması için ortak ayarlar: web ve mobil aynı kuralları kullanır.
 * Gönderilen: hata mesajı ve yığın izi, cihaz/tarayıcı ve işletim sistemi, uygulama sürümü, hangi ekranda olduğu.
 * Gönderilmeyen: kullanıcı kimliği, e-posta, ad, IP (Sentry projesinde "IP saklama" kapalı), çerez, istek gövdesi,
 * adres sorguları (Supabase sorgularında kullanıcı kimliği ve tarih olur) ve konsol kayıtları.
 */

/** Adresten sorgu ve parça kısmı atılır: "https://x.supabase.co/rest/v1/entries?user_id=eq.…" → ".../entries" */
export const stripQuery = (url: unknown) => (typeof url === "string" ? url.split(/[?#]/)[0] : url);

type Crumb = { category?: string; message?: string; data?: Record<string, unknown> | { [key: string]: unknown } };

/** Konsol kayıtları atılır (içinde veri olabilir); ağ ve gezinme kayıtlarının adresleri sorgusuz bırakılır. */
export function scrubBreadcrumb<T extends Crumb>(b: T): T | null {
  if (b.category === "console") return null;
  const d = b.data as Record<string, unknown> | undefined;
  if (d) for (const k of ["url", "from", "to"]) if (k in d) d[k] = stripQuery(d[k]);
  return b;
}

type Ev = { user?: unknown; request?: { url?: string; query_string?: unknown; cookies?: unknown; headers?: unknown; data?: unknown } };

/** Olaydan kullanıcı ve istek ayrıntıları çıkarılır (SDK ayarlarına ek güvence). */
export function scrubEvent<T extends Ev>(e: T): T {
  delete e.user;
  if (e.request) {
    e.request.url = stripQuery(e.request.url) as string | undefined;
    delete e.request.query_string; delete e.request.cookies; delete e.request.headers; delete e.request.data;
  }
  return e;
}
