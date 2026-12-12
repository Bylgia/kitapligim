import { chromium } from '@playwright/test';
import { copyFile } from 'node:fs/promises';

// Tamamen ayrı tarayıcı profili: kişisel kitaplara dokunmadan gerçek servisle örnek ekranlar.
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  async function capture(path) {
    const viewport = page.viewportSize();
    // Barındırma rozetinin tam sayfa görüntüsünde kitapların üzerine gelmemesi için
    // tüm içeriği ve alt boşluğu aynı viewport içinde gösteriyoruz; rozeti gizlemiyoruz.
    const height = await page.evaluate(() => document.documentElement.scrollHeight + 90);
    await page.setViewportSize({ width: viewport.width, height: Math.max(viewport.height, height) });
    await page.screenshot({ path, fullPage: true, animations: 'disabled' });
    await page.setViewportSize(viewport);
  }
  const baseURL = process.env.SCREENSHOT_BASE_URL || 'http://127.0.0.1:5173';
  await page.goto(baseURL);
  await page.evaluate(() => {
    const samples = [
      ['Küçük Prens', 'Antoine de Saint-Exupéry', 'finished', 4],
      ['Satranç', 'Stefan Zweig', 'finished', 5],
      ['Dönüşüm', 'Franz Kafka', 'reading', null],
      ['Kendine Ait Bir Oda', 'Virginia Woolf', 'planned', null],
      ['1984', 'George Orwell', 'finished', 5],
      ['Animal Farm', 'George Orwell', 'planned', null],
      ['Beyaz Geceler', 'Fyodor Dostoyevski', 'finished', 4],
      ['Fahrenheit 451', 'Ray Bradbury', 'planned', null],
    ];
    localStorage.setItem('kitapligim.books.v1', JSON.stringify(samples.map(([title, author, status, rating], index) =>
      ({ id: `sample-${index}`, title, author, status, rating }))));
  });
  await page.reload();
  await page.waitForFunction(() => ![...document.querySelectorAll('.cover-status')]
    .some((element) => element.textContent.includes('aranıyor')), null, { timeout: 120000 });
  const loaded = await page.locator('.cover-photo.is-loaded').count();
  console.log(JSON.stringify({ baseURL, realCovers: loaded, fallbackCovers: 8 - loaded }));
  console.log(await page.locator('.book-card').evaluateAll((cards) => cards.map((card) => ({
    title: card.querySelector('h3').textContent,
    image: card.querySelector('img')?.getAttribute('src') ?? null,
    status: card.querySelector('.cover-status')?.textContent ?? 'loaded',
  }))));
  if (loaded === 0) throw new Error('Gerçek kapaklar doğrulanamadı; ekran görüntüleri güncellenmedi.');
  await page.mouse.move(0, 0);
  await capture('docs/yeni-tasarim.png');
  await copyFile('docs/yeni-tasarim.png', 'docs/ekran-goruntusu.png');
  await page.setViewportSize({ width: 390, height: 844 });
  if (!await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)) throw new Error('Mobil taşma');
  await capture('docs/mobil-ekran-goruntusu.png');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: 'Küçük Prens kitabını düzenle' }).click();
  await page.getByRole('heading', { level: 1 }).click();
  await capture('docs/puanlama-ekrani.png');
  await page.setViewportSize({ width: 390, height: 844 });
  await capture('docs/puanlama-mobil.png');
} finally {
  await browser.close();
}
