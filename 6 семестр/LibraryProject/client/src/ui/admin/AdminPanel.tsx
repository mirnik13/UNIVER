import type { Book } from '../../types/book';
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
  onLlmSettings,
  onModeration,
  onAnalytics,
  onManageClassifiers,
  onManageUsers,
  onEditBook,
  onDeleteBook,
  deletingId,
}: AdminPanelProps) {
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
      value: 'LM Studio',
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
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onAddBook}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200/20 active:scale-95 border-0 cursor-pointer"
          >
            <Plus size={18} />
            Добавить книгу
          </button>
          <button
            type="button"
            onClick={onLlmSettings}
            className="p-2 border-2 border-stone-100 text-stone-400 hover:text-primary-600 hover:border-primary-100 rounded-xl transition-all cursor-pointer bg-white"
          >
            <Settings size={20} />
          </button>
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
                {books.map((book) => (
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
                        {book.genres[0] || '—'}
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
          {!loading && books.length === 0 ? (
            <p className="p-6 text-stone-500">Книг пока нет — добавьте первую.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
