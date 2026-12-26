import type { Book } from '../types/book';
import { getPublicFileUrl } from '../utils/publicUrl';

const PLACEHOLDER_COVER =
  'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=400&h=600&auto=format&fit=crop';

export type ApiBook = {
  ID: number;
  DATA_ADD?: string | Date | null;
  BOOK_NAME?: string | null;
  BOOK_DESCRIPTION?: string | null;
  COVER_FILE?: string | null;
  BOOK_FILE?: string | null;
  LLM_SUMMARY?: string | null;
  book_author?: {
    AUTHORID?: number;
    authors?: { AUTHOR_NAME?: string | null; ID?: number } | null;
  }[];
  book_genre?: {
    GENREID?: number;
    genre?: { GENRE_NAME?: string | null; ID?: number } | null;
    /** Старый ключ (если когда-либо приходил с бэкенда). */
    genres?: { GENRE_NAME?: string | null; ID?: number } | null;
  }[];
  book_tag?: { TAGID?: number; tag?: { TAG_NAME?: string | null; ID?: number } | null }[];
  /** Средняя оценка из отзывов (если сервер посчитал). */
  avgRating?: number | null;
};

export function mapApiBookToUi(b: ApiBook): Book {
  const author =
    b.book_author?.[0]?.authors?.AUTHOR_NAME?.trim() || 'Автор не указан';
  const genres = (b.book_genre || [])
    .map((g) => g.genre?.GENRE_NAME ?? g.genres?.GENRE_NAME)
    .filter((x): x is string => Boolean(x && String(x).trim()));
  const coverUrl = getPublicFileUrl(b.COVER_FILE || undefined);
  const rating =
    typeof b.avgRating === 'number' && !Number.isNaN(b.avgRating) ? Math.round(b.avgRating * 10) / 10 : 0;

  return {
    id: String(b.ID),
    title: b.BOOK_NAME || 'Без названия',
    author,
    cover: coverUrl || PLACEHOLDER_COVER,
    rating,
    genres: genres.length ? genres : ['Без жанра'],
    description: b.BOOK_DESCRIPTION || '',
  };
}
