# Mağaza gizlilik formları: cevap anahtarı (2026-11-29)

Apple **App Privacy** ("Uygulama Gizliliği" etiketi) ve Google Play **Data safety** ("Veri güvenliği") formları,
uygulamanın mağaza sayfasında herkese gösterilir. Cevaplar gizlilik metniyle (`/privacy`) **birebir aynı** olmalı;
çelişki ret ya da yayından kaldırma sebebidir. Uygulamaya yeni bir veri ya da hizmet eklenince bu dosya, gizlilik
metni ve iki form birlikte güncellenir.

Ortak gerçekler (koddan):
- Reklam yok, takip (tracking) yok, veri satışı yok, üçüncü taraflarla paylaşım yok (yalnızca adımıza çalışan hizmet sağlayıcılar).
- Tüm bağlantılar HTTPS/TLS.
- Hesap silme: uygulama içinde (Ayarlar → Hesap → Hesabımı sil) ve web'de https://next-mesai.vercel.app/delete-account
- Gizlilik politikası: https://next-mesai.vercel.app/privacy
- Yöneticiye görünen kayıtlar kullanıcının kendi daveti kabul etmesiyle olur (kullanıcı başlatır) → "paylaşım" sayılmaz.
- Sentry hata raporları kullanıcıya bağlanmaz (`setUser` çağrılmaz, IP saklanmaz, kişisel alanlar temizlenir).

---

## 1. Google Play → Data safety

**Veri toplama ve güvenlik**
| Soru | Cevap |
|---|---|
| Uygulamanız gerekli kullanıcı veri türlerinden herhangi birini topluyor veya paylaşıyor mu? | **Evet** |
| Toplanan tüm kullanıcı verileri aktarım sırasında şifreleniyor mu? | **Evet** |
| Kullanıcıların verilerinin silinmesini istemesi için bir yol sunuyor musunuz? | **Evet** → silme URL'si: `https://next-mesai.vercel.app/delete-account` |

**Veri türleri** (her biri için: Toplanıyor ✔ / Paylaşılıyor ✘ / Geçici işleniyor mu: Hayır)

| Kategori → tür | Zorunlu mu? | Amaç |
|---|---|---|
| Kişisel bilgiler → **Ad** | Zorunlu | Uygulama işlevleri, Hesap yönetimi |
| Kişisel bilgiler → **E-posta adresi** | Zorunlu | Uygulama işlevleri, Hesap yönetimi |
| Kişisel bilgiler → **Kullanıcı kimlikleri** (hesap kimliği) | Zorunlu | Uygulama işlevleri, Hesap yönetimi |
| Finansal bilgiler → **Diğer finansal bilgiler** (maaş, ücret, gelir/gider, bordro) | İsteğe bağlı | Uygulama işlevleri |
| Sağlık ve fitness → **Sağlık bilgileri** (raporlu günler, açık rızayla) | İsteğe bağlı | Uygulama işlevleri |
| Uygulama etkinliği → **Kullanıcının oluşturduğu diğer içerikler** (mesai/izin kayıtları, notlar) | Zorunlu | Uygulama işlevleri |
| Uygulama bilgileri ve performansı → **Kilitlenme günlükleri** | Zorunlu | Analiz (hataları bulmak) |
| Uygulama bilgileri ve performansı → **Teşhis** | Zorunlu | Analiz (hataları bulmak) |

İşaretlenmeyecekler: konum, kişiler, fotoğraf/video, ses, dosyalar, takvim, mesajlar, web'de gezinme, uygulama
etkileşimleri, arama geçmişi, yüklü uygulamalar, cihaz ya da diğer kimlikler (reklam kimliği yok), satın alma geçmişi.

> Not: Sentry'nin kendi "Play Data safety" rehberi, SDK'nın gönderdiği alanları listeler; formu doldururken bir kez
> karşılaştır (ör. cihaz kimliği gerekiyorsa "Cihaz veya diğer kimlikler → Analiz" eklenir).

---

## 2. Apple App Store → App Privacy

| Soru | Cevap |
|---|---|
| Bu uygulamadan veri topluyor musunuz? | **Evet** |
| Takip (tracking) için veri kullanılıyor mu? | **Hayır** (App Tracking Transparency istemi yok) |

**Data Linked to You** (kimliğe bağlı) — hepsinde amaç: **App Functionality**, takip: Hayır

| Kategori → tür | Açıklama |
|---|---|
| Contact Info → **Name** | Ad soyad |
| Contact Info → **Email Address** | Giriş e-postası |
| Identifiers → **User ID** | Hesap kimliği |
| Financial Info → **Other Financial Info** | Maaş, ücret, gelir/gider, bordro |
| Health & Fitness → **Health** | Raporlu günler (isteğe bağlı, açık rızayla) |
| User Content → **Other User Content** | Mesai/izin kayıtları, notlar |

**Data Not Linked to You** (kimliğe bağlı değil) — amaç: **App Functionality** (hata giderme), takip: Hayır

| Kategori → tür | Açıklama |
|---|---|
| Diagnostics → **Crash Data** | Sentry çökme raporları |
| Diagnostics → **Other Diagnostic Data** | Sentry hata raporları (cihaz modeli, işletim sistemi, sürüm) |

İşaretlenmeyecekler: Location, Sensitive Info, Contacts, Browsing/Search History, Usage Data, Purchases,
Device ID, Advertising Data, Photos/Videos, Audio.

**Privacy Policy URL:** `https://next-mesai.vercel.app/privacy` · **Support URL:** `https://next-mesai.vercel.app/support`
