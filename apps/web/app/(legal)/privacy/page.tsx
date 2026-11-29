import type { Metadata } from "next";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: `Gizlilik Politikası · ${LEGAL.app}` };

export default function PrivacyPage() {
  const L = LEGAL;
  return (
    <>
      <h1>Gizlilik Politikası ve KVKK Aydınlatma Metni</h1>
      <p>
        Bu metin, {L.app} mobil uygulaması ve web sitesi ({L.site}) üzerinden işlenen kişisel verileri, 6698 sayılı
        Kişisel Verilerin Korunması Kanunu (KVKK) m. 10 ve Aydınlatma Yükümlülüğü Tebliği kapsamında açıklar.
        Veri sorumlusu: <b>{L.owner}</b> ({L.email}).
      </p>

      <h2>Hangi verileri işliyoruz?</h2>
      <ul>
        <li>
          <b>Hesap bilgileri:</b> e-posta adresin ve görünen adın (istersen yalnızca adını yazabilirsin). <b>Google ile giriş</b>
          yaparsan Google bize e-posta adresini, adını ve profil fotoğrafının bağlantısını iletir; profil fotoğrafı bağlantısını
          kullanmıyoruz ve saklamadan sileriz. E-posta ve şifreyle
          giriş yapan hesaplarda şifre yalnızca geri çevrilemez biçimde (özetlenmiş) saklanır, kimse göremez.
        </li>
        <li><b>Çalışma kayıtları:</b> mesai saatleri, izin, devamsızlık ve resmi tatil kayıtları, notların, çalışma saatin ve vardiya bilgin.</li>
        <li><b>Raporlu gün kayıtları (sağlık verisi):</b> yalnızca açık rıza verirsen; aşağıda ayrıca anlatılıyor.</li>
        <li><b>Ücret ve finans bilgileri:</b> maaşın, saatlik ücret ve oranların, aylık hedefin, maaş günün, girdiğin gelir/gider kalemleri ve bordro bilgileri.</li>
        <li><b>Yönetici bağlantısı:</b> bir yöneticiyle bağlantı kurarsan bağlantı durumu.</li>
        <li>
          <b>Hata raporları:</b> uygulama çökerse ya da bir hata olursa hatanın teknik ayrıntısı, hangi ekranda olduğu, cihaz/tarayıcı
          modeli, işletim sistemi ve uygulama sürümü. Hata raporlarına kimliğin, e-postan, adın, IP adresin ve girdiğin kayıtlar
          (mesai, ücret, notlar) <b>eklenmez</b>.
        </li>
        <li><b>Onay kayıtları:</b> Kullanım Koşulları’nı hangi sürümde ve ne zaman kabul ettiğin, sağlık verisi için açık rızanın tarihi.</li>
      </ul>
      <p>
        Reklam, kullanım analizi veya takip aracı kullanmıyoruz (yalnızca yukarıdaki hata raporlaması var); konumunu, rehberini, fotoğraflarını ya da cihaz kimliklerini toplamıyoruz.
        Verilerini satmıyor, reklam amacıyla kimseyle paylaşmıyoruz.
      </p>

      <h2>Verileri nasıl topluyoruz?</h2>
      <p>
        Verilerin, uygulamaya ve web sitesine senin girdiğin bilgilerden ve Google ile giriş yaptığında Google’ın bize
        ilettiği hesap bilgilerinden, elektronik ortamda otomatik yollarla toplanır.
      </p>

      <h2>Cihazında kalan veriler</h2>
      <p>
        Uygulamanın hızlı açılması için son verilerinin bir kopyası, tema ve hatırlatıcı tercihlerin ve kurulan
        hatırlatma bildirimleri yalnızca telefonunda/tarayıcında saklanır. Çıkış yapınca ya da uygulamayı silince kaldırılır.
      </p>

      <h2>Neden işliyoruz? (amaç ve hukuki sebep)</h2>
      <ul>
        <li>Hesabını oluşturmak, girişini sağlamak ve kayıtlarını cihazların arasında eşitlemek,</li>
        <li>mesai, kazanç, hedef ve raporlarını hesaplayıp göstermek,</li>
        <li>destek taleplerine yanıt vermek, hizmetin güvenliğini sağlamak ve hataları tespit edip düzeltmek.</li>
      </ul>
      <p>
        Bu işleme, KVKK m. 5/2-c (bir sözleşmenin kurulması veya ifası: uygulamayı kullanman) ve m. 5/2-f (meşru menfaat:
        hizmetin güvenliği) hukuki sebeplerine dayanır; hata raporları da meşru menfaate (hizmetin çalışır durumda tutulması) dayanır. Verilerin yalnızca bu amaçlar için kullanılır.
      </p>

      <h2>Raporlu günler (sağlık verisi) ve açık rıza</h2>
      <p>
        “Raporlu” gün kaydı, KVKK m. 6’ya göre özel nitelikli kişisel veri (sağlık verisi) sayılabilir. Bu yüzden ilk
        raporlu kaydını eklerken senden <b>ayrı ve isteğe bağlı açık rıza</b> istenir; rızanın tarihi saklanır.
        Rıza vermezsen raporlu kayıt eklenmez, uygulamanın geri kalanını kullanmaya devam edersin.
      </p>
      <ul>
        <li>Yalnızca o günün “raporlu” olduğu tutulur; hastalık, tanı ya da rapor belgesi tutulmaz.</li>
        <li>Raporlu günler yalnızca mesai ve maaş hesaplamaların için kullanılır.</li>
        <li>Bir yöneticiye bağlıysan raporlu günlerinin tarihini ve türünü o yönetici de görür.</li>
        <li>
          Rızanı istediğin zaman <b>Ayarlar → Hesap → Raporlu gün kaydı</b> anahtarından geri çekebilirsin; o anda tüm raporlu
          kayıtların kalıcı olarak silinir.
        </li>
        <li>Notlarına sağlık bilgisi yazmamanı öneririz.</li>
      </ul>

      <h2>Yönetici paneli</h2>
      <p>
        Bir yöneticinin davetini kabul edersen o yönetici yalnızca <b>adını</b> ve <b>mesai, izin, raporlu, devamsızlık ve
        tatil kayıtlarının tarih, tür ve saatlerini</b> görebilir. <b>Notların</b>, maaşın, ücretlerin, hedefin ve gelir/gider
        bilgilerin yöneticiye <b>hiçbir zaman</b> gösterilmez. Bağlantıyı istediğin zaman Ayarlar → Yönetici bölümünden kaldırabilirsin.
      </p>

      <h2>Kimlerle paylaşılıyor? (hizmet sağlayıcılar ve yurt dışına aktarım)</h2>
      <p>Verilerin yalnızca hizmeti sunmak için, bizim adımıza çalışan şu sağlayıcılarda işlenir:</p>
      <ul>
        <li><b>Supabase</b>: veritabanı ve kimlik doğrulama ({L.dataRegion}),</li>
        <li><b>Vercel</b>: web sitesinin barındırılması,</li>
        <li><b>Google</b>: Google ile giriş ve hesap e-postalarının (ör. şifre sıfırlama) gönderilmesi,</li>
        <li><b>Expo</b>: mobil uygulama güncellemelerinin dağıtımı,</li>
        <li><b>Sentry</b>: hata raporlama (Avrupa Birliği / Almanya bölgesi).</li>
      </ul>
      <p>
        Bu sağlayıcıların sunucuları Türkiye dışında bulunduğundan verilerin yurt dışına aktarılır. Sağlayıcılar verilerini
        yalnızca hizmeti sunmak için işler; tüm bağlantılar şifrelidir (HTTPS/TLS). Bunların dışında verilerin, yasal bir
        zorunluluk olmadıkça kimseyle paylaşılmaz.
      </p>

      <h2>Ne kadar süre saklıyoruz?</h2>
      <p>
        Verilerin hesabın açık olduğu sürece saklanır. Hesabını sildiğinde tüm kayıtların (çalışma, ücret, gelir/gider,
        bordro, bağlantılar, onay kayıtları) <b>hemen ve kalıcı olarak</b> silinir. Sağlayıcının teknik yedeklerinde kısa bir süre daha
        bulunabilir; bu yedekler süresi dolunca otomatik olarak silinir. Hata raporları kimliğine bağlı tutulmaz ve en fazla
        90 gün sonra otomatik olarak silinir.
      </p>

      <h2>Hesabını ve verilerini silme</h2>
      <p>
        Uygulamada <b>Ayarlar → Hesap → Hesabımı sil</b> ile tüm verilerini kalıcı olarak silebilirsin. Uygulamaya
        erişemiyorsan <a href="/delete-account">hesap silme sayfasındaki</a> adımları izleyebilirsin. Silmeden önce
        Ayarlar → Yedekle ve geri yükle bölümünden verilerini dışa aktarabilirsin.
      </p>

      <h2>Hakların (KVKK m. 11)</h2>
      <p>
        Kişisel verilerinin işlenip işlenmediğini öğrenme, bilgi talep etme, amacını öğrenme, aktarıldığı kişileri bilme,
        eksik/yanlış ise düzeltilmesini, silinmesini isteme, itiraz etme ve zarara uğradıysan giderilmesini talep etme
        haklarına sahipsin. Taleplerini {L.email} adresine iletebilirsin; en geç 30 gün içinde yanıtlanır.
      </p>

      <h2>Çocuklar</h2>
      <p>Uygulama çalışanlara yöneliktir; 16 yaşından küçüklere yönelik değildir ve onlardan bilerek veri toplanmaz.</p>

      <h2>Değişiklikler</h2>
      <p>Bu metni güncellediğimizde sayfanın altındaki tarih değişir.</p>
    </>
  );
}
