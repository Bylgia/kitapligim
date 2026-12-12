import { useState } from 'react';
import BookForm from '../Components/BookForm';
import BookCard from '../Components/BookCard';
import { BOOK_STATUSES } from '../Interfaces/book';

const STORAGE_KEY = 'kitapligim.books.v1';

// LocalStorage metin saklar. JSON.parse, metni tekrar JavaScript verisine çevirir.
function loadLibrary() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const books = raw === null ? [] : JSON.parse(raw);
    const ids = new Set();
    const valid = Array.isArray(books) && books.every((book) => {
      if (!book || typeof book.id !== 'string' || !book.id || ids.has(book.id)
        || typeof book.title !== 'string' || !book.title.trim() || book.title.length > 120
        || typeof book.author !== 'string' || !book.author.trim() || book.author.length > 100
        || !Object.hasOwn(BOOK_STATUSES, book.status)
        || (book.rating != null && (book.status !== 'finished'
          || !Number.isInteger(book.rating) || book.rating < 1 || book.rating > 5))) return false;
      ids.add(book.id);
      return true;
    });
    if (!valid) throw new Error('Geçersiz kitap verisi');
    return { books, error: '', blocked: false };
  } catch {
    return { books: [], blocked: true, error: 'Kayıtlı kitaplara erişilemiyor. Verilerin üzerine yazılmadı. Tarayıcının depolama ayarlarını ve kayıtlı veriyi kontrol edip sayfayı yenile.' };
  }
}

export default function LibraryPage() {
  const [library, setLibrary] = useState(loadLibrary);
  const [editingBook, setEditingBook] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [notice, setNotice] = useState('');
  const { books } = library;

  // Önce kalıcı kaydı yapıyoruz; depolama başarısızsa ekranda başarı göstermiyoruz.
  function commit(nextBooks, message) {
    if (library.blocked) return false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextBooks));
      setLibrary({ books: nextBooks, error: '', blocked: false });
      setNotice(message);
      return true;
    } catch {
      setLibrary({ ...library, error: 'Değişiklik kaydedilemedi. Tarayıcının depolama alanını ve izinlerini kontrol et.' });
      setNotice('');
      return false;
    }
  }

  function saveBook(values) {
    const nextBooks = editingBook
      ? books.map((book) => book.id === editingBook.id ? { ...book, ...values } : book)
      : [{ id: crypto.randomUUID(), ...values }, ...books];
    if (!commit(nextBooks, editingBook ? 'Kitap güncellendi.' : 'Kitap kitaplığına eklendi.')) return false;
    setEditingBook(null);
    setSearch('');
    setFilter('all');
    return true;
  }

  function deleteBook(id) {
    if (!commit(books.filter((book) => book.id !== id), 'Kitap silindi.')) return;
    if (editingBook?.id === id) setEditingBook(null);
  }

  function editBook(book) {
    setEditingBook(book);
    // Bileşen yenilendikten sonra yeni form alanına odaklanır.
    requestAnimationFrame(() => document.getElementById('book-title')?.focus());
  }

  const query = search.trim().toLocaleLowerCase('tr');
  const visibleBooks = books.filter((book) =>
    (filter === 'all' || book.status === filter)
    && `${book.title} ${book.author}`.toLocaleLowerCase('tr').includes(query));
  const finishedCount = books.filter((book) => book.status === 'finished').length;

  return (
    <div className="app-shell">
      <header className="site-header"><div className="header-inner">
        <a className="brand" href="./"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>kitaplığım</a>
        <nav aria-label="Ana menü"><a href="#library-title">Kitaplarım</a>
          <button className="add-book" type="button" onClick={() => editBook(null)}><span aria-hidden="true">+</span> Kitap ekle</button>
        </nav>
      </div></header>
      <main>
        <div className="library-header">
          <div className="library-intro"><span className="library-avatar" aria-hidden="true">K</span>
            <div><h1 id="page-title">Kitaplığım</h1><p>Okuduklarım, okuyacaklarım ve puanlarım.</p></div>
          </div>
        <section className="stats" aria-label="Kitaplık özeti">
          <div><strong>{books.length}</strong><span>Kitap</span></div>
          <div><strong>{books.filter((book) => book.status === 'reading').length}</strong><span>Okuyorum</span></div>
          <div><strong>{finishedCount}</strong><span>Okumayı bitirdiğin kitaplar</span></div>
        </section>
        </div>
        <nav className="status-tabs" aria-label="Kitap rafları">
          <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>Tüm kitaplar <span>{books.length}</span></button>
          {Object.entries(BOOK_STATUSES).map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label} <span>{books.filter((book) => book.status === value).length}</span></button>)}
        </nav>
        {library.error && <p role="alert" className="error storage-error">{library.error}</p>}
        <p role="status" className="notice">{notice}</p>
        <div className="workspace">
          <section className="library" aria-labelledby="library-title">
            <div className="section-heading"><h2 id="library-title">{filter === 'all' ? 'Tüm kitaplar' : BOOK_STATUSES[filter]}</h2><span>{visibleBooks.length} kitap</span></div>
            <div className="filters">
              <label className="search-field"><span className="sr-only">Kitap veya yazar ara</span><input type="search" placeholder="Kitap veya yazar ara…" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
              <label><span className="sr-only">Duruma göre filtrele</span><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">Tüm kitaplar</option>{Object.entries(BOOK_STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            </div>
            {visibleBooks.length > 0 ? <div className="book-grid">{visibleBooks.map((book) => <BookCard key={book.id} book={book} onEdit={editBook} onDelete={deleteBook} />)}</div>
              : <div className="empty-state"><h3>{books.length ? 'Bu rafta eşleşen kitap yok.' : 'İlk kitabına yer aç.'}</h3><p>{books.length ? 'Aramayı veya okuma durumu filtresini değiştirebilirsin.' : 'Kitap ekle formunu kullanarak kitaplığını oluşturmaya başla.'}</p><button type="button" className="empty-add" onClick={() => editBook(null)}>+ Kitap ekle</button></div>}
          </section>
          <aside><BookForm key={editingBook?.id ?? 'new'} book={editingBook} onSave={saveBook} onCancel={() => setEditingBook(null)} /></aside>
        </div>
      </main>
      <footer><span>Kitaplığım <span className="footer-divider">/</span> Kişisel okuma günlüğü</span><span>Kapaklar: <a href="https://openlibrary.org/" target="_blank" rel="noreferrer">Open Library</a><span className="footer-divider">/</span>Kitapların bu tarayıcıda saklanır.</span></footer>
    </div>
  );
}
