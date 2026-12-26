import { useContext, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { Context } from '../context';
import { fetchAuthors, fetchAllBooks, fetchGenres, fetchHomeSections, fetchTags } from '../http/bookAPI';
import { semanticSearch } from '../http/llmAPI';
import { mapApiBookToUi, type ApiBook } from '../lib/mapBook';
import type { Book, GenreItem } from '../types/book';
import Hero from '../ui/home/Hero';
import Sidebar from '../ui/home/Sidebar';
import type { AuthorItem } from '../ui/home/Sidebar';
import BookGrid, { type CatalogSort } from '../ui/home/BookGrid';
import HomeCatalogSections, { type HomeSectionsPayload } from '../ui/home/HomeCatalogSections';
import { BOOK_ROUTE, LOGIN_ROUTE } from '../utils/consts';
import { Search } from 'lucide-react';

const CatalogPage = observer(() => {
  const { book, user } = useContext(Context)!;
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [useAiSearch, setUseAiSearch] = useState(false);
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [allBooks, setAllBooks] = useState<ApiBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [homeSections, setHomeSections] = useState<HomeSectionsPayload | null>(null);
  const [homeSectionsLoading, setHomeSectionsLoading] = useState(true);
  const [selectedGenreId, setSelectedGenreId] = useState<string | null>(null);
  const [selectedAuthorId, setSelectedAuthorId] = useState<string | null>(null);
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<CatalogSort>('default');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([fetchGenres(), fetchTags(), fetchAuthors(), fetchAllBooks()])
      .then(([genres, tags, authorsData, booksData]) => {
        if (cancelled) return;
        book.setGenres(genres);
        book.setTags(tags);
        book.setAuthors(authorsData || []);
        const list = booksData as ApiBook[];
        setAllBooks(list);
        book.setBooks(list);
        book.setTotalCount(list.length);
      })
      .catch(() => { if (!cancelled) setLoadError('Не удалось загрузить каталог. Обновите страницу.'); })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [book]);

  useEffect(() => {
    let cancelled = false;
    setHomeSectionsLoading(true);
    fetchHomeSections(8)
      .then((data: HomeSectionsPayload) => {
        if (!cancelled) setHomeSections(data);
      })
      .catch(() => {
        if (!cancelled) setHomeSections(null);
      })
      .finally(() => {
        if (!cancelled) setHomeSectionsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const genreItems: GenreItem[] = useMemo(
    () =>
      (book.genres || []).map((g: { ID?: number; GENRE_NAME?: string }) => ({
        id: String(g.ID),
        name: g.GENRE_NAME || 'Жанр',
      })),
    [book.genres]
  );

  const tagItems = useMemo(
    () =>
      (book.tags || []).map((t: { ID?: number; TAG_NAME?: string }) => ({
        id: String(t.ID),
        name: t.TAG_NAME || 'Тег',
      })),
    [book.tags]
  );

  const authorItems: AuthorItem[] = useMemo(
    () =>
      (book.authors || []).map((a: { ID?: number; AUTHOR_NAME?: string }) => ({
        id: String(a.ID),
        name: a.AUTHOR_NAME || 'Автор',
      })),
    [book.authors]
  );

  /** Жанр, автор и тег можно сочетать. */
  const filteredByGenreAndTag = useMemo(() => {
    let list = allBooks;
    if (selectedGenreId) {
      const gid = Number(selectedGenreId);
      list = list.filter((b) => (b.book_genre || []).some((x) => x.GENREID === gid));
    }
    if (selectedAuthorId) {
      const aid = Number(selectedAuthorId);
      list = list.filter((b) =>
        (b.book_author || []).some((x) => x.AUTHORID === aid || x.authors?.ID === aid)
      );
    }
    if (selectedTagId) {
      const tid = Number(selectedTagId);
      list = list.filter((b) => (b.book_tag || []).some((x) => x.TAGID === tid));
    }
    return list;
  }, [allBooks, selectedGenreId, selectedAuthorId, selectedTagId]);

  const applyTextFilter = (list: ApiBook[], q: string) => {
    const t = q.trim().toLowerCase();
    if (!t) return list;
    return list.filter((b) => String(b.BOOK_NAME || '').toLowerCase().includes(t));
  };

  const handleClassicSearch = () => {
    const next = applyTextFilter(filteredByGenreAndTag, searchText);
    book.setBooks(next);
  };

  const handleAiSearch = async () => {
    if (!user.isAuth) {
      handleClassicSearch();
      return;
    }
    const q = searchText.trim();
    if (!q) {
      book.setBooks(filteredByGenreAndTag);
      return;
    }
    try {
      setIsAiSearching(true);
      const { ids = [] } = await semanticSearch(q);
      const rank = new Map<number, number>((ids as number[]).map((id, index) => [id, index]));
      const next = filteredByGenreAndTag
        .filter((b) => rank.has(b.ID))
        .sort((a, b) => (rank.get(a.ID) ?? 0) - (rank.get(b.ID) ?? 0));
      book.setBooks(next);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'Ошибка умного поиска');
    } finally {
      setIsAiSearching(false);
    }
  };

  const runSearch = () => {
    if (useAiSearch && user.isAuth) void handleAiSearch();
    else handleClassicSearch();
  };

  useEffect(() => {
    if (!user.isAuth && useAiSearch) setUseAiSearch(false);
  }, [user.isAuth, useAiSearch]);

  useEffect(() => {
    if (!searchText.trim()) {
      book.setBooks(filteredByGenreAndTag);
      return;
    }
    if (!useAiSearch) {
      book.setBooks(applyTextFilter(filteredByGenreAndTag, searchText));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredByGenreAndTag]);

  const sortedApiBooks = useMemo(() => {
    const list = [...(book.books as ApiBook[])];
    switch (sortBy) {
      case 'title_asc':
        list.sort((a, b) =>
          String(a.BOOK_NAME || '').localeCompare(String(b.BOOK_NAME || ''), 'ru', { sensitivity: 'base' })
        );
        break;
      case 'title_desc':
        list.sort((a, b) =>
          String(b.BOOK_NAME || '').localeCompare(String(a.BOOK_NAME || ''), 'ru', { sensitivity: 'base' })
        );
        break;
      case 'author_asc':
        list.sort((a, b) => {
          const na = a.book_author?.[0]?.authors?.AUTHOR_NAME || '';
          const nb = b.book_author?.[0]?.authors?.AUTHOR_NAME || '';
          return String(na).localeCompare(String(nb), 'ru', { sensitivity: 'base' });
        });
        break;
      case 'newest':
        list.sort((a, b) => {
          const ta = a.DATA_ADD ? new Date(a.DATA_ADD).getTime() : 0;
          const tb = b.DATA_ADD ? new Date(b.DATA_ADD).getTime() : 0;
          return tb - ta;
        });
        break;
      default:
        list.sort((a, b) => a.ID - b.ID);
    }
    return list;
  }, [book.books, sortBy]);

  const uiBooks: Book[] = useMemo(() => sortedApiBooks.map((b) => mapApiBookToUi(b)), [sortedApiBooks]);

  return (
    <div className="flex flex-col lg:flex-row flex-1 min-w-0 w-full">
      <Sidebar
        genres={genreItems}
        selectedGenreId={selectedGenreId}
        onSelectGenre={(id) => {
          setSelectedGenreId(id);
          setSearchText('');
        }}
        authors={authorItems}
        selectedAuthorId={selectedAuthorId}
        onSelectAuthor={(id) => {
          setSelectedAuthorId(id);
          setSearchText('');
        }}
        tags={tagItems}
        selectedTagId={selectedTagId}
        onSelectTag={(id) => {
          setSelectedTagId(id);
          setSearchText('');
        }}
      />
      <div className="flex-1 min-w-0 p-4 sm:p-8 lg:p-12 max-w-[1600px] mx-auto w-full">
        {loadError && <p role="alert">{loadError}</p>}
        <Hero />
        <HomeCatalogSections
          data={homeSections}
          loading={homeSectionsLoading}
          onBookSelect={(id) => navigate(`${BOOK_ROUTE}/${id}`)}
        />
        <div className="mb-8 max-w-2xl">
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <div className="relative flex-1 min-w-0">
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    runSearch();
                  }
                }}
                placeholder={
                  user.isAuth ? 'Поиск по названию или смыслу (ИИ)…' : 'Поиск по названию…'
                }
                className="w-full bg-stone-100/50 border border-stone-200 rounded-full py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary-600/20 focus:border-primary-600 outline-none"
              />
              <div className="absolute left-3 top-2.5 text-stone-400 pointer-events-none">
                <Search size={16} />
              </div>
            </div>
            <button
              type="button"
              onClick={() => runSearch()}
              disabled={isAiSearching}
              className="shrink-0 px-6 py-2.5 rounded-full text-sm font-bold bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 border-0 cursor-pointer"
            >
              {isAiSearching ? 'Поиск…' : 'Найти'}
            </button>
          </div>
          {user.isAuth ? (
            <label className="flex items-center gap-2 text-xs text-stone-500 mt-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useAiSearch}
                onChange={(e) => setUseAiSearch(e.target.checked)}
                className="rounded border-stone-300"
              />
              Умный поиск (ИИ)
            </label>
          ) : (
            <p className="text-xs text-stone-500 mt-3">
              Умный поиск (ИИ) доступен после{' '}
              <Link to={LOGIN_ROUTE} className="text-primary-700 font-semibold underline">
                входа
              </Link>{' '}
              в аккаунт.
            </p>
          )}
        </div>
        <BookGrid
          books={uiBooks}
          loading={loading}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onBookSelect={(id) => navigate(`${BOOK_ROUTE}/${id}`)}
        />
      </div>
    </div>
  );
});

export default CatalogPage;
