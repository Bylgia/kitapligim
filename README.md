# Kitaplığım

React ve JavaScript ile geliştirilmiş kişisel kitap takip uygulaması. Kitaplarınızı ekleyin, okuma durumlarını takip edin ve bitirdiğiniz kitapları puanlayın.


Canlı uygulama: **[kitapligim-bylgia.netlify.app](https://kitapligim-bylgia.netlify.app/)**

![Kitaplığım masaüstü görünümü](docs/yeni-tasarim.png)

## Özellikler

- Kitap adı, yazar ve okuma durumuyla kitap ekleme.
- Kitapları listeleme, bilgilerini güncelleme ve silme.
- **Okuyacağım**, **Okuyorum**, **Bitirdim** durumları ve raf sekmeleri.
- Kitap/yazar adına göre arama ve okuma durumuna göre filtreleme.
- Bitirilen kitaplara isteğe bağlı **1-5 yıldız** verme; puanı değiştirme veya kaldırma.
- Kitap sayıları, mobil ekranlara uyum ve klavyeyle kullanım.
- LocalStorage ile sayfa yenilendikten sonra da kayıtların korunması.
- Kitap adı ve yazara göre Open Library'den otomatik kapak bulma; eski kitaplarda da çalışır.
- Kapak önbelleği, servis/görsel hatasında çizimle devam etme ve yeniden arama.
- Bozuk kayıt veya depolama hatasında anlaşılır hata mesajları.

## Kullanılan teknolojiler

| Teknoloji | Kullanım |
| --- | --- |
| React 19 | Bileşenler, form ve durum yönetimi |
| JavaScript | CRUD, doğrulama, arama ve filtreleme |
| Pure CSS | Koyu tema, kitap kapakları ve responsive düzen |
| Vite 8 | Geliştirme sunucusu ve üretim derlemesi |
| LocalStorage | Tarayıcıda kalıcı kayıt |
| Open Library API | Kitap kapağı arama ve görseller |
| Playwright | Gerçek tarayıcıda işlev testleri |

Arayüz [Letterboxd](https://letterboxd.com/) sitesinin koyu teması ve kapak odaklı düzeninden ilham alır. Gerçek kapaklar [Open Library](https://openlibrary.org/) üzerinden yüklenir; bulunamazsa veya servis çalışmazsa projeye ait CSS kapak çizimi kullanılır. Kapak farklı bir baskıya veya dile ait olabilir; belirli bir ISBN/baskı seçimi yapılmaz.

## Kurulum ve çalıştırma

Node.js **20.19+ veya 22.12+** ve npm gerekir. Proje Node.js 22.15.1 ile doğrulandı; `.nvmrc` ve Netlify ayarları Node 22 kullanır.

Projeyi indirin, klasörü editörünüzde açın ve terminali `package.json` dosyasının bulunduğu klasörde çalıştırın:

```sh
npm ci
npm run dev
```

Terminalde yazan yerel adresi tarayıcıda açın. Sunucuyu durdurmak için `Ctrl+C` kullanın.

## Kullanım

1. Kitap adı, yazar ve okuma durumunu yazıp **Kitaplığıma ekle** düğmesine basın.
2. Raf sekmelerini, aramayı ve durum filtresini kullanarak kitapları listeleyin.
3. **Düzenle** ile kitabı güncelleyin. **Bitirdim** durumunu seçtiğinizde yıldız puanı verebilirsiniz.
4. **Değişiklikleri kaydet** ile kaydedin; **Sil** ile kitabı kaldırın.

Ayrıntılar: [Kullanım kılavuzu](docs/kullanim-kilavuzu.md).

## Proje yapısı

```text
public/                Site simgesi
src/
  Components/          BookForm ve BookCard bileşenleri
  Pages/               Kitaplık ekranı ve kitap işlemleri
  Interfaces/          JSDoc kitap veri açıklaması ve okuma durumları
  services/            Kapak araması, istek kuyruğu ve önbellek
  main.jsx             React başlangıç noktası
  styles.css           Tasarım ve mobil görünüm
tests/                 Playwright tarayıcı senaryoları
scripts/               Gerçek kapaklarla ekran görüntüsü hazırlığı
docs/                  Kullanım kılavuzu, test raporu ve ekran görüntüleri
netlify.toml           Yayın ayarları
```

JavaScript kullanıldığı için Interfaces klasöründe TypeScript arayüzü yerine JSDoc veri açıklaması bulunur.

## Testler

```sh
npx playwright install chromium
npm test
```

Microsoft Edge kurulu bir Windows bilgisayarda, Chromium indirmeden PowerShell üzerinden:

```powershell
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm test
```

Üretim paketini test etmek için önce build alın. PowerShell üzerinde:

```powershell
npm run build
$env:TEST_PREVIEW = "1"
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm test
```

Son doğrulama ve kapsam: [Test raporu](docs/test-raporu.md).

1.1.0 sürümünde CRUD ve kapak davranışlarını kapsayan 11 tarayıcı testi bulunur. Kapak testleri dış servis yanıtlarını kontrol ederek başarı, sonuç bulunamaması, yanlış eşleşme, ağ/HTTP hatası, görsel hatası, önbellek ve istek birleştirme durumlarını doğrular. Gerçek servis ayrıca ekran görüntüleri hazırlanırken kontrol edilir. Canlı siteyi ayrı bir tarayıcı profiliyle test etmek için:

```powershell
$env:TEST_BASE_URL = "https://kitapligim-bylgia.netlify.app"
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm test
```

## Üretim derlemesi ve yayın

```sh
npm run build
npm run preview
```

Yayın dosyaları `dist/` klasörüne çıkar. Preview adresi terminalde görünür.

Netlify ayarları `netlify.toml` içinde hazırdır: build komutu `npm run build`, yayın klasörü `dist`, Node.js sürümü `22`. Depo bağlandıktan sonra Netlify bu dosyayı kullanabilir. Alternatif olarak yalnızca `dist` içeriği manuel yayınlanabilir.

Mevcut site Netlify CLI ile yayımlanmıştır. GitHub'a push yapmak otomatik yayın başlatmaz. Yetkili hesapta projeyi Netlify'a bağlayıp `npx netlify-cli deploy --prod` ile yeniden yayımlayabilirsiniz. Bu projedeki `dist` ve `.netlify` klasörleri Git'e dahil edilmez.

Kaynak: [Netlify Vite yayın rehberi](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/).

## Ekran görüntüleri

- [Masaüstü kitaplık](docs/yeni-tasarim.png)
- [Puanlama ve düzenleme](docs/puanlama-ekrani.png)
- [Mobil görünüm](docs/puanlama-mobil.png)

Ekran görüntüleri örnek kitaplarla alınmıştır. Uygulama ilk açıldığında boş bir kitaplık gösterir.

Görüntüleri yeniden oluşturmak için önce uygulamayı çalıştırın; ardından ayrı terminalde `npm run screenshots` kullanın. Edge için `PLAYWRIGHT_CHANNEL=msedge`, canlı site için `SCREENSHOT_BASE_URL=https://kitapligim-bylgia.netlify.app` ayarlanabilir. Bu komut geçici tarayıcı profili ve örnek veriler kullanır; kişisel kayıtları değiştirmez.

## İnternetten kitap kapakları

Kitap eklendiğinde veya eski bir kitap görüntülendiğinde başlık ve yazarla Open Library Search API sorgulanır. Türkçe baskılar tercih edilir. Başlıkla eşleşmeyen sonuçlar kullanılmaz. Bulunan görsel doğrudan Open Library Covers API üzerinden gösterilir. Kapak bulunması, baskı ve dil doğruluğu katalog kapsamına bağlıdır.

Başarılı aramalar 7 gün, sonuç bulunamayan aramalar 1 gün önbelleğe alınır. En fazla 100 kayıt tutulur. Aynı kitabın eşzamanlı aramaları birleştirilir; farklı aramalar yaklaşık saniyede bir olacak şekilde sıraya alınır. Arama 8 saniye, görsel yükleme 10 saniye ile sınırlandırılmıştır. Hata durumunda kitap işlemleri kullanılmaya devam eder; **Kapağı yeniden ara** ile tekrar denenebilir.

Kapak bilgileri `kitapligim.covers.v1` anahtarında, kitaplar ve puanlar ise ayrı `kitapligim.books.v1` anahtarında tutulur. Kitap adı veya yazar değişince yeni kapak aranır. API'ye yalnızca aranan kitap adı ve yazar gönderilir; okuma durumu ve puan gönderilmez. API anahtarı veya backend gerekmez.

Kaynaklar: [Search API](https://openlibrary.org/dev/docs/api/search), [Covers API](https://openlibrary.org/dev/docs/api/covers), [kullanım ve istek sınırları](https://openlibrary.org/developers/api).

## Veri ve kapsam

Kayıtlar kullanılan tarayıcıya ve site adresine özeldir; cihazlar arasında eşitlenmez. Yerel adreste eklenen kitaplar canlı siteye otomatik aktarılmaz. Tarayıcı verileri temizlenirse kitap kayıtları kaybolabilir. Hesap sistemi, backend ve kullanıcı tarafından kapak yükleme özelliği bulunmaz. Dış API yalnızca kapak bulmak ve göstermek için kullanılır.

Puan isteğe bağlıdır. Kitap Bitirdim dışındaki bir duruma kaydedilirse puanı kaldırılır. Önceden oluşturulmuş puansız kitaplar desteklenir. Bozuk kayıt tespit edilirse mevcut verinin üzerine yazılmaz.

## Yönerge karşılıkları

| İstenen | Projedeki karşılık |
| --- | --- |
| JavaScript kütüphanesi | React |
| CSS kullanımı | Pure CSS |
| Ekleme | Kitap ekleme formu |
| Listeleme | Kitap rafı |
| Güncelleme | Kitap bilgileri ve okuma durumu |
| Silme | Kitap kartındaki Sil işlemi |
| Ekran görüntüsü | docs klasöründeki PNG dosyaları |
| Public GitHub | [Bylgia/kitapligim](https://github.com/Bylgia/kitapligim) |
| Canlı yayın | [Kitaplığım · Netlify](https://kitapligim-bylgia.netlify.app/) |

Arama, filtreleme, yıldız puanlama ve internetten kapak bulma yönergeye ek özelliklerdir.
