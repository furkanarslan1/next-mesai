/**
 * Dokunma titreşimi KAPALI (kullanıcı kararı 2026-11-29: rahatsız edici). Çağrılar yerinde duruyor;
 * ileride Ayarlar'a "Titreşim" seçeneği eklenirse yalnızca burası değişir. Web: apps/web/lib/haptics.ts
 */
export function haptic(kind?: "tap" | "success" | "warning") { void kind; }
