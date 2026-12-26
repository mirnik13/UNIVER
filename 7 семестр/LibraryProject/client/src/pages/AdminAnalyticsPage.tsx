import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  MessageSquare,
  Bookmark,
  Library,
  Tag,
  Users,
  UserCircle,
  TrendingUp,
} from 'lucide-react';
import { fetchAdminStats } from '../http/adminAPI';
import { ADMIN_ROUTE } from '../utils/consts';

type Stats = {
  books: number;
  users: number;
  feedbacks: number;
  bookmarks: number;
  genres: number;
  tags: number;
  authors: number;
  booksLast7Days: number;
  periods: { start: string; end: string; books: number; users: number; feedbacks: number; bookmarks: number }[];
};

const defaultStats: Stats = {
  books: 0,
  users: 0,
  feedbacks: 0,
  bookmarks: 0,
  genres: 0,
  tags: 0,
  authors: 0,
  booksLast7Days: 0,
  periods: [],
};

const shortDate = new Intl.DateTimeFormat('ru-BY', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Minsk' });
const monthDate = new Intl.DateTimeFormat('ru-BY', { month: 'long', year: 'numeric', timeZone: 'Europe/Minsk' });

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<Stats>(defaultStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<'week' | 'month'>('week');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchAdminStats(period)
      .then((data: Stats) => {
        if (!cancelled) setStats({ ...defaultStats, ...data });
      })
      .catch(() => {
        if (!cancelled) setError('Не удалось загрузить статистику');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period]);

  const cards: { label: string; value: number; icon: ReactNode; color: string; hint?: string }[] = [
    {
      label: 'Книг в каталоге',
      value: stats.books,
      icon: <BookOpen size={22} />,
      color: 'bg-stone-600',
      hint:
        stats.booksLast7Days > 0
          ? `+${stats.booksLast7Days} за 7 дней`
          : undefined,
    },
    { label: 'Пользователей', value: stats.users, icon: <Users size={22} />, color: 'bg-primary-600' },
    { label: 'Отзывов', value: stats.feedbacks, icon: <MessageSquare size={22} />, color: 'bg-amber-600' },
    { label: 'Закладок', value: stats.bookmarks, icon: <Bookmark size={22} />, color: 'bg-emerald-600' },
    { label: 'Жанров', value: stats.genres, icon: <Library size={22} />, color: 'bg-stone-500' },
    { label: 'Тегов', value: stats.tags, icon: <Tag size={22} />, color: 'bg-primary-700' },
    { label: 'Авторов', value: stats.authors, icon: <UserCircle size={22} />, color: 'bg-stone-700' },
  ];

  const maxBar = Math.max(stats.books, stats.users, stats.feedbacks, stats.bookmarks, 1);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 pb-16">
      <Link
        to={ADMIN_ROUTE}
        className="inline-flex items-center gap-2 text-stone-500 hover:text-primary-700 transition-colors mb-8 text-sm font-semibold no-underline"
      >
        <ArrowLeft size={18} />
        Назад к панели
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-primary-600 text-white rounded-2xl shadow-lg shadow-primary-200/30">
              <BarChart3 size={28} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">Аналитика</h1>
          </div>
          <p className="text-stone-500 font-medium max-w-xl">
            Сводные показатели библиотеки. Данные обновляются при каждой загрузке страницы.
          </p>
        </div>
        <label className="text-sm font-semibold text-stone-700">Группировка
          <select className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-2" value={period} onChange={(event) => setPeriod(event.target.value === 'month' ? 'month' : 'week')}>
            <option value="week">По неделям</option>
            <option value="month">По месяцам</option>
          </select>
        </label>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 text-red-800 px-4 py-3 text-sm font-medium mb-8">
          {error}
        </div>
      ) : null}

      {loading ? (
        <p className="text-stone-500 py-12 text-center">Загрузка данных…</p>
      ) : !error && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
            {cards.map((c, idx) => (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm flex items-center gap-5"
              >
                <div className={`p-4 ${c.color} text-white rounded-2xl shrink-0`}>{c.icon}</div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">{c.label}</p>
                  <p className="text-3xl font-black text-stone-900 tabular-nums">{c.value}</p>
                  {c.hint ? <p className="text-xs font-semibold text-emerald-600 mt-1 flex items-center gap-1">
                    <TrendingUp size={12} />
                    {c.hint}
                  </p> : null}
                </div>
              </motion.div>
            ))}
          </div>

          <section className="mb-8 rounded-3xl border border-stone-100 bg-white p-5 shadow-sm" aria-labelledby="activity-heading">
            <h2 id="activity-heading" className="text-lg font-bold">Новые записи по периодам</h2>
            <p className="text-sm text-stone-600">{period === 'week' ? '8 календарных недель с понедельника' : '6 календарных месяцев'}, включая текущий период. Время Минска.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead><tr className="border-b border-stone-200">{['Период', 'Книги', 'Регистрации', 'Отзывы', 'Закладки'].map((label) => <th key={label} scope="col" className="p-2 whitespace-nowrap">{label}</th>)}</tr></thead>
                <tbody>{[...stats.periods].reverse().map((row, index) => <tr key={row.start} className="border-b border-stone-100">
                  <th scope="row" className="p-2 font-medium whitespace-nowrap">{period === 'month' ? monthDate.format(new Date(row.start)) : `${shortDate.format(new Date(row.start))} – ${shortDate.format(new Date(Date.parse(row.end) - 1))}`}{index === 0 && <span className="ml-2 text-xs text-stone-500">текущий</span>}</th>
                  {[row.books, row.users, row.feedbacks, row.bookmarks].map((value, i) => <td key={i} className="p-2 tabular-nums">{value}</td>)}
                </tr>)}</tbody>
              </table>
            </div>
            <p className="m-0 mt-3 text-xs text-stone-500">Считаются записи, которые есть в базе на момент открытия страницы.</p>
          </section>

          <div className="bg-white rounded-3xl border border-stone-100 shadow-sm p-6 sm:p-8">
            <h2 className="text-lg font-black text-stone-900 mb-6 flex items-center gap-2">
              <BarChart3 size={20} className="text-primary-600" />
              Соотношение ключевых метрик
            </h2>
            <p className="text-sm text-stone-500 mb-6">
              Наглядное сравнение объёмов (масштаб относительно числа книг в каталоге).
            </p>
            <div className="space-y-5">
              {[
                { label: 'Книги', value: stats.books, color: 'bg-stone-600' },
                { label: 'Пользователи', value: stats.users, color: 'bg-primary-600' },
                { label: 'Отзывы', value: stats.feedbacks, color: 'bg-amber-500' },
                { label: 'Закладки', value: stats.bookmarks, color: 'bg-emerald-500' },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex justify-between text-sm font-bold text-stone-700 mb-1.5">
                    <span>{row.label}</span>
                    <span className="tabular-nums text-stone-500">{row.value}</span>
                  </div>
                  <div className="h-3 rounded-full bg-stone-100 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${row.color}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (row.value / maxBar) * 100)}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
