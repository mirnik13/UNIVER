import type { GenreItem } from '../../types/book';

export type TagItem = {
  id: string;
  name: string;
};

export type AuthorItem = {
  id: string;
  name: string;
};

type SidebarProps = {
  genres: GenreItem[];
  selectedGenreId: string | null;
  onSelectGenre: (id: string | null) => void;
  authors: AuthorItem[];
  selectedAuthorId: string | null;
  onSelectAuthor: (id: string | null) => void;
  tags: TagItem[];
  selectedTagId: string | null;
  onSelectTag: (id: string | null) => void;
};

export default function Sidebar({
  genres,
  selectedGenreId,
  onSelectGenre,
  authors,
  selectedAuthorId,
  onSelectAuthor,
  tags,
  selectedTagId,
  onSelectTag,
}: SidebarProps) {
  return (
    <aside className="sticky top-24 w-64 p-8 flex flex-col gap-10 shrink-0 border-r border-stone-200 h-[calc(100vh-4rem)] hidden lg:flex">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-6">Жанры</h3>
        <ul className="flex flex-col gap-4">
          <li>
            <button
              type="button"
              onClick={() => onSelectGenre(null)}
              className={`text-sm transition-all flex items-center gap-2 bg-transparent border-0 cursor-pointer p-0 ${
                selectedGenreId === null
                  ? 'text-primary-700 font-semibold border-r-2 border-primary-600 pr-2'
                  : 'text-stone-600 hover:text-primary-600'
              }`}
            >
              Все жанры
            </button>
          </li>
          {genres.map((genre) => (
            <li key={genre.id}>
              <button
                type="button"
                onClick={() => onSelectGenre(genre.id)}
                className={`text-sm transition-all flex items-center gap-2 bg-transparent border-0 cursor-pointer p-0 text-left ${
                  selectedGenreId === genre.id
                    ? 'text-primary-700 font-semibold border-r-2 border-primary-600 pr-2'
                    : 'text-stone-600 hover:text-primary-600'
                }`}
              >
                {genre.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-6">Авторы</h3>
        <ul className="flex flex-col gap-4 max-h-48 overflow-y-auto pr-1">
          <li>
            <button
              type="button"
              onClick={() => onSelectAuthor(null)}
              className={`text-sm transition-all flex items-center gap-2 bg-transparent border-0 cursor-pointer p-0 ${
                selectedAuthorId === null
                  ? 'text-primary-700 font-semibold border-r-2 border-primary-600 pr-2'
                  : 'text-stone-600 hover:text-primary-600'
              }`}
            >
              Все авторы
            </button>
          </li>
          {authors.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => onSelectAuthor(a.id)}
                className={`text-sm transition-all flex items-center gap-2 bg-transparent border-0 cursor-pointer p-0 text-left ${
                  selectedAuthorId === a.id
                    ? 'text-primary-700 font-semibold border-r-2 border-primary-600 pr-2'
                    : 'text-stone-600 hover:text-primary-600'
                }`}
              >
                {a.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-6">Теги</h3>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => onSelectTag(null)}
            className={`text-left text-sm transition-all bg-transparent border-0 cursor-pointer p-0 ${
              selectedTagId === null
                ? 'text-primary-700 font-semibold border-r-2 border-primary-600 pr-2'
                : 'text-stone-600 hover:text-primary-600'
            }`}
          >
            Все теги
          </button>
          {tags.length === 0 ? (
            <p className="text-xs text-stone-400 leading-relaxed">
              Тегов пока нет. Добавьте их в админке и привяжите к книгам.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => {
                const active = selectedTagId === tag.id;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => onSelectTag(active ? null : tag.id)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer border-0 ${
                      active
                        ? 'bg-primary-600 text-white shadow-sm'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-primary-800'
                    }`}
                  >
                    #{tag.name.toLowerCase()}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
