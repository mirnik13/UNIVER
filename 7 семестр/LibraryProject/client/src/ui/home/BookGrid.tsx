import { useEffect, useRef, useState } from 'react';
import { Check, ListFilter } from 'lucide-react';
import type { Book } from '../../types/book';
import BookCard from './BookCard';

/** Варианты сортировки каталога (обрабатываются в CatalogPage по ApiBook). */
export type CatalogSort = 'default' | 'title_asc' | 'title_desc' | 'author_asc' | 'newest';

const SORT_LABELS: Record<CatalogSort, string> = {
  default: 'По умолчанию',
  title_asc: 'Название: А → Я',
  title_desc: 'Название: Я → А',
  author_asc: 'Автор: А → Я',
  newest: 'Сначала новые',
};

type BookGridProps = {
  books: Book[];
  onBookSelect: (id: string) => void;
  loading?: boolean;
  sortBy: CatalogSort;
  onSortChange: (sort: CatalogSort) => void;
};

export default function BookGrid({
  books,
  onBookSelect,
  loading,
  sortBy,
  onSortChange,
}: BookGridProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const options = (Object.keys(SORT_LABELS) as CatalogSort[]).map((key) => ({
    key,
    label: SORT_LABELS[key],
  }));

  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-stone-900">Каталог книг</h2>
        <div className="relative" ref={rootRef}>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-white border border-stone-200 rounded-lg shadow-sm transition-all ${
              open
                ? 'border-primary-500 text-primary-800 ring-2 ring-primary-600/15'
                : 'text-stone-700 hover:border-primary-400 hover:text-primary-800'
            }`}
            aria-expanded={open}
            aria-haspopup="listbox"
          >
            <ListFilter size={18} />
            Сортировка
            <span className="text-xs font-normal text-stone-500 hidden sm:inline">
              ({SORT_LABELS[sortBy]})
            </span>
          </button>
          {open && (
            <ul
              className="absolute right-0 z-40 mt-2 min-w-[220px] py-1 bg-white border border-stone-200 rounded-xl shadow-lg"
              role="listbox"
            >
              {options.map(({ key, label }) => (
                <li key={key}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={sortBy === key}
                    className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-stone-800 hover:bg-accent-100 border-0 bg-transparent cursor-pointer"
                    onClick={() => {
                      onSortChange(key);
                      setOpen(false);
                    }}
                  >
                    <span>{label}</span>
                    {sortBy === key ? <Check size={16} className="text-primary-600 shrink-0" /> : null}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-stone-500">Загрузка...</p>
      ) : books.length === 0 ? (
        <p className="text-stone-500">Книги не найдены. Измените поиск, жанр или тег.</p>
      ) : (
        <div className="grid min-w-0 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
          {books.map((book) => (
            <BookCard key={book.id} book={book} onClick={() => onBookSelect(book.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
