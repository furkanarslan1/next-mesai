/**
 * Yasal sayfalardaki (gizlilik, koşullar, hesap silme) sabitler. Mağaza kayıtlarındaki geliştirici adı ve
 * destek e-postasıyla AYNI olmalı (Google Play hesap silme bağlantısında uygulama/geliştirici adı aranır).
 */
export const LEGAL = {
  app: "Mesai Kumbarası",
  owner: "Furkan Arslan",
  email: "mesaikumbarasi.app@gmail.com",
  site: "https://next-mesai.vercel.app",
  /** Veritabanı ve kimlik doğrulama sunucusunun bölgesi (Supabase) */
  dataRegion: "Frankfurt, Almanya (AWS eu-central-1)",
  /** core/auth TERMS_VERSION ile aynı gün: metin değişince ikisi birlikte güncellenir (kurulumda kabul edilen sürüm) */
  updated: "29 Kasım 2026",
};
