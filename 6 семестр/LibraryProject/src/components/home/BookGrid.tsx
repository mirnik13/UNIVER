import { BOOKS } from "../../constants";
import BookCard from "./BookCard";
import { ListFilter } from "lucide-react";

interface BookGridProps {
  onBookSelect: (id: string) => void;
}

export default function BookGrid({ onBookSelect }: BookGridProps) {
  return (
    <div className="flex-1">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-stone-900">
          Популярные книги
        </h2>
        <button className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-stone-600 bg-white border border-stone-200 rounded-lg hover:border-primary-400 hover:text-primary-700 transition-all shadow-sm">
          <ListFilter size={18} />
          Сортировка
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
        {BOOKS.map((book) => (
          <BookCard key={book.id} book={book} onClick={() => onBookSelect(book.id)} />
        ))}
      </div>

      {/* Show more button */}
      <div className="mt-16 text-center">
        <button className="px-10 py-3 text-sm font-bold text-primary-700 border-2 border-accent-100 rounded-full hover:bg-white hover:border-primary-600 transition-all active:scale-95">
          Показать больше
        </button>
      </div>
    </div>
  );
}
