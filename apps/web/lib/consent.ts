/**
 * Raporlu gün (sağlık verisi) açık rıza penceresini açan köprü: önbellek (core store) rıza gerektiğinde
 * requestHealthConsent() çağırır, ekrandaki HealthConsentHost penceresini açıp cevabı döndürür.
 */
let opener: (() => Promise<boolean>) | null = null;
export function registerHealthConsent(fn: (() => Promise<boolean>) | null) { opener = fn; }
export const requestHealthConsent = () => (opener ? opener() : Promise.resolve(false));

/** Pencerede ve Ayarlar'da aynı metin. */
export const HEALTH_CONSENT_TEXT =
  "“Raporlu” gün kaydı, KVKK’ya göre özel nitelikli kişisel veri (sağlık verisi) sayılabilir. Bu kayıtların yalnızca mesai ve maaş hesaplamaların için saklanmasına ve bir yöneticiye bağlıysan onun da tarih ve türünü görmesine açık rıza veriyor musun? Hastalık bilgisi (tanı) tutulmaz. Rızanı Ayarlar → Hesap’tan istediğin zaman geri çekebilirsin; o zaman raporlu kayıtların silinir.";
