import { GENRES, POPULAR_TAGS } from "../../constants";
import * as LucideIcons from "lucide-react";
import { LucideIcon } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="sticky top-24 w-64 p-8 flex flex-col gap-10 shrink-0 border-r border-stone-200 h-[calc(100vh-4rem)] hidden lg:flex">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-6">Жанры</h3>
        <ul className="flex flex-col gap-4">
          {GENRES.map((genre, idx) => (
            <li key={genre.id}>
              <a 
                href={`#${genre.id}`} 
                className={`text-sm transition-all flex items-center gap-2 ${
                  idx === 0 
                  ? "text-primary-700 font-semibold border-r-2 border-primary-600 pr-2" 
                  : "text-stone-600 hover:text-primary-600"
                }`}
              >
                {genre.name}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-6">Популярные теги</h3>
        <div className="flex flex-wrap gap-2">
          {POPULAR_TAGS.map((tag, idx) => (
            <span 
              key={tag}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-default transition-colors ${
                idx === 0 
                ? "bg-accent-100 text-primary-700" 
                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              #{tag.toLowerCase()}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}
