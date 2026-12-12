# Test raporu

Sürüm: **1.1.0** · Doğrulama tarihi: **12 Aralık 2026**

## Ortam ve yöntem

- Node.js 22.15.1, Vite 8.4.2, Playwright 1.66.0, Microsoft Edge.
- `npm run build` ile `dist` üretildi.
- 11 Playwright senaryosu, Vite preview üzerinden **üretim dosyalarına** karşı çalıştırıldı. Dış API/görsel yanıtları testlerde kontrollü taklitlerle doğrulandı; gerçek kapak servisi ayrıca tarayıcıda sınandı.
- Testlerde geçici tarayıcı profilleri ve örnek kitaplar kullanıldı; kişisel tarayıcı kayıtlarına erişilmedi.

## Sonuç

**11 test başarılı, 0 başarısız.** Derleme başarılı.

## Canlı yayın doğrulaması

12 Aralık 2026 tarihinde [canlı Netlify sitesi](https://kitapligim-bylgia.netlify.app/) üzerinde 1.1.0 sürümünün 11 senaryosu tekrar çalıştırıldı: **11 başarılı, 0 başarısız**. Site giriş yapmadan açılıyor. Kapak hata senaryolarında dış yanıtlar taklit edildi; gerçek Open Library araması ve görselleri ayrıca canlı sitede ekran görüntüleri hazırlanırken kontrol edildi. Senaryolar geçici tarayıcı profilleri kullanır; gerçek kullanıcı kayıtlarını değiştirmez.

| Senaryo | Doğrulanan davranış |
| --- | --- |
| Kitap işlemleri | Ekleme, listeleme, düzenleme, silme; arama, filtreleme ve yenileme sonrası kalıcılık |
| Puanlama ve önceki kayıtlar | Puan alanı olmayan üç eski kitabın açılması; isteğe bağlı kaydetme; 1-5 yıldız seçme, değiştirme, kaldırma; puanın yenileme sonrası korunması; Bitirdim dışındaki duruma geçince kaldırılması |
| Bozuk kayıt | Geçersiz LocalStorage verisinde hata gösterilmesi ve mevcut verinin üzerine yazılmaması |
| Yazma hatası | Depolama başarısızlığında hata gösterilmesi; başarı mesajı veya kaydedilmemiş kitap gösterilmemesi |
| Kapak bulma ve önbellek | Eski kitapta kapak bulunması, yenilemede önbellekten açılması, ad değişince yeni arama; bozuk önbelleğe rağmen kitapların açılması |
| Katalog eşleşmesi | Sonuç yokken ve başka başlıklı kitap döndüğünde görsel gösterilmemesi |
| Servis hataları | HTTP 503 ve çevrimdışı hatasında çizimle devam etme, yeniden aramayla toparlanma |
| Görsel hatası | 404 kapak adresinde kırık resim yerine çizim; puanlamanın çalışmaya devam etmesi |
| İstek sırası | Aynı iki kitap için tek arama; farklı kitap aramalarının en az 1 saniye arayla başlaması |

Mevcut senaryolar ayrıca raf sekmelerini, üst menüden forma odaklanmayı, 390 piksel mobil genişlikte yatay taşma olmamasını ve CRUD sırasında JavaScript çalışma hatası oluşmamasını kontrol eder.

Masaüstü ve mobil ekranlar görsel olarak incelendi; yıldız seçimi klavyeyle de denendi. Koyu tema ve kapak düzeni için [masaüstü](yeni-tasarim.png) ve [mobil](puanlama-mobil.png) örnekleri mevcuttur.

Gerçek servisle yerel tarayıcı doğrulamasında 8 örnek kitaptan 7'sinin kapağı yüklendi; Satranç için katalogda görsel bulunamadı ve çizim gösterildi. Bu, tüm kitaplarda kapak bulunacağı anlamına gelmez. Gerçek kapaklar doğrudan Open Library üzerinden yüklendi; test görselleri teslim ekranlarında kullanılmadı.

## Tekrar çalıştırma

Microsoft Edge kurulu Windows / PowerShell:

```powershell
npm ci
npm run build
$env:TEST_PREVIEW = "1"
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm test
```

Playwright Chromium kullanmak için önce `npx playwright install chromium` çalıştırın ve `PLAYWRIGHT_CHANNEL` değişkenini ayarlamayın. Geliştirme sunucusuna karşı test için `TEST_PREVIEW` değişkenini ayarlamayın.

## Sınırlar

Bu doğrulama Edge/Chromium ile yerel üretim önizlemesinde ve canlı Netlify adresinde yapıldı. Firefox ve Safari bu raporda doğrulanmış sayılmaz.
