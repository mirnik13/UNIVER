import { useMemo } from 'react';
import { BookPlus, Flame, Sparkles, Star } from 'lucide-react';
import type { Book } from '../../types/book';
import { mapApiBookToUi, type ApiBook } from '../../lib/mapBook';
import BookCard from './BookCard';

export type HomeSectionsPayload = {
  topRated?: ApiBook[];
  recommended?: ApiBook[];
  newArrivals?: ApiBook[];
  popularByReviews?: ApiBook[];
};

type SectionDef = {
  key: keyof HomeSectionsPayload;
  title: string;
  subtitle: string;
  icon: typeof Star;
};

const SECTIONS: SectionDef[] = [
  {
    key: 'topRated',
    title: 'Высокий рейтинг',
    subtitle: 'Средняя оценка по отзывам читателей',
    icon: Star,
  },
  {
    key: 'recommended',
    title: 'Советуем прочитать',
    subtitle: 'Сильные оценки и пересказ от ИИ, если он уже есть',
    icon: Sparkles,
  },
  {
    key: 'newArrivals',
    title: 'Новинки',
    subtitle: 'Недавно добавленные в библиотеку',
    icon: BookPlus,
  },
  {
    key: 'popularByReviews',
    title: 'Популярные по отзывам',
    subtitle: 'Больше всего оценок и комментариев',
    icon: Flame,
  },
];

type HomeCatalogSectionsProps = {
  data: HomeSectionsPayload | null;
  loading?: boolean;
  onBookSelect: (id: string) => void;
};

export default function HomeCatalogSections({ data, loading, onBookSelect }: HomeCatalogSectionsProps) {
  const mapped = useMemo(() => {
    if (!data) return null;
    const out: Record<string, Book[]> = {};
    for (const { key } of SECTIONS) {
      const list = data[key];
      out[key] = Array.isArray(list) ? list.map((b) => mapApiBookToUi(b)) : [];
    }
    return out as Record<SectionDef['key'], Book[]>;
  }, [data]);

  if (loading) {
    return (
      <div className="mb-12 space-y-10 min-w-0">
        <div className="h-8 w-48 rounded-lg bg-stone-100 animate-pulse" />
        <div className="flex min-w-0 gap-4 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="w-[150px] shrink-0 aspect-[2/3] rounded-lg bg-stone-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!mapped) return null;

  const hasAny = SECTIONS.some(({ key }) => (mapped[key] || []).length > 0);
  if (!hasAny) return null;

  return (
    <div className="mb-14 space-y-12 min-w-0">
      {SECTIONS.map(({ key, title, subtitle, icon: Icon }) => {
        const books = mapped[key] || [];
        if (books.length === 0) return null;
        return (
          <section key={key} className="space-y-4">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 p-2 rounded-xl bg-primary-600/10 text-primary-700">
                  <Icon size={22} strokeWidth={2.25} />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">{title}</h2>
                  <p className="text-sm text-stone-500 mt-0.5 max-w-2xl">{subtitle}</p>
                </div>
              </div>
            </div>
            <div className="relative -mx-1 min-w-0 max-w-full">
              <div className="flex min-w-0 gap-4 sm:gap-5 overflow-x-auto pb-3 pt-1 px-1 scrollbar-hide snap-x snap-mandatory">
                {books.map((book) => (
                  <div
                    key={`${key}-${book.id}`}
                    className="w-[42vw] max-w-[160px] sm:w-[160px] shrink-0 snap-start"
                  >
                    <BookCard book={book} onClick={() => onBookSelect(book.id)} />
                  </div>
                ))}
              </div>
              <p className="sr-only">Горизонтальная прокрутка списка книг</p>
              <div className="hidden sm:flex pointer-events-none absolute right-0 top-0 bottom-3 w-12 bg-gradient-to-l from-[#fbf9f4] to-transparent" />
            </div>
          </section>
        );
      })}
    </div>
  );
}
