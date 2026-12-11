import { BOOK_STATUSES } from '../Interfaces/book';

export default function BookCard({ book, onEdit, onDelete }) {
  // Aynı kitap adı her zaman aynı kapak düzenini alır; okuma durumu kapağı değiştirmez.
  const coverVariant = [...book.title].reduce((hash, letter) => hash + letter.codePointAt(0), 0) % 6;
  return (
    <article className="book-card">
      <div className={`book-cover cover-${coverVariant}`} aria-hidden="true">
        <span className="cover-author">{book.author}</span><strong>{book.title}</strong><span className="cover-art" /><small>KİTAPLIK KOLEKSİYONU</small>
      </div>
      <div className="book-info">
        <span className={`badge ${book.status}`}>{BOOK_STATUSES[book.status]}</span>
        <h3>{book.title}</h3>
        <p>{book.author}</p>
        {book.status === 'finished' && book.rating ? (
          <div className="book-rating" aria-label={`5 üzerinden ${book.rating} yıldız`}>
            <span aria-hidden="true">{'★'.repeat(book.rating)}<span className="unfilled">{'☆'.repeat(5 - book.rating)}</span></span>
            <span aria-hidden="true" className="rating-number">{book.rating}/5</span>
          </div>
        ) : <p className="unrated">Puanlanmadı</p>}
        <div className="card-actions">
          <button type="button" onClick={() => onEdit(book)} aria-label={`${book.title} kitabını düzenle`}>Düzenle</button>
          <button type="button" className="delete" onClick={() => onDelete(book.id)} aria-label={`${book.title} kitabını sil`}>Sil</button>
        </div>
      </div>
    </article>
  );
}
