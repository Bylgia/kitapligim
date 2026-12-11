# Test raporu

Sürüm: **1.0.0** · Doğrulama tarihi: **11 Aralık 2026**

## Ortam ve yöntem

- Node.js 22.15.1, Vite 8.4.2, Playwright 1.66.0, Microsoft Edge.
- `npm run build` ile `dist` üretildi.
- Dört Playwright senaryosu, Vite preview üzerinden **üretim dosyalarına** karşı çalıştırıldı.
- Testlerde geçici tarayıcı profilleri ve örnek kitaplar kullanıldı; kişisel tarayıcı kayıtlarına erişilmedi.

## Sonuç

**4 test başarılı, 0 başarısız.** Derleme başarılı.

## Canlı yayın doğrulaması

11 Aralık 2026 tarihinde [canlı Netlify sitesi](https://kitapligim-bylgia.netlify.app/) üzerinde aynı dört senaryo tekrar çalıştırıldı: **4 başarılı, 0 başarısız**. Site giriş yapmadan erişilebilir ve ana sayfa HTTP 200 yanıtı veriyor. Senaryolar yeni ve geçici tarayıcı profilleri kullanır; gerçek kullanıcı kayıtlarını değiştirmez.

| Senaryo | Doğrulanan davranış |
| --- | --- |
| Kitap işlemleri | Ekleme, listeleme, düzenleme, silme; arama, filtreleme ve yenileme sonrası kalıcılık |
| Puanlama ve önceki kayıtlar | Puan alanı olmayan üç eski kitabın açılması; isteğe bağlı kaydetme; 1-5 yıldız seçme, değiştirme, kaldırma; puanın yenileme sonrası korunması; Bitirdim dışındaki duruma geçince kaldırılması |
| Bozuk kayıt | Geçersiz LocalStorage verisinde hata gösterilmesi ve mevcut verinin üzerine yazılmaması |
| Yazma hatası | Depolama başarısızlığında hata gösterilmesi; başarı mesajı veya kaydedilmemiş kitap gösterilmemesi |

Mevcut senaryolar ayrıca raf sekmelerini, üst menüden forma odaklanmayı, 390 piksel mobil genişlikte yatay taşma olmamasını ve CRUD sırasında JavaScript çalışma hatası oluşmamasını kontrol eder.

Masaüstü ve mobil ekranlar görsel olarak incelendi; yıldız seçimi klavyeyle de denendi. Koyu tema ve kapak düzeni için [masaüstü](yeni-tasarim.png) ve [mobil](puanlama-mobil.png) örnekleri mevcuttur.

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
