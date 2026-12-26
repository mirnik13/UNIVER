import type { Book } from '../../types/book';
import {
  User,
  Bookmark,
  BookOpen,
  CheckCircle,
  MessageSquare,
  ChevronRight,
  Calendar,
  Shield,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, type ReactNode } from 'react';

export type ProfileUser = {
  name: string;
  email?: string;
  role: string;
  registeredLabel?: string;
  /** URL файла аватара из static (или локальный preview blob:). */
  avatarUrl?: string;
};

type TabType = 'bookmarks' | 'reading' | 'read' | 'reviews';

type ProfileProps = {
  reviews?: { ID: number; FEEDBACK: string; RATING: number; books: { ID: number; BOOK_NAME: string } }[];
  user: ProfileUser;
  reading: Book[];
  planned: Book[];
  completed: Book[];
  onBookSelect: (id: string) => void;
  /** Блок под шапкой профиля (например форма редактирования данных). */
  accountExtras?: ReactNode;
};

function TabButton({
  active,
  onClick,
  icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pb-4 px-1 flex items-center gap-2 whitespace-nowrap border-b-2 transition-all relative bg-transparent cursor-pointer ${
        active
          ? 'border-primary-600 text-primary-600'
          : 'border-transparent text-stone-400 hover:text-stone-600'
      }`}
    >
      {icon}
      <span className="text-sm font-bold">{label}</span>
      <span
        className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
          active ? 'bg-primary-600 text-white' : 'bg-stone-100 text-stone-400'
        }`}
      >
        {count}
      </span>
    </button>
  );
}

export default function Profile({
  reviews = [],
  user,
  reading,
  planned,
  completed,
  onBookSelect,
  accountExtras,
}: ProfileProps) {
  const [activeTab, setActiveTab] = useState<TabType>('reading');

  const renderHorizontalCard = (book: Book) => (
    <motion.div
      key={book.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-stone-100 shadow-sm hover:shadow-md hover:border-primary-100 transition-all group"
    >
      <div className="w-16 h-24 flex-shrink-0 rounded-lg overflow-hidden shadow-sm">
        <img
          src={book.cover}
          alt={book.title}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-stone-900 truncate group-hover:text-primary-600 transition-colors">
          {book.title}
        </h4>
        <p className="text-sm text-stone-500 truncate">{book.author}</p>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-[10px] font-bold text-primary-600 bg-accent-100 px-2 py-0.5 rounded uppercase">
            {book.genres[0] || '—'}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onBookSelect(book.id)}
        className="p-2 bg-stone-50 text-stone-400 group-hover:bg-primary-600 group-hover:text-white rounded-full transition-all border-0 cursor-pointer"
      >
        <ChevronRight size={20} />
      </button>
    </motion.div>
  );

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-12">
      <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-xl shadow-stone-200/20 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <User size={160} />
        </div>

        <div className="relative group">
          <div className="absolute inset-0 bg-primary-600 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
          <div className="w-32 h-32 rounded-full bg-accent-100 border-4 border-white shadow-lg relative z-10 flex items-center justify-center text-4xl font-black text-primary-700 overflow-hidden">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt=""
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              user.name[0]?.toUpperCase() || '?'
            )}
          </div>
        </div>

        <div className="text-center md:text-left space-y-3 relative z-10">
          <h1 className="text-3xl font-black text-stone-900">{user.name}</h1>
          {user.email ? <p className="text-stone-500 text-sm">{user.email}</p> : null}
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            {user.registeredLabel ? (
              <div className="flex items-center gap-2 text-sm text-stone-500 bg-stone-50 px-3 py-1.5 rounded-full">
                <Calendar size={14} />
                {user.registeredLabel}
              </div>
            ) : null}
            <div className="flex items-center gap-2 text-sm text-primary-600 bg-accent-100 px-3 py-1.5 rounded-full font-bold">
              <Shield size={14} />
              Роль: {user.role}
            </div>
          </div>
          {accountExtras ? (
            <div className="w-full mt-6 pt-6 border-t border-stone-100 text-left">{accountExtras}</div>
          ) : null}
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex border-b border-stone-200 overflow-x-auto scrollbar-hide gap-8">
          <TabButton
            active={activeTab === 'reading'}
            onClick={() => setActiveTab('reading')}
            icon={<BookOpen size={18} />}
            label="Читаю"
            count={reading.length}
          />
          <TabButton
            active={activeTab === 'bookmarks'}
            onClick={() => setActiveTab('bookmarks')}
            icon={<Bookmark size={18} />}
            label="В планах"
            count={planned.length}
          />
          <TabButton
            active={activeTab === 'read'}
            onClick={() => setActiveTab('read')}
            icon={<CheckCircle size={18} />}
            label="Прочитано"
            count={completed.length}
          />
          <TabButton
            active={activeTab === 'reviews'}
            onClick={() => setActiveTab('reviews')}
            icon={<MessageSquare size={18} />}
            label="Отзывы"
            count={reviews.length}
          />
        </div>

        <div className="min-h-[200px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {activeTab === 'reading' && reading.map(renderHorizontalCard)}
              {activeTab === 'bookmarks' && planned.map(renderHorizontalCard)}
              {activeTab === 'read' && completed.map(renderHorizontalCard)}
              {activeTab === 'reviews' && (
                <div className="col-span-full text-stone-500 text-sm">
                  {reviews.length ? reviews.map(review => <article key={review.ID} className="mb-4 border-b pb-3"><button onClick={() => onBookSelect(String(review.books.ID))}>{review.books.BOOK_NAME}</button><p>Оценка: {review.RATING} из 5</p><p>{review.FEEDBACK}</p></article>) : 'Вы ещё не оставляли отзывов.'}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
