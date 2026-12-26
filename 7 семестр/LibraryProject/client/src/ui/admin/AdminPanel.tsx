import type { Book } from '../../types/book';
import { useState } from 'react';
import {
  BarChart3,
  Users,
  Book as BookIcon,
  Sparkles,
  Plus,
  Settings,
  MessageSquare,
  Edit3,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { motion } from 'motion/react';

export type AdminPanelProps = {
  bookCount: number;
  userCount?: number | null;
  books: Book[];
  loading?: boolean;
  onAddBook: () => void;
  onAddGenre: () => void;
  onAddAuthor: () => void;
  onAddTag: () => void;
  loadError?: string;
  onLlmSettings: () => void;
  onModeration?: () => void;
  onAnalytics?: () => void;
  onManageClassifiers?: () => void;
  onManageUsers?: () => void;
  onEditBook?: (id: string) => void;
  onDeleteBook?: (id: string) => void;
  deletingId?: string | null;
};

export default function AdminPanel({
  bookCount,
  userCount,
  books,
  loading,
  onAddBook,
  onAddGenre,
  onAddAuthor,
  onAddTag,
  loadError,
  onLlmSettings,
  onModeration,
  onAnalytics,
  onManageClassifiers,
  onManageUsers,
  onEditBook,
  onDeleteBook,
  deletingId,
}: AdminPanelProps) {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const genres = [...new Set(books.flatMap((book) => book.genres))].sort((a, b) => a.localeCompare(b, 'ru'));
  const needle = query.trim().toLocaleLowerCase('ru');
  const filtered = books.filter((book) => (!genre || book.genres.includes(genre)) &&
    `${book.title} ${book.author}`.toLocaleLowerCase('ru').includes(needle));
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const visibleBooks = filtered.slice(start, start + pageSize);
  const filterStyle = 'mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2 bg-white';
  const stats = [
    {
      label: 'Всего книг',
      value: String(bookCount),
      icon: <BookIcon size={20} />,
      color: 'bg-stone-600',
      trend: '',
    },
    {
      label: 'Пользователи',
      value: userCount != null ? String(userCount) : '—',
      icon: <Users size={20} />,
      color: 'bg-primary-600',
      trend: '',
    },
    {
      label: 'ИИ',
      value: 'Сервис LLM',
      icon: <Sparkles size={20} />,
      color: 'bg-amber-600',
      trend: '',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-stone-900">Панель администратора</h1>
          <p className="text-stone-500 font-medium">Управление библиотекой и настройками ИИ.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onAddBook}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200/20 active:scale-95 border-0 cursor-pointer"
          >
            <Plus size={18} />
            Добавить книгу
          </button>
          {[["Добавить автора", onAddAuthor], ["Добавить жанр", onAddGenre], ["Добавить тег", onAddTag]].map(([label, action]) => (
            <button key={String(label)} type="button" onClick={action as () => void} className="px-3 py-2 rounded-xl border border-stone-200 bg-white font-semibold hover:border-primary-600">{String(label)}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm flex items-center gap-6"
          >
            <div className={`p-4 ${stat.color} text-white rounded-2xl`}>{stat.icon}</div>
            <div>
              <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-stone-900">{stat.value}</span>
                {stat.trend ? (
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
                    <TrendingUp size={12} />
                    {stat.trend}
                  </span>
                ) : null}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => onManageClassifiers?.()}
          className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-2xl hover:bg-white hover:border-primary-100 hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-lg text-stone-400 group-hover:text-primary-600 transition-colors shadow-sm">
              <Settings size={18} />
            </div>
            <span className="text-sm font-bold text-stone-600 group-hover:text-stone-900 transition-colors">
              Жанры, авторы, теги
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => onManageUsers?.()}
          className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-2xl hover:bg-white hover:border-primary-100 hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-lg text-stone-400 group-hover:text-primary-600 transition-colors shadow-sm">
              <Users size={18} />
            </div>
            <span className="text-sm font-bold text-stone-600 group-hover:text-stone-900 transition-colors">
              Пользователи
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => onModeration?.()}
          className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-2xl hover:bg-white hover:border-primary-100 hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-lg text-stone-400 group-hover:text-primary-600 transition-colors shadow-sm">
              <MessageSquare size={18} />
            </div>
            <span className="text-sm font-bold text-stone-600 group-hover:text-stone-900 transition-colors">
              Модерация отзывов
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={onLlmSettings}
          className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-2xl hover:bg-white hover:border-primary-100 hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-lg text-stone-400 group-hover:text-primary-600 transition-colors shadow-sm">
              <Sparkles size={18} />
            </div>
            <span className="text-sm font-bold text-stone-600 group-hover:text-stone-900 transition-colors">
              Настройки ИИ
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => onAnalytics?.()}
          className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-2xl hover:bg-white hover:border-primary-100 hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-lg text-stone-400 group-hover:text-primary-600 transition-colors shadow-sm">
              <BarChart3 size={18} />
            </div>
            <span className="text-sm font-bold text-stone-600 group-hover:text-stone-900 transition-colors">
              Аналитика
            </span>
          </div>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-stone-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-stone-50 flex items-center justify-between">
          <h3 className="font-bold text-stone-900 text-lg">Книги в каталоге</h3>
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-3">
          <label className="text-sm font-semibold">Название или автор
            <input type="search" value={query} className={filterStyle} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
          </label>
          <label className="text-sm font-semibold">Жанр
            <select value={genre} className={filterStyle} onChange={(event) => { setGenre(event.target.value); setPage(1); }}>
              <option value="">Все жанры</option>
              {genres.map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Книг на странице
            <select value={pageSize} className={filterStyle} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>
              {[10, 25, 50].map((size) => <option key={size}>{size}</option>)}
            </select>
          </label>
        </div>
        {loadError && <p role="alert" className="px-6 text-red-700">{loadError}</p>}
        <div className="overflow-x-auto">
          {loading ? (
            <p className="p-6 text-stone-500">Загрузка...</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50/50">
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-stone-400">
                    Название
                  </th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-stone-400">Автор</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-stone-400">Жанр</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-stone-400">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {visibleBooks.map((book) => (
                  <tr key={book.id} className="hover:bg-stone-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={book.cover}
                          className="w-8 h-12 object-cover rounded shadow-sm"
                          alt={book.title}
                        />
                        <span className="font-bold text-stone-900 text-sm">{book.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-stone-500">{book.author}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 bg-accent-100 text-primary-600 text-[10px] font-bold rounded uppercase">
                        {book.genres.join(', ') || '—'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {onEditBook ? (
                          <button
                            type="button"
                            onClick={() => onEditBook(book.id)}
                            className="p-2 text-stone-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all border-0 cursor-pointer bg-transparent"
                            title="Редактировать"
                          >
                            <Edit3 size={16} />
                          </button>
                        ) : (
                          <span className="p-2 text-stone-300">
                            <Edit3 size={16} />
                          </span>
                        )}
                        {onDeleteBook ? (
                          <button
                            type="button"
                            onClick={() => onDeleteBook(book.id)}
                            aria-label="Удалить книгу"
                            disabled={deletingId === book.id}
                            className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all border-0 cursor-pointer bg-transparent disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!loading && visibleBooks.length === 0 && !loadError ? (
            <p className="p-6 text-stone-500">{books.length ? 'По выбранным фильтрам книги не найдены.' : 'Книг пока нет — добавьте первую.'}</p>
          ) : null}
        </div>
        {!loading && filtered.length > 0 && <nav aria-label="Страницы каталога администратора" className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 p-4 text-sm">
          <span>{start + 1}–{start + visibleBooks.length} из {filtered.length}</span>
          <div className="flex items-center gap-3">
            <button type="button" className="rounded-lg border px-3 py-1.5 disabled:opacity-40" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Назад</button>
            <span>Страница {currentPage} из {pageCount}</span>
            <button type="button" className="rounded-lg border px-3 py-1.5 disabled:opacity-40" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>Далее</button>
          </div>
        </nav>}
      </div>
    </div>
  );
}
