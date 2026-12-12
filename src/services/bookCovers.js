const CACHE_KEY = 'kitapligim.covers.v1';
const DAY = 24 * 60 * 60 * 1000;
const pending = new Map();
const memory = new Map();
let queue = Promise.resolve();
let lastRequestAt = 0;

function normalize(text) {
  return text.toLocaleLowerCase('tr').replaceAll('ı', 'i').normalize('NFD')
    .replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function coverKey(title, author) {
  return JSON.stringify([normalize(title), normalize(author)]);
}

function validEntry(entry) {
  return entry && Number.isFinite(entry.checkedAt)
    && (entry.coverId === null || (Number.isSafeInteger(entry.coverId) && entry.coverId > 0))
    && Date.now() - entry.checkedAt >= 0
    && Date.now() - entry.checkedAt < (entry.coverId ? 7 * DAY : DAY);
}

function readDiskCache() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {}; // Bozuk kapak önbelleği kitap kayıtlarının açılmasını engellemez.
  }
}

export function cachedCover(title, author) {
  const key = coverKey(title, author);
  const entry = memory.get(key) ?? readDiskCache()[key];
  return validEntry(entry) ? entry : null;
}

function remember(key, coverId) {
  const entry = { coverId, checkedAt: Date.now() };
  memory.set(key, entry);
  try {
    const entries = Object.entries({ ...readDiskCache(), [key]: entry })
      .filter(([, value]) => validEntry(value))
      .sort(([, a], [, b]) => b.checkedAt - a.checkedAt).slice(0, 100);
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Kota/izin hatasında kapak bu oturumda kullanılabilir; asıl kitap verisine dokunulmaz.
  }
  if (memory.size > 100) memory.delete(memory.keys().next().value);
  return entry;
}

function selectCover(docs, title) {
  const wanted = normalize(title);
  const candidates = docs.map((doc) => {
    const editions = Array.isArray(doc.editions?.docs) ? doc.editions.docs : [];
    const titles = [doc.title, ...editions.map((edition) => edition.title)]
      .filter((value) => typeof value === 'string').map(normalize);
    const exact = titles.includes(wanted);
    const subtitle = titles.some((value) => value.startsWith(`${wanted} `));
    const edition = editions.find((value) => normalize(value.title ?? '') === wanted);
    const coverId = edition?.cover_i ?? doc.cover_i;
    return { coverId, score: exact ? 2 : subtitle ? 1 : 0 };
  }).filter((value) => value.score && Number.isSafeInteger(value.coverId) && value.coverId > 0);
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.coverId ?? null;
}

async function searchCover(title, author) {
  const params = new URLSearchParams({
    title, author, lang: 'tr', limit: '5',
    fields: 'key,title,author_name,cover_i,editions,editions.title,editions.cover_i',
  });
  const response = await fetch(`https://openlibrary.org/search.json?${params}`, {
    signal: AbortSignal.timeout(8000), credentials: 'omit', referrerPolicy: 'no-referrer',
  });
  if (!response.ok) throw new Error('Kapak servisine ulaşılamadı.');
  const data = await response.json();
  if (!Array.isArray(data.docs)) throw new Error('Kapak servisi geçersiz yanıt verdi.');
  return selectCover(data.docs, title);
}

export function findBookCover(title, author, refresh = false) {
  const key = coverKey(title, author);
  const cached = refresh ? null : cachedCover(title, author);
  if (cached) return Promise.resolve(cached);
  if (pending.has(key)) return pending.get(key);

  // StrictMode ve aynı kitaptan iki kart olsa da tek istek. API'ye en fazla ~1 istek/saniye.
  const task = queue.catch(() => {}).then(async () => {
    const wait = Math.max(0, 1100 - (Date.now() - lastRequestAt));
    if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
    lastRequestAt = Date.now();
    return remember(key, await searchCover(title, author));
  });
  queue = task;
  const result = task.finally(() => pending.delete(key));
  pending.set(key, result);
  return result;
}

export function coverImageURL(coverId) {
  return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg?default=false`;
}
