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
  const filters = [
    { label: 'Жанры', all: 'Все жанры', items: genres, selected: selectedGenreId, change: onSelectGenre },
    { label: 'Авторы', all: 'Все авторы', items: authors, selected: selectedAuthorId, change: onSelectAuthor },
    { label: 'Теги', all: 'Все теги', items: tags, selected: selectedTagId, change: onSelectTag },
  ];

  return (
    <aside className="w-full lg:sticky lg:top-24 lg:w-64 self-start shrink-0 border-b lg:border-b-0 lg:border-r border-stone-200 p-4 lg:p-6">
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
        {filters.map(({ label, all, items, selected, change }) => (
          <label key={label} className="min-w-0 text-sm font-semibold text-stone-700">
            {label}
            <select className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2" value={selected ?? ''} onChange={(event) => change(event.target.value || null)}>
              <option value="">{all}</option>
              {items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
        ))}
      </div>
    </aside>
  );
}
