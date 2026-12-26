import { getApiBase } from './apiBase';

/** URL для файлов из server/static (обложка). */
export function getPublicFileUrl(filename: string | null | undefined): string {
  if (!filename) return '';
  const api = getApiBase();
  if (api.startsWith('http')) {
    return api.replace(/\/api\/?$/, '/').replace(/\/$/, '') + '/' + filename;
  }
  return '/' + String(filename).replace(/^\//, '');
}

/** Поток файла книги для чтения онлайн (с JWT): GET /api/books/:id/read */
export function getBookReadUrl(bookId: number | string): string {
  const base = getApiBase().replace(/\/$/, '');
  return `${base}/books/${bookId}/read`;
}
