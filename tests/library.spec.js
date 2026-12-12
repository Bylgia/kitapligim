import { test, expect } from '@playwright/test';

// CRUD testleri dış servise bağımlı değil; gerçek kapak entegrasyonu ayrı doğrulanır.
test.beforeEach(async ({ page }) => {
  await page.route('https://openlibrary.org/search.json**', (route) => route.fulfill({ json: { docs: [] } }));
});

test('kitap ekleme, düzenleme, arama, filtre, kalıcılık ve silme', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByText('İlk kitabına yer aç.')).toBeVisible();
  await page.getByLabel('Kitap adı', { exact: true }).fill('Küçük Prens');
  await page.getByLabel('Yazar', { exact: true }).fill('Antoine de Saint-Exupéry');
  await page.getByLabel('Okuma durumu', { exact: true }).selectOption('reading');
  await page.getByRole('button', { name: 'Kitaplığıma ekle' }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole('article')).toContainText('Küçük Prens');
  await page.getByRole('button', { name: 'Küçük Prens kitabını düzenle' }).click();
  await page.getByLabel('Kitap adı', { exact: true }).fill('Küçük Prens · Yeniden');
  await page.getByLabel('Okuma durumu', { exact: true }).selectOption('finished');
  await page.getByRole('radio', { name: '4 yıldız', exact: true }).check();
  await page.getByRole('button', { name: 'Değişiklikleri kaydet' }).click();
  await expect(page.getByRole('article')).toContainText('Bitirdim');
  await page.reload();
  await expect(page.getByRole('article').getByLabel('5 üzerinden 4 yıldız')).toBeVisible();
  await page.getByLabel('Duruma göre filtrele').selectOption('reading');
  await expect(page.getByRole('article')).toHaveCount(0);
  await page.getByLabel('Duruma göre filtrele').selectOption('finished');
  await page.getByLabel('Kitap veya yazar ara').fill('ANTOİNE');
  await expect(page.getByRole('article')).toHaveCount(1);
  await page.getByLabel('Kitap veya yazar ara').fill('eşleşmeyen');
  await expect(page.getByRole('article')).toHaveCount(0);
  await page.getByLabel('Kitap veya yazar ara').fill('');
  await page.screenshot({ path: 'docs/ekran-goruntusu.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('article')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: 'docs/mobil-ekran-goruntusu.png', fullPage: true });
  await page.getByRole('button', { name: 'Küçük Prens · Yeniden kitabını sil' }).click();
  await expect(page.getByRole('article')).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('İlk kitabına yer aç.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('eski üç kitap korunur; isteğe bağlı puan değiştirilebilir ve kaldırılabilir', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('kitapligim.books.v1', JSON.stringify([
    { id: 'old-1', title: 'Birinci Kitap', author: 'Birinci Yazar', status: 'finished' },
    { id: 'old-2', title: 'İkinci Kitap', author: 'İkinci Yazar', status: 'reading' },
    { id: 'old-3', title: 'Üçüncü Kitap', author: 'Üçüncü Yazar', status: 'planned' },
  ])));
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kitaplığım');
  await expect(page.getByRole('article')).toHaveCount(3);
  await page.getByRole('button', { name: 'Okuyorum 1', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article')).toContainText('İkinci Kitap');
  await page.getByRole('button', { name: 'Tüm kitaplar 3', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(3);
  await page.getByRole('navigation', { name: 'Ana menü' }).getByRole('button', { name: 'Kitap ekle' }).click();
  await expect(page.getByLabel('Kitap adı', { exact: true })).toBeFocused();
  await expect(page.getByRole('article').filter({ hasText: 'Birinci Kitap' })).toContainText('Puanlanmadı');
  await page.getByRole('button', { name: 'Birinci Kitap kitabını düzenle' }).click();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Değişiklikleri kaydet' }).click();
  await expect(page.getByRole('article').filter({ hasText: 'Birinci Kitap' })).toContainText('Puanlanmadı');
  await page.getByRole('button', { name: 'Birinci Kitap kitabını düzenle' }).click();
  await page.getByRole('radio', { name: '5 yıldız', exact: true }).check();
  await page.getByRole('button', { name: 'Değişiklikleri kaydet' }).click();
  await page.reload();
  await expect(page.getByLabel('5 üzerinden 5 yıldız')).toBeVisible();
  await page.getByRole('button', { name: 'Birinci Kitap kitabını düzenle' }).click();
  await expect(page.getByRole('radio', { name: '5 yıldız', exact: true })).toBeChecked();
  await page.getByRole('radio', { name: '2 yıldız', exact: true }).check();
  await page.getByRole('button', { name: 'Değişiklikleri kaydet' }).click();
  await expect(page.getByLabel('5 üzerinden 2 yıldız')).toBeVisible();
  await page.getByRole('button', { name: 'Birinci Kitap kitabını düzenle' }).click();
  await page.getByRole('button', { name: 'Puanı kaldır' }).click();
  await page.getByRole('button', { name: 'Değişiklikleri kaydet' }).click();
  await page.reload();
  await expect(page.getByRole('article').filter({ hasText: 'Birinci Kitap' })).toContainText('Puanlanmadı');
  await page.getByRole('button', { name: 'Birinci Kitap kitabını düzenle' }).click();
  await page.getByRole('radio', { name: '3 yıldız', exact: true }).check();
  await page.getByLabel('Okuma durumu', { exact: true }).selectOption('reading');
  await expect(page.getByRole('radio')).toHaveCount(0);
  await page.getByRole('button', { name: 'Değişiklikleri kaydet' }).click();
  await page.reload();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('kitapligim.books.v1')));
  expect(saved).toHaveLength(3);
  expect(saved[0]).toMatchObject({ id: 'old-1', status: 'reading', rating: null });
  expect(saved[1]).toMatchObject({ id: 'old-2', title: 'İkinci Kitap', status: 'reading' });
  expect(saved[2]).toMatchObject({ id: 'old-3', title: 'Üçüncü Kitap', status: 'planned' });
});

test('bozuk kayıt korunur ve kullanıcıya hata gösterilir', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kitapligim.books.v1', '{bozuk-json'));
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('Verilerin üzerine yazılmadı');
  await page.getByLabel('Kitap adı', { exact: true }).fill('Deneme');
  await page.getByLabel('Yazar', { exact: true }).fill('Yazar');
  await page.getByRole('button', { name: 'Kitaplığıma ekle' }).click();
  expect(await page.evaluate(() => localStorage.getItem('kitapligim.books.v1'))).toBe('{bozuk-json');
  await expect(page.getByRole('article')).toHaveCount(0);
});

test('depolama başarısızsa ekleme başarılı gösterilmez', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Dolu', 'QuotaExceededError'); };
  });
  await page.goto('/');
  await page.getByLabel('Kitap adı', { exact: true }).fill('Deneme');
  await page.getByLabel('Yazar', { exact: true }).fill('Yazar');
  await page.getByRole('button', { name: 'Kitaplığıma ekle' }).click();
  await expect(page.getByRole('alert')).toContainText('Değişiklik kaydedilemedi');
  await expect(page.getByRole('article')).toHaveCount(0);
  await expect(page.getByLabel('Kitap adı', { exact: true })).toHaveValue('Deneme');
});
