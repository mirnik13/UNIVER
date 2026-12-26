import { Star } from 'lucide-react';
import type { Book } from '../../types/book';

type BookCardProps = {
  book: Book;
  onClick: () => void;
};

export default function BookCard({ book, onClick }: BookCardProps) {
  const genreLabel = book.genres[0] || 'Книга';
  return (
    <button
      type="button"
      className="flex min-w-0 max-w-full flex-col group cursor-pointer text-left bg-transparent border-0 p-0 w-full"
      onClick={onClick}
    >
      <div className="relative aspect-[2/3] bg-gradient-to-br from-primary-600 to-stone-700 rounded-lg shadow-lg mb-4 flex items-end p-4 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-all" />
        <img
          src={book.cover}
          alt={book.title}
          className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-60 group-hover:scale-105 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="z-10 relative">
          <p className="text-[10px] uppercase font-bold opacity-80 mb-1 line-clamp-1">{genreLabel}</p>
          <div className="h-0.5 w-8 bg-white/40 group-hover:w-12 transition-all" />
        </div>
      </div>
      <h4 className="font-bold text-sm leading-tight mb-1 text-stone-900 group-hover:text-primary-600 transition-colors line-clamp-2">
        {book.title}
      </h4>
      <p className="text-xs text-stone-500 mb-2 line-clamp-1">{book.author}</p>
      <div className="flex items-center gap-1">
        <Star size={10} className="text-amber-400 fill-amber-400 shrink-0" />
        <span className="text-[11px] font-bold text-stone-700">{book.rating}</span>
      </div>
    </button>
  );
}
