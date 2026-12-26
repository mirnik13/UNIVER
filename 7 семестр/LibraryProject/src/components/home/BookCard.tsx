import { Star } from "lucide-react";
import { Book } from "../../types";

interface BookCardProps {
  book: Book;
  key?: string;
  onClick: () => void;
}

export default function BookCard({ book, onClick }: BookCardProps) {
  return (
    <div className="flex flex-col group cursor-pointer" onClick={onClick}>
      <div className="relative aspect-[2/3] bg-gradient-to-br from-primary-600 to-stone-700 rounded-lg shadow-lg mb-4 flex items-end p-4 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-all"></div>
        <img
          src={book.cover}
          alt={book.title}
          className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-60 group-hover:scale-105 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="z-10 relative">
          <p className="text-[10px] uppercase font-bold opacity-80 mb-1">{book.genres[0]}</p>
          <div className="h-0.5 w-8 bg-white/40 group-hover:w-12 transition-all"></div>
        </div>
      </div>
      <h4 className="font-bold text-sm leading-tight mb-1 text-stone-900 group-hover:text-primary-600 transition-colors line-clamp-1">
        {book.title}
      </h4>
      <p className="text-xs text-stone-500 mb-2">{book.author}</p>
      <div className="flex items-center gap-1">
        <Star size={10} className="text-amber-400 fill-amber-400" />
        <span className="text-[11px] font-bold text-stone-700">{book.rating}</span>
      </div>
    </div>
  );
}
