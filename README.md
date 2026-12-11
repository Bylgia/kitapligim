# Kitaplığım

React ve JavaScript ile geliştirilmiş kişisel kitap takip uygulaması. Kitaplarınızı ekleyin, okuma durumlarını takip edin ve bitirdiğiniz kitapları puanlayın.

Software Persona staj programı · Web Geliştirme / JavaScript projesi.

Kaynak kod: [GitHub · Bylgia/kitapligim](https://github.com/Bylgia/kitapligim)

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
- Bozuk kayıt veya depolama hatasında anlaşılır hata mesajları.

## Kullanılan teknolojiler

| Teknoloji | Kullanım |
| --- | --- |
| React 19 | Bileşenler, form ve durum yönetimi |
| JavaScript | CRUD, doğrulama, arama ve filtreleme |
| Pure CSS | Koyu tema, kitap kapakları ve responsive düzen |
| Vite 8 | Geliştirme sunucusu ve üretim derlemesi |
| LocalStorage | Tarayıcıda kalıcı kayıt |
| Playwright | Gerçek tarayıcıda işlev testleri |

Arayüz [Letterboxd](https://letterboxd.com/) sitesinin koyu teması ve kapak odaklı düzeninden ilham alır. Marka işareti ve CSS ile çizilen kapaklar bu projeye aittir. Kapaklar gerçek yayıncı kapakları değildir.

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
  main.jsx             React başlangıç noktası
  styles.css           Tasarım ve mobil görünüm
tests/                 Playwright tarayıcı senaryoları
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

11 Aralık 2026: dört test hem yerel üretim paketinde hem de canlı Netlify adresinde başarılı oldu. Canlı siteyi ayrı bir tarayıcı profiliyle test etmek için:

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

## Veri ve kapsam

Kayıtlar kullanılan tarayıcıya ve site adresine özeldir; cihazlar arasında eşitlenmez. Yerel adreste eklenen kitaplar canlı siteye otomatik aktarılmaz. Tarayıcı verileri temizlenirse kitap kayıtları kaybolabilir. Hesap sistemi, backend, dış kitap API'si ve kapak yükleme özelliği bulunmaz.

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

Arama, filtreleme ve yıldız puanlama yönergeye ek özelliklerdir.
