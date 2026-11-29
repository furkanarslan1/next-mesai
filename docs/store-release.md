# Mağaza yayını: Google Play ve App Store

Bu belge iki mağazaya çıkış için gerekenleri, kodda yapılanları ve konsollara girilecek cevapları toplar.
Konsollardaki formlar buradan kopyalanabilir. Politika özetleri 25 Kasım 2026'da doğrulandı; göndermeden önce
konsoldaki güncel metne bir kez daha bakılmalı.

## 1. Kodda yapılanlar (chore/store-readiness)

- Herkese açık yasal sayfalar (giriş gerektirmez):
  - Gizlilik politikası + KVKK aydınlatma metni: `https://next-mesai.vercel.app/privacy`
  - Kullanım koşulları: `https://next-mesai.vercel.app/terms`
  - Hesap ve veri silme (Google Play'in istediği web bağlantısı): `https://next-mesai.vercel.app/delete-account`
  - Geliştirici adı ve destek e-postası `apps/web/lib/legal.ts` içinde. **Yayından önce doldurulmalı.**
- Uygulama içinden bağlantılar: Ayarlar → Gizlilik politikası / Kullanım koşulları; kayıt ekranında bilgilendirme.
- Uygulama içi hesap silme zaten var: Ayarlar → Hesap → Hesabı sil (sunucudaki tüm veri zincirleme silinir).
- Mobil kayıttan "Yönetici" seçeneği kaldırıldı (ekip paneli yalnızca web'de; mobilde çıkmaz sokak olmasın).
- Android: gereksiz depolama izinleri engellendi (`blockedPermissions`); hedef API 36 (Android 16), Play'in
  31 Ağustos 2026 şartını karşılıyor. Production profili AAB üretir.
- iOS: `ITSAppUsesNonExemptEncryption: false` (şifreleme beyanı), gizlilik manifesti (required reason API'ler
  kütüphanelerin kendi PrivacyInfo dosyalarından toplandı), `supportsTablet: false` (yalnızca iPhone).
- Kullanılmayan yerel paketler kaldırıldı: expo-image, expo-device, expo-web-browser, expo-symbols.

## 2. Senin yapman gerekenler

### Hesaplar
- **Google Play Console** (bir kerelik 25 USD). Kişisel hesap 13 Kasım 2023'ten sonra açıldıysa:
  production'dan önce **en az 12 test kullanıcısıyla 14 gün kesintisiz kapalı test** zorunlu.
  Kuruluş (şirket) hesabı bu kuraldan muaf, ancak D-U-N-S numarası ister.
- **Apple Developer Program** (yıllık 99 USD). Bireysel hesapta mağazada adın görünür.

### Karar verilmesi gerekenler
- Mağaza adı: **"Mesai Kumbarası: Maaş Takibi"** (28/30 karakter; karar 2026-11-28). Ana ekranda (cihazdaki ad, app.json `name`) yalnızca **"Mesai"**: uzun ad iOS'ta "Mesai Kumb…" diye kesiliyordu;
  mağaza adının ilk kelimesi olduğu için 2.3.8 (ad uyumu) açısından sorun değil. Mağaza adı App Store Connect'te ayrıca girilir.
  "Mesai" (MesAi) ve "Mesai Defteri" App Store'da dolu. App Store Connect'te kayıt açılır açılmaz adı ayır.
- Destek e-postası ve geliştirici adı (yasal sayfalarda ve mağazada aynı olmalı).
- Veritabanı bölgesi (aşağıda "Açık riskler").

### İnceleme için demo hesap (App Store zorunlu, Play'de önerilir)
- Örnek verili bir çalışan hesabı (ör. birkaç mesai, izin, gelir/gider kaydı). Kimlik bilgileri yalnızca
  App Store Connect → App Review Information'a yazılır, açıklamaya ya da ekran görüntüsüne değil.

### Görseller
- Play: 512×512 ikon, 1024×500 öne çıkan görsel, en az 2 telefon ekran görüntüsü.
- App Store: 6,9" iPhone ekran görüntüleri (1320×2868 veya 1290×2796), en az 1, en çok 10.
- Önerilen ekranlar: Ana sayfa (hedef halkası), Takvim, Raporlar özeti, Brüt↔net, Bildirim ayarı.

## 3. Mağaza metinleri (taslak)

**Kısa açıklama (Play, 80 karakter):**
Fazla mesaini, iznini ve kazancını kolayca takip et; ay sonu maaşını önceden gör.

**Alt başlık (App Store, 30 karakter):** Fazla mesai, izin ve bordro

**Uzun açıklama:**
Mesai Kumbarası, fazla mesaini tek dokunuşla kaydetmen ve ay sonunda ne kadar kazanacağını önceden görmen için tasarlandı.

• Tek dokunuşla mesai: sık yaptığın saatleri kısayol yap ya da çıkış saatinle otomatik hesaplat.
• Doğru ücret: hafta içi, pazar ve resmi tatil oranları, maaşa dahil mesai, raporlu gün düşümü.
• Hedef halkası: aylık hedef maaşına ya da mesai saatine ne kadar kaldığını, günde kaç saat gerektiğini gör.
• Takvim: izin, rapor, gelmedim ve resmi tatilleri işaretle; birden çok günü tek seferde seç.
• Vardiya döngüsü: haftalık değişen vardiyanı bir kez gir, uygulama her gün doğru saati bilsin.
• Brüt ↔ net: güncel bordro parametreleriyle aydan aya net maaşını hesapla.
• Raporlar: haftalık/aylık/yıllık özet, puantaj çizelgesi, Excel/PDF dışa aktarma, bordro kontrolü.
• Gelir-gider: harcamalarını gir, ay sonunda cebinde ne kaldığını gör.
• Hatırlatıcılar: akşam ve çıkış saatinde, kayıt girmediysen bildirim.
• Gizlilik: reklam yok, takip yok. Maaş bilgilerin yöneticine asla gösterilmez.

Hesaplamalar bilgi amaçlıdır; resmi bordron esastır.

**Anahtar kelimeler (App Store, 100 karakter):**
mesai defteri,fazla mesai,puantaj,bordro,izin,vardiya,brüt net,çalışma saati,hesaplama,kumbara

**Kategori:** Verimlilik (Productivity); ikincil: Finans
**Destek URL'si:** https://next-mesai.vercel.app/support (iletişim + sık sorulanlar)
**Gizlilik politikası URL'si:** https://next-mesai.vercel.app/privacy

## 4. Google Play: App content formları

### Data safety
- Veri toplanıyor mu: **Evet**. Üçüncü taraflarla paylaşılıyor mu: **Hayır** (Supabase/Vercel/Expo hizmet
  sağlayıcısıdır; Google'ın tanımında "paylaşım" sayılmaz).
- Aktarım sırasında şifreleniyor: **Evet**. Kullanıcı silme isteyebilir: **Evet**,
  web bağlantısı: `https://next-mesai.vercel.app/delete-account`.
- Toplanan veri türleri (hepsi: zorunlu, amaç "Uygulama işlevselliği" + "Hesap yönetimi", kullanıcıya bağlı):
  - Kişisel bilgiler → **Ad**, **E-posta adresi**
  - Finansal bilgiler → **Diğer finansal bilgiler** (maaş, ücret, gelir/gider, bordro)
  - Uygulama etkinliği → **Diğer kullanıcı tarafından oluşturulan içerik** (mesai/izin kayıtları, notlar)
- Toplanmayanlar: konum, rehber, fotoğraf, sağlık, cihaz kimliği, reklam kimliği, analiz verisi.

### Diğer beyanlar
- Hesap silme: uygulama hesap oluşturuyor → **Evet**, uygulama içi yol + web bağlantısı.
- Reklam: **Yok**. Hedef kitle: **18+** (ya da 16+; çocuklara yönelik değil).
- İçerik derecelendirmesi anketi: şiddet/kumar/kullanıcı etkileşimi yok → en düşük derece beklenir.
- Finansal özellikler beyanı: uygulama banka/kredi/ödeme/yatırım hizmeti **sunmuyor**; kişisel takip aracı.
- Uygulama erişimi: giriş gerekiyor → demo hesap bilgileri bu bölüme girilir.

## 5. App Store Connect: App Privacy

- Takip (tracking): **Hayır**.
- Toplanan veriler (hepsi "kimliğe bağlı", amaç **App Functionality**, takip için kullanılmıyor):
  - Contact Info → **Name**, **Email Address**
  - Financial Info → **Other Financial Info**
  - User Content → **Other User Content**
- İnceleme notu (App Review Information → Notes), taslak:
  > Mesai Kumbarası, çalışanların fazla mesai, izin ve kazançlarını takip ettiği kişisel bir araçtır. Giriş için demo
  > hesap aşağıdadır. Hesap silme: Ayarlar → Hesap → Hesabı sil. Yönetici paneli yalnızca web sitesindedir;
  > mobil uygulama çalışanlar içindir. Uygulama içi satın alma yoktur.
- Yaş derecelendirmesi anketi: hepsine "Yok" → en düşük derece.
- Şifreleme: app.json'da beyan edildi (muaf), ayrıca soru gelmez.

## 6. Açık riskler

1. **Veritabanı bölgesi:** canlı proje Frankfurt'ta (eu-central-1) yeni Supabase hesabında açılacak; eski
   Singapur projesi yalnızca denemeydi. KVKK m. 9: AB de yurt dışı sayılır, aktarım şartları geçerli.
2. **KVKK yükümlülükleri** (VERBİS kaydı, yurt dışı aktarım bildirimi) işin büyüklüğüne ve yapısına göre
   değişir; bir hukukçuya danışılması önerilir. Yasal metinler taslaktır, hukuki görüş değildir.
3. **Play kapalı testi**: 12 kişi, 14 gün. Erken başlamak takvimi kısaltır (arkadaş, iş yeri çevresi).

## 7. App Store'a yükleme (Expo → App Store)

Expo Go ve preview APK mağazaya yüklenemez. iOS için EAS bulutta `.ipa` derler ve App Store Connect'e gönderir;
**Mac ve Xcode gerekmez.** Sertifika ve provisioning profilini EAS kendisi oluşturur (Apple hesabıyla giriş ister).

Sıra (komutlar `apps/mobile` içinde):
1. Apple Developer Program üyeliği (99 USD/yıl) onaylanmış olmalı.
2. Canlı Supabase (Frankfurt) hazır ve EAS **production** ortamındaki `EXPO_PUBLIC_SUPABASE_URL` /
   `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` Frankfurt'a çevrilmiş olmalı (şu an Singapur deneme projesi!).
3. `npx expo install --fix`: 2026-11-28 yapıldı, expo-doctor 20/20.
4. `npx eas-cli@latest build -p ios --profile production` → Apple girişi, bundle ID `com.furkanarslan.mesai` kaydı,
   sertifikalar otomatik. Build numarası uzaktan otomatik artar.
5. `npx eas-cli@latest submit -p ios --latest` → App Store Connect'e yükler (uygulama kaydı yoksa oluşturur).
   Yükleme TestFlight'ta görünür; önce kendi iPhone'unda (ve arkadaşınınkinde) TestFlight ile dene.
6. App Store Connect: açıklamalar (bölüm 3), ekran görüntüleri, App Privacy (bölüm 5), yaş derecelendirmesi,
   demo hesap, fiyat (ücretsiz), ülke/bölge → **Submit for Review**. İnceleme genelde 1-3 gün.
7. Sonraki JS değişiklikleri `eas update --channel production` ile gider; yerel paket/ayar değişirse
   (fingerprint değişir) yeni build + inceleme gerekir.

## 8. App Store politika kontrol listesi (2026-11-26)

Kodda tamam:
- [x] Uygulama içi hesap silme (5.1.1(v)): Ayarlar → Hesap → Hesabı sil.
- [x] Uygulama içi şifre değiştirme; şifre sıfırlama e-postayla.
- [x] Gizlilik politikası uygulama içinden ve mağazadan erişilebilir (5.1.1(i)); destek sayfası `/support`.
- [x] Kayıt uygulama içinde yapılabiliyor (yalnızca web'e yönlendirme yok).
- [x] Üçüncü taraf/sosyal giriş yok → **Sign in with Apple zorunlu değil** (4.8). Google ile giriş eklenirse Apple da eklenmeli.
- [x] Reklam, takip, uygulama içi satın alma yok → ATT izni ve IAP gerekmez.
- [x] Bildirim izni açılışta değil, kullanıcı hatırlatıcıyı açınca isteniyor; uzak bildirim yok (`enableRemoteNotifications: false`).
- [x] Başka platformdan (Android/APK/Play) söz edilmiyor (2.3.10); APK kartı yalnızca web'de.
- [x] Şifreleme beyanı, gizlilik manifesti, yalnızca iPhone, iOS dili Türkçe (`CFBundleDevelopmentRegion: tr`).
- [x] Finansal hesaplar "yaklaşık / bilgi amaçlı" olarak belirtiliyor.
- [x] Erişilebilirlik (2026-11-26): adsız dokunulabilir öğe yok (VoiceOver her düğmeyi adıyla okur); küçük düğmelere
      hitSlop ile en az 44 pt dokunma alanı; büyük yazı 1,35 kata kadar (`FONT_SCALE_MAX`). App Store "Accessibility"
      bölümünde **VoiceOver** ve **Karanlık mod** işaretlenebilir; "Larger Text" (%200) iddia edilmemeli.
      Ekran boyutları denendi: 360×800, 375×667 (SE), 393×852, 440×956.
- [x] İnternet yokken (2026-11-28): çökme yok; üstte kalıcı "İnternet yok · son kayıtlı veriler gösteriliyor" bandı +
      "Tekrar dene" (15 sn'de bir ve uygulama öne gelince kendiliğinden yeniden dener). Kayıt eklemek gibi işlemler
      "İnternet bağlantısı yok" bildirimi verir. Telefonda saklanan son veri gösterilir (`mesai.cache`).
- [x] Hesap formülü uygulamada (4.2/2.1): Ayarlar → Ücret ve hedef'te oranlar kullanıcı tarafından ayarlanır, saatlik
      ücretler ve "Maaş − kesinti + mesai = toplam" gösterilir, altında "Mesai ücreti = saat × saatlik ücret × oran.
      Hesaplamalar bilgi amaçlıdır; resmi bordron esastır." notu var (web + mobil).
- [x] Uygulama ikonu (2026-11-28): mobil ikonlar artık Expo şablonu değil, web ile aynı marka işareti (hedef halkası +
      ibre). `apps/web/scripts/generate-assets.mjs` hepsini üretir (iOS 1024 kare, Android adaptive katmanları, tek renk
      tema/bildirim ikonu, açılış karosu). iOS ikonundaki alfa kanalını Expo derlemede kaldırır.
- [x] Demo hesap scripti: `scripts/demo-account.mjs` (aşağıda).
- [x] Puan isteği sistemin kendi penceresiyle (`expo-store-review`, 5.6.1): ön soru/teşvik yok; 10 mesai + 7 gün sonra,
      sürüm başına bir kez, en az 120 gün arayla (`@mesai/core/review`). TestFlight'ta pencere çıkmaz (normal).

Senin yapacakların (sırayla):
- [x] `apps/web/lib/legal.ts`: owner **Furkan Arslan**, destek **mesaikumbarasi.app@gmail.com** (2026-11-28). Mağazadaki iletişim e-postası da bu olmalı.
- [ ] Apple Developer Program üyeliği.
- [ ] Frankfurt Supabase projesi + migration 0001-0017 + EAS production env.
- [ ] Şifremi unuttum için SMTP (Gmail uygulama şifresi ya da kendi alan adıyla Resend) ve Supabase Redirect URL'leri.
- [ ] Canlı veritabanında **örnek verili demo hesap** (inceleme ekibi giriş yapabilmeli; bilgiler yalnızca App Review Information'a).
      Hesabı panelden aç (Authentication → Users → Add user, Auto confirm), sonra kökte:
      `DEMO_REF=cmcrclhwawadhwwswubp DEMO_URL=https://cmcrclhwawadhwwswubp.supabase.co DEMO_KEY=<publishable> DEMO_EMAIL=... DEMO_PASSWORD='...' node scripts/demo-account.mjs`
      (ad, ayarlar, kısayollar, son 3 ay mesai/izin/rapor + gelir-gider; tekrar çalıştırılabilir; gizli anahtar gerekmez). İnceleme ayında da veri olsun diye göndermeden hemen önce bir kez daha çalıştır.
- [ ] App Store adı (benzersiz olmalı), ekran görüntüleri (6,9").
- [ ] **AB Dijital Hizmetler Yasası (DSA) "trader" beyanı:** AB'de yayınlanırsa sorulur; "trader" isen adres/telefon
      mağazada herkese açık görünür. İstemiyorsan ilk sürümü yalnızca **Türkiye**'de yayınla.
- [ ] Yaş derecelendirmesi anketi (yeni 13+/16+/18+ sistemi; tüm içerik soruları "Yok").

Bilinen risk: Apple 5.1.1 "hesap gerektirmeyen özellikler için giriş zorunlu tutulmamalı" der. Mesai verisi hesaba bağlı
ve cihazlar/web arasında eşitlendiği için giriş gerekçeli; inceleme notunda bu açıkça yazılmalı (bölüm 5'teki not).

## 9. Gönderim günü (PDF kontrol listesinden, 2026-11-28)

- Xcode 26 / iOS 26 SDK şartı: EAS bulut derlemesi Expo SDK 58 için Xcode 26 imajını kullanır; Mac'te Xcode gerekmez.
  Build loglarında "Xcode 26.x" satırına bir kez bak.
- Version `1.0.0` (app.json), build numarası EAS'ta uzaktan otomatik artar (`appVersionSource: remote`, `autoIncrement`).
- Gerçek iPhone testi: TestFlight build'iyle baştan sona (kayıt → kısayolla mesai → takvim → rapor dışa aktarma →
  bildirim izni → uçak modunda açılış → hesap silme). Simülatör yetmez.
- Yayın seçeneği: **elle yayınla** (Manually release) önerilir; onay gelince sen basarsın.
- Lansman tarihinden en az 1 hafta önce gönder.
- Ücretli uygulama / IAP yok → Paid Apps sözleşmesi ve banka bilgisi gerekmez (Free Apps sözleşmesi yeterli).
- Google/Apple ile giriş eklenirse: Google eklendiği anda **Sign in with Apple** da zorunlu olur (4.8), bölüm 8'deki madde güncellenmeli
  ve App Privacy formu değişmez (yine ad + e-posta).


## 10. E-posta (SMTP ve şablonlar, 2026-11-28)

- SMTP: Gmail (`mesaikumbarasi.app@gmail.com`, uygulama şifresi), smtp.gmail.com:465, gönderen adı "Mesai Kumbarası".
  Gmail sınırı günde ~500 e-posta; büyüyünce Resend/Brevo.
- **Reset password** şablonundaki bağlantı `{{ .ConfirmationURL }}` DEĞİL, şu olmalı (her cihazda çalışır):
  `{{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery`
  (`{{ .ConfirmationURL }}` PKCE kodu verir; yalnızca isteğin yapıldığı tarayıcıda açılırsa çalışır.)
- Confirm signup şablonu `{{ .ConfirmationURL }}` ile kalabilir: e-posta sunucu tarafında doğrulanır, sonra kullanıcı giriş yapar.

## 11. Güvenlik ve veri sınırları (2026-11-29)

Kodda olanlar (`fix/data-limits`):
- Migration **0019_data_limits**: ad ≤ 60, not ≤ 200, kategori/kısayol adı ≤ 30 karakter; JSON sütunlarına boyut sınırı;
  kullanıcı başına satır sınırı (mesai/izin 20.000, gelir-gider 10.000, kısayol 20, bordro 600); kayıtta ad 60'a kırpılır.
- Yeni şifre en az **8** karakter (kayıt, sıfırlama, değiştirme). Girişte eski 6 karakterli şifreler çalışmaya devam eder.
- Web güvenlik başlıkları (`next.config.ts`, yalnız canlıda): X-Frame-Options, frame-ancestors, nosniff, Referrer-Policy, Permissions-Policy.

Supabase panelinde (canlı proje) yapılacaklar:
1. Migration 0019'u uygula (her zamanki `db push` komutu).
2. Authentication → Sign In / Providers → Email → **Minimum password length: 8**.
3. Authentication → Rate Limits: e-posta gönderimi saatte ~30 kalsın (Gmail günlük ~500 sınırı var);
   giriş/kayıt ve doğrulama sınırlarını varsayılanda bırak.
4. Authentication → Email → "Confirm email" açık kalmalı.

## 12. Kurulum ekranı (2026-11-29)

Kayıt artık yalnızca hesap açar (e-posta + şifre; ileride Google/Apple). Rol, ad, çalışma düzeni, ücret ve hedef ilk girişten
sonra **kurulum ekranında** sorulur (web `/setup`, mobil `setup.tsx`) ve `complete_setup()` ile bir kez kaydedilir.
- Migration **0020_setup_screen**: `profiles.setup_done` (mevcut kullanıcılar true), `_apply_setup`, yeni `handle_new_user`,
  `complete_setup` (rol yalnızca kurulumda seçilir, sonradan değişmez).
- **Sıra önemli:** 0020'yi canlıya uygula, SONRA push et / `eas update` yap. Önce push edilirse uygulama çökmez
  (eski sütunlarla okur) ama yeni kayıtlar kurulum ekranını görmeden varsayılan ayarlarla açılır.
- Eski uygulama sürümleri (rol gönderen eski kayıt formu) çalışmaya devam eder; o kayıtlar kurulmuş sayılır.

## 13. KVKK, koşullar ve onaylar (2026-11-29)

- Migration **0021_consents**: `profiles.terms_version / terms_accepted_at` (kurulumda zorunlu kutu), `health_consent_at`
  (ilk "Raporlu" kaydında açık rıza; Ayarlar → Hesap'tan geri çekilince raporlu kayıtlar silinir, `set_health_consent`),
  yönetici `entries` tablosunu doğrudan okuyamaz → `team_entries()` notsuz kayıt verir.
- Metin değişince: `apps/web/lib/legal.ts` `updated` ve `@mesai/core/auth` `TERMS_VERSION` birlikte güncellenir.
- **Hukuki açık iş (kodla çözülmez):** KVKK m.9 (2024 değişikliği) — yurt dışındaki sağlayıcılara (Supabase, Vercel,
  Google, Expo) düzenli aktarım için Kurul'un **standart sözleşmesi** imzalanıp 5 iş günü içinde Kurul'a bildirilmeli.
  Gizlilik metni bu yüzden "m.9'a uygun" demiyor; bu adım tamamlanınca metne eklenebilir. Bir avukata danışılması önerilir.
- Mağaza formları: App Store "App Privacy" ve Google Play "Data safety" bu metinle aynı olmalı
  (iletişim: e-posta, ad; finans: maaş/gelir-gider; sağlık: raporlu gün (isteğe bağlı); kullanıcı içeriği: notlar;
  takip yok, reklam yok, veri satışı yok, hesap silme var).

## 14. Sentry hata raporlama (2026-11-29)

- Kod: web `sentry.shared.ts` + `instrumentation*.ts` + `app/global-error.tsx`, mobil `src/lib/sentry.ts` (`Sentry.wrap`).
  Ortak temizlik `@mesai/core/sentry` (kullanıcı, çerez, gövde, adres sorgusu, konsol gönderilmez). DSN yoksa kapalı.
- Ortam değişkenleri: web `NEXT_PUBLIC_SENTRY_DSN` (+ kaynak haritaları için `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN`
  Vercel'de), mobil `EXPO_PUBLIC_SENTRY_DSN` (EAS preview + production).
- Mobil kaynak haritaları için `@sentry/react-native/expo` eklentisi ve `metro.config.js` (getSentryExpoConfig) organizasyon
  belli olunca eklenecek; `SENTRY_AUTH_TOKEN` EAS'te "sensitive". Yerel modül → yeni APK gerekir.
- Mağaza formları: `docs/store-privacy-forms.md`.
