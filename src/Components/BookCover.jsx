import { useEffect, useState } from 'react';
import { cachedCover, coverImageURL, findBookCover } from '../services/bookCovers';

export default function BookCover({ book }) {
  const [attempt, setAttempt] = useState(0);
  const [cover, setCover] = useState(() => {
    const cached = cachedCover(book.title, book.author);
    return cached ? { ...cached, status: cached.coverId ? 'found' : 'missing' } : { status: 'loading' };
  });
  const [image, setImage] = useState({ url: null, status: 'loading' });
  const coverURL = cover.coverId ? coverImageURL(cover.coverId) : null;

  useEffect(() => {
    let active = true;
    findBookCover(book.title, book.author, attempt > 0).then((entry) => {
      if (active) setCover({ ...entry, status: entry.coverId ? 'found' : 'missing' });
    }).catch(() => {
      if (active) setCover({ status: 'error' });
    });
    return () => { active = false; };
  }, [book.title, book.author, attempt]);

  useEffect(() => {
    if (!coverURL) return undefined;
    const timer = setTimeout(() => setImage((current) =>
      current.url === coverURL && current.status === 'loaded'
        ? current : { url: coverURL, status: 'error' }), 10000);
    return () => clearTimeout(timer);
  }, [coverURL, attempt]);

  const loaded = image.url === coverURL && image.status === 'loaded';
  const imageError = image.url === coverURL && image.status === 'error';
  const failed = cover.status === 'error' || imageError;
  const loading = cover.status === 'loading' || (coverURL && !loaded && !imageError);
  const variant = [...book.title].reduce((hash, letter) => hash + letter.codePointAt(0), 0) % 6;

  function retry() {
    setCover({ status: 'loading' });
    setImage({ url: null, status: 'loading' });
    setAttempt((value) => value + 1);
  }

  return (
    <div className="cover-area">
      <div className={`book-cover cover-${variant}${loaded ? ' has-photo' : ''}`}>
        <div className="cover-placeholder" aria-hidden="true">
          <span className="cover-author">{book.author}</span><strong>{book.title}</strong>
          <span className="cover-art" /><small>KİTAPLIK KOLEKSİYONU</small>
        </div>
        {coverURL && !imageError && <img className={loaded ? 'cover-photo is-loaded' : 'cover-photo'}
          src={coverURL} alt={`${book.title} kitap kapağı`} referrerPolicy="no-referrer"
          onLoad={(event) => setImage({ url: coverURL,
            status: event.currentTarget.naturalWidth > 1 ? 'loaded' : 'error' })}
          onError={() => setImage({ url: coverURL, status: 'error' })} />}
        {!loaded && <span className="cover-status">{loading ? 'Kapak aranıyor…' : failed ? 'Kapak yüklenemedi' : 'Kapak bulunamadı'}</span>}
      </div>
      {!loading && !loaded && <button type="button" className="cover-retry" onClick={retry}
        aria-label={`${book.title} kapağını yeniden ara`}>Kapağı yeniden ara</button>}
    </div>
  );
}
