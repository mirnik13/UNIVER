import { Link } from 'react-router-dom';
import { ArrowLeft, Star, Download, BookOpen, Bot } from 'lucide-react';
import type { Book } from '../../types/book';
import { useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { LOGIN_ROUTE } from '../../utils/consts';

export type DownloadFormat = 'epub' | 'fb2' | 'pdf';
const formats: DownloadFormat[] = ['epub', 'fb2', 'pdf'];

export type BookDetailsProps = {
  book: Book;
  onBack: () => void;
  onStartReading: () => void;
  /** Есть ли файл книги (для кнопки чтения / подсказки гостю). */
  readUrl: string;
  /** Скачивание только для авторизованных; у гостя не передаётся. */
  onDownloadFile?: (format: DownloadFormat) => void | Promise<void>;
  originalFormat?: string;
  isAuth: boolean;
  summary: string;
  isGeneratingSummary: boolean;
  onGenerateSummary: () => void;
  /** Блок отзывов с бэкенда (react-bootstrap) */
  feedbackSlot?: ReactNode;
  onBookmark?: (status: 'READING' | 'PLANNED' | 'COMPLETED') => void;
  /** Текущий статус закладки (если уже есть). */
  bookmarkStatus?: 'READING' | 'PLANNED' | 'COMPLETED' | null;
  /** Краткое сообщение после сохранения закладки. */
  bookmarkMessage?: string;
};

export default function BookDetails({
  book,
  onBack,
  onStartReading,
  readUrl,
  onDownloadFile,
  originalFormat,
  isAuth,
  summary,
  isGeneratingSummary,
  onGenerateSummary,
  feedbackSlot,
  onBookmark,
  bookmarkStatus,
  bookmarkMessage,
}: BookDetailsProps) {
  const [selectedFormat, setSelectedFormat] = useState<DownloadFormat | null>(null);
  const [downloading, setDownloading] = useState(false);
  const format = selectedFormat || formats.find((value) => value === originalFormat) || 'epub';
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-6xl mx-auto py-8 px-4"
    >
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-stone-500 hover:text-primary-700 transition-colors mb-8 group bg-transparent border-0 cursor-pointer p-0"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        <span>Назад к списку</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-4 lg:col-span-3 space-y-6">
          <div className="rounded-2xl overflow-hidden shadow-2xl shadow-stone-200/50">
            <img
              src={book.cover}
              alt={book.title}
              className="w-full aspect-[2/3] object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="space-y-3">
            {readUrl && isAuth ? (
              <button
                type="button"
                onClick={onStartReading}
                className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-lg shadow-primary-200/20 transition-all active:scale-95 flex items-center justify-center gap-2 border-0 cursor-pointer"
              >
                <BookOpen size={20} />
                Читать онлайн
              </button>
            ) : null}
            {readUrl && !isAuth ? (
              <p className="text-center text-sm text-stone-500 px-1">
                Онлайн-чтение и скачивание файла доступны после{' '}
                <Link to={LOGIN_ROUTE} className="text-primary-600 font-semibold underline">
                  входа
                </Link>{' '}
                в аккаунт.
              </p>
            ) : null}
            {!readUrl ? (
              <p className="text-center text-sm text-stone-400 px-1">Файл книги для чтения не загружен.</p>
            ) : null}
            {readUrl && onDownloadFile ? (
              <div className="space-y-2">
              <label className="block text-sm font-semibold text-stone-700">
                Формат скачивания
                <select className="mt-1 w-full rounded-lg border border-stone-200 bg-white p-2" value={format} disabled={downloading} onChange={(event) => setSelectedFormat(event.target.value as DownloadFormat)}>
                  {formats.map((value) => <option key={value} value={value}>{value.toUpperCase()}{value === originalFormat ? ' (исходный)' : ''}</option>)}
                </select>
              </label>
              <button
                type="button"
                disabled={downloading}
                onClick={async () => {
                  setDownloading(true);
                  try { await onDownloadFile(format); } finally { setDownloading(false); }
                }}
                className="w-full py-3 bg-white border-2 border-stone-200 hover:border-primary-600 hover:text-primary-600 text-stone-700 font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download size={20} />
                {downloading ? 'Подготовка файла…' : `Скачать ${format.toUpperCase()}`}
              </button>
              </div>
            ) : null}
          </div>

          {isAuth && onBookmark && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                Мои списки чтения
              </span>
              <p className="text-[11px] text-stone-500 leading-snug">
                Книга попадёт в выбранный список; смотреть списки можно только в разделе «Профиль».
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['READING', 'Читаю'],
                    ['PLANNED', 'В планах'],
                    ['COMPLETED', 'Прочитано'],
                  ] as const
                ).map(([status, label]) => {
                  const active = bookmarkStatus === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => onBookmark(status)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-full border-0 cursor-pointer transition-colors ${
                        active
                          ? 'bg-primary-600 text-white ring-2 ring-primary-600/40 ring-offset-2'
                          : 'bg-accent-100 text-primary-700 hover:bg-primary-600 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              {bookmarkMessage ? (
                <p className="text-xs text-primary-700 font-semibold">{bookmarkMessage}</p>
              ) : null}
            </div>
          )}

          <div className="bg-white p-6 rounded-2xl border border-stone-100 flex flex-col items-center gap-2 shadow-sm">
            <span className="text-sm font-bold text-stone-400 uppercase tracking-wider">Рейтинг</span>
            <div className="flex items-center gap-1">
              {book.rating > 0 ? (
                [...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={20}
                    className={
                      i < Math.round(book.rating) ? 'text-amber-400 fill-amber-400' : 'text-stone-200'
                    }
                  />
                ))
              ) : (
                <span className="text-sm text-stone-400 font-sans font-medium">Нет оценок</span>
              )}
            </div>
            <span className="text-2xl font-black text-stone-900">
              {book.rating > 0 ? book.rating : '—'}
            </span>
          </div>
        </div>

        <div className="md:col-span-8 lg:col-span-9 space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {book.genres.map((genre) => (
                <span
                  key={genre}
                  className="px-3 py-1 bg-accent-100 text-primary-700 text-xs font-bold rounded-full uppercase tracking-tight"
                >
                  {genre}
                </span>
              ))}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-stone-900 leading-tight">
              {book.title}
            </h1>
            <p className="text-xl">
              <span className="text-stone-400">Автор: </span>
              <span className="text-primary-600 font-semibold">{book.author}</span>
            </p>
          </div>

          <div className="prose prose-stone max-w-none">
            <h3 className="text-xl font-bold text-stone-900 mb-4">Аннотация</h3>
            <p className="text-lg text-stone-600 leading-relaxed italic border-l-4 border-accent-100 pl-6">
              {book.description || 'Описание отсутствует.'}
            </p>
          </div>

          <div className="relative p-8 rounded-3xl bg-gradient-to-br from-primary-600/5 to-stone-500/5 border border-white/50 backdrop-blur-xl overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 p-8 text-primary-600/5 pointer-events-none">
              <Bot size={120} />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-600 text-white rounded-lg">
                  <Bot size={24} />
                </div>
                <h3 className="text-xl font-bold text-stone-900">✨ Интеллектуальный пересказ (AI)</h3>
              </div>

              {summary ? (
                <div className="bg-white/60 p-6 rounded-2xl text-stone-700 leading-relaxed whitespace-pre-wrap">
                  {summary}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-stone-500">
                    Краткое содержание подготовит настроенный сервис ИИ по данным библиотеки.
                  </p>
                  {isAuth ? (
                    <button
                      type="button"
                      onClick={onGenerateSummary}
                      disabled={isGeneratingSummary}
                      className="px-6 py-3 bg-primary-700 text-white font-bold rounded-xl hover:bg-stone-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-primary-200/20 border-0 cursor-pointer"
                    >
                      {isGeneratingSummary ? (
                        <>
                          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
                          Анализирую книгу...
                        </>
                      ) : (
                        'Сгенерировать краткое содержание'
                      )}
                    </button>
                  ) : (
                    <p className="text-stone-600 text-sm">Авторизуйтесь, чтобы запросить пересказ.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {feedbackSlot ? <div className="pt-4">{feedbackSlot}</div> : null}
        </div>
      </div>
    </motion.div>
  );
}
