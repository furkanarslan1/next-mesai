/**
 * Raporlu gün (sağlık verisi) açık rızası: önbellek (core store) rıza gerektiğinde bu pencereyi açar.
 * Web: apps/web/lib/consent.ts + components/mesai/health-consent.tsx (aynı metin).
 */
import { confirm } from "@/components/dialog";

export const HEALTH_CONSENT_TEXT =
  "“Raporlu” gün kaydı, KVKK’ya göre özel nitelikli kişisel veri (sağlık verisi) sayılabilir. Bu kayıtların yalnızca mesai ve maaş hesaplamaların için saklanmasına ve bir yöneticiye bağlıysan onun da tarih ve türünü görmesine açık rıza veriyor musun? Hastalık bilgisi (tanı) tutulmaz. Rızanı Ayarlar → Hesap’tan istediğin zaman geri çekebilirsin; o zaman raporlu kayıtların silinir.";

export const requestHealthConsent = () => new Promise<boolean>((resolve) => {
  confirm({
    title: "Sağlık verisi için açık rıza", desc: HEALTH_CONSENT_TEXT, yes: "Rıza veriyorum", no: "Vazgeç",
    run: () => resolve(true), onNo: () => resolve(false),
  });
});
