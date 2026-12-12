import { test, expect } from '@playwright/test';

const imageURL = 'https://covers.openlibrary.org/**';
const searchURL = 'https://openlibrary.org/search.json**';
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="#305040"/><text x="20" y="90" fill="white" font-size="24">Book cover</text></svg>';
const oldBook = { id: 'old', title: '1984', author: 'George Orwell', status: 'finished', rating: 4 };

async function seed(page, books = [oldBook]) {
  await page.goto('/');
  await page.evaluate((values) => {
    localStorage.setItem('kitapligim.books.v1', JSON.stringify(values));
  }, books);
  await page.reload();
}

test.beforeEach(async ({ page }) => {
  await page.route(imageURL, (route) => route.fulfill({ contentType: 'image/svg+xml', body: svg }));
});

test('eski kitapta kapak bulunur, önbellekten açılır ve ad değişince yeniden aranır', async ({ page }) => {
  let searches = 0;
  await page.route(searchURL, (route) => {
    searches += 1;
    const params = new URL(route.request().url()).searchParams;
    expect(params.get('author')).toBe('George Orwell');
    const title = params.get('title');
    return route.fulfill({ json: { docs: [{ title, cover_i: title === '1984' ? 123 : 456 }] } });
  });
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('kitapligim.covers.v1', '{bozuk-cache'));
  await seed(page);
  const photo = page.getByRole('img', { name: '1984 kitap kapağı' });
  await expect(photo).toHaveClass(/is-loaded/);
  await expect(photo).toHaveAttribute('src', /\/123-M\.jpg\?default=false$/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kitapligim.books.v1')))).toEqual([oldBook]);
  await page.reload();
  await expect(page.getByRole('img', { name: '1984 kitap kapağı' })).toHaveClass(/is-loaded/);
  expect(searches).toBe(1);
  await page.getByRole('button', { name: '1984 kitabını düzenle' }).click();
  await page.getByLabel('Kitap adı', { exact: true }).fill('Animal Farm');
  await page.getByRole('button', { name: 'Değişiklikleri kaydet' }).click();
  await expect(page.getByRole('img', { name: 'Animal Farm kitap kapağı' })).toHaveAttribute('src', /\/456-M\.jpg/);
  await expect(page.getByRole('img', { name: 'Animal Farm kitap kapağı' })).toHaveClass(/is-loaded/);
  expect(searches).toBe(2);
});

for (const [name, docs] of [
  ['sonuç bulunamazsa', []],
  ['başka bir kitabın sonucu gelirse', [{ title: 'Unrelated title', cover_i: 123 }]],
]) {
  test(`${name} çizim kalır ve kitaplar korunur`, async ({ page }) => {
    await page.route(searchURL, (route) => route.fulfill({ json: { docs } }));
    await seed(page);
    await expect(page.getByText('Kapak bulunamadı', { exact: true })).toBeVisible();
    await expect(page.getByRole('img')).toHaveCount(0);
    await expect(page.getByRole('article')).toContainText('1984');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kitapligim.books.v1')))).toEqual([oldBook]);
  });
}

for (const failure of ['http', 'offline']) {
  test(`${failure} hatasında kitap kullanılabilir; yeniden arama düzelir`, async ({ page }) => {
    let attempts = 0;
    await page.route(searchURL, (route) => {
      attempts += 1;
      if (attempts === 1) return failure === 'offline'
        ? route.abort('internetdisconnected') : route.fulfill({ status: 503, body: 'Unavailable' });
      return route.fulfill({ json: { docs: [{ title: '1984', cover_i: 123 }] } });
    });
    await seed(page);
    await expect(page.getByText('Kapak yüklenemedi', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: '1984 kitabını düzenle' })).toBeEnabled();
    await page.getByRole('button', { name: '1984 kapağını yeniden ara' }).click();
    await expect(page.getByRole('img', { name: '1984 kitap kapağı' })).toHaveClass(/is-loaded/);
    expect(attempts).toBe(2);
  });
}

test('görsel adresi 404 dönerse kırık resim yerine çizim gösterilir', async ({ page }) => {
  await page.route(searchURL, (route) => route.fulfill({ json: { docs: [{ title: '1984', cover_i: 123 }] } }));
  await page.route(imageURL, (route) => route.fulfill({ status: 404, body: '' }));
  await seed(page);
  await expect(page.getByText('Kapak yüklenemedi', { exact: true })).toBeVisible();
  await expect(page.getByRole('img')).toHaveCount(0);
  await page.getByRole('button', { name: '1984 kitabını düzenle' }).click();
  await page.getByRole('radio', { name: '5 yıldız', exact: true }).check();
  await page.getByRole('button', { name: 'Değişiklikleri kaydet' }).click();
  await expect(page.getByLabel('5 üzerinden 5 yıldız')).toBeVisible();
});

test('aynı kitabın istekleri birleştirilir ve farklı aramalar sırayla yapılır', async ({ page }) => {
  const times = [];
  await page.route(searchURL, (route) => {
    times.push(Date.now());
    const title = new URL(route.request().url()).searchParams.get('title');
    return route.fulfill({ json: { docs: [{ title, cover_i: 123 }] } });
  });
  await seed(page, [oldBook, { ...oldBook, id: 'copy' }, { ...oldBook, id: 'another', title: 'Animal Farm' }]);
  await expect(page.locator('.cover-photo.is-loaded')).toHaveCount(3);
  expect(times).toHaveLength(2);
  expect(times[1] - times[0]).toBeGreaterThanOrEqual(1000);
});
