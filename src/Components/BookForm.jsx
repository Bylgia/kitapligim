import { useState } from 'react';
import { BOOK_STATUSES } from '../Interfaces/book';

export default function BookForm({ book, onSave, onCancel }) {
  // Düzenleme sırasında form mevcut kitabın bilgileriyle açılır.
  const [title, setTitle] = useState(book?.title ?? '');
  const [author, setAuthor] = useState(book?.author ?? '');
  const [status, setStatus] = useState(book?.status ?? 'planned');
  const [rating, setRating] = useState(book?.rating ?? null);
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault(); // Formun sayfayı yeniden yüklemesini önler.
    if (!title.trim() || !author.trim()) {
      setError('Kitap adı ve yazar boş bırakılamaz.');
      return;
    }
    if (onSave({ title: title.trim(), author: author.trim(), status, rating: status === 'finished' ? rating : null })) {
      setTitle('');
      setAuthor('');
      setStatus('planned');
      setRating(null);
      setError('');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="book-form">
      <h2>{book ? 'Kitabı düzenle' : 'Kitap ekle'}</h2>
      <label htmlFor="book-title">Kitap adı</label>
      <input id="book-title" value={title} onChange={(e) => setTitle(e.target.value)}
        placeholder="Örn. Küçük Prens" required maxLength={120} />
      <label htmlFor="book-author">Yazar</label>
      <input id="book-author" value={author} onChange={(e) => setAuthor(e.target.value)}
        placeholder="Örn. Antoine de Saint-Exupéry" required maxLength={100} />
      <label htmlFor="book-status">Okuma durumu</label>
      <select id="book-status" value={status} onChange={(e) => setStatus(e.target.value)}>
        {Object.entries(BOOK_STATUSES).map(([value, label]) =>
          <option key={value} value={value}>{label}</option>)}
      </select>
      {status === 'finished' ? (
        <fieldset className="rating-field">
          <legend>Puanın (isteğe bağlı)</legend>
          <div className="rating-options">
            {[1, 2, 3, 4, 5].map((value) => (
              <label className="star-option" key={value}>
                <input className="rating-input" type="radio" name="rating"
                  aria-label={`${value} yıldız`} value={value} checked={rating === value}
                  onChange={() => setRating(value)} />
                <span className={value <= (rating ?? 0) ? 'star selected' : 'star'} aria-hidden="true">★</span>
              </label>
            ))}
          </div>
          <div className="rating-summary"><span>{rating ? `${rating} / 5` : 'Puanlanmadı'}</span>
            <button type="button" onClick={() => setRating(null)} disabled={rating === null}>Puanı kaldır</button>
          </div>
          <p className="rating-hint">Kitabı tekrar Okuyorum veya Okuyacağım durumuna kaydedersen puanı kaldırılır.</p>
        </fieldset>
      ) : <p className="rating-hint">Puan vermek için okuma durumunu “Bitirdim” seç.</p>}
      {error && <p role="alert" className="error">{error}</p>}
      <button className="primary" type="submit">{book ? 'Değişiklikleri kaydet' : 'Kitaplığıma ekle'}</button>
      {book && <button type="button" className="secondary" onClick={onCancel}>Vazgeç</button>}
    </form>
  );
}
