// JavaScript projesinde veri yapısını JSDoc ile açıklıyoruz.
// Bu klasör PDF'te önerilen Interfaces yapısına karşılık gelir.
/**
 * @typedef {Object} Book
 * @property {string} id
 * @property {string} title Kitabın adı.
 * @property {string} author Yazarın adı.
 * @property {'planned'|'reading'|'finished'} status Okuma durumu.
 * @property {number|null} [rating] Bitirilen kitap için isteğe bağlı 1-5 yıldız. Eski kayıtlarda bulunmayabilir.
 */

export const BOOK_STATUSES = {
  planned: 'Okuyacağım',
  reading: 'Okuyorum',
  finished: 'Bitirdim',
};
