import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminPanel from '../ui/admin/AdminPanel';
import CreateGenre from '../components/modals/CreateGenre';
import CreateAuthor from '../components/modals/CreateAuthor';
import CreateTag from '../components/modals/CreateTag';
import CreateBook from '../components/modals/CreateBook';
import EditBookModal from '../components/modals/EditBookModal';
import ManageClassifiersModal from '../components/modals/ManageClassifiersModal';
import UsersModerationModal from '../components/modals/UsersModerationModal';
import LlmSettingsModal from '../components/modals/LlmSettingsModal';
import ModerationFeedbackModal from '../components/modals/ModerationFeedbackModal';
import { deleteBook, fetchAllBooks } from '../http/bookAPI';
import { fetchUsersAdmin } from '../http/userAPI';
import { mapApiBookToUi, type ApiBook } from '../lib/mapBook';
import { ADMIN_ANALYTICS_ROUTE } from '../utils/consts';

export default function AdminPage() {
  const navigate = useNavigate();
  const [genreVisible, setGenreVisible] = useState(false);
  const [authorVisible, setAuthorVisible] = useState(false);
  const [tagVisible, setTagVisible] = useState(false);
  const [bookVisible, setBookVisible] = useState(false);
  const [llmSettingsVisible, setLlmSettingsVisible] = useState(false);
  const [moderationVisible, setModerationVisible] = useState(false);
  const [classifiersVisible, setClassifiersVisible] = useState(false);
  const [usersVisible, setUsersVisible] = useState(false);
  const [editBookId, setEditBookId] = useState<number | null>(null);
  const [books, setBooks] = useState<ApiBook[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [userCount, setUserCount] = useState<number | null>(null);

  const loadBooks = () => {
    setLoadingBooks(true);
    setLoadError('');
    fetchAllBooks()
      .then((data) => setBooks(data as ApiBook[]))
      .catch(() => setLoadError('Не удалось загрузить каталог.'))
      .finally(() => setLoadingBooks(false));
  };

  useEffect(() => {
    loadBooks();
  }, []);

  useEffect(() => {
    fetchUsersAdmin()
      .then((list: unknown) => {
        setUserCount(Array.isArray(list) ? list.length : null);
      })
      .catch(() => setUserCount(null));
  }, []);

  const handleDeleteBook = async (id: string) => {
    const ok = window.confirm('Удалить книгу? Действие необратимо.');
    if (!ok) return;
    try {
      setDeletingId(id);
      await deleteBook(Number(id));
      setBooks((prev) => prev.filter((b) => String(b.ID) !== id));
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'Не удалось удалить книгу');
    } finally {
      setDeletingId(null);
    }
  };

  const uiBooks = books.map(mapApiBookToUi);

  return (
    <>
      <AdminPanel
        bookCount={books.length}
        userCount={userCount}
        books={uiBooks}
        loading={loadingBooks}
        onAddBook={() => setBookVisible(true)}
        onAddGenre={() => setGenreVisible(true)}
        onAddAuthor={() => setAuthorVisible(true)}
        onAddTag={() => setTagVisible(true)}
        loadError={loadError}
        onLlmSettings={() => setLlmSettingsVisible(true)}
        onModeration={() => setModerationVisible(true)}
        onAnalytics={() => navigate(ADMIN_ANALYTICS_ROUTE)}
        onManageClassifiers={() => setClassifiersVisible(true)}
        onManageUsers={() => setUsersVisible(true)}
        onEditBook={(id) => setEditBookId(Number(id))}
        onDeleteBook={handleDeleteBook}
        deletingId={deletingId}
      />

      <CreateGenre show={genreVisible} onHide={() => setGenreVisible(false)} />
      <CreateAuthor show={authorVisible} onHide={() => setAuthorVisible(false)} />
      <CreateTag show={tagVisible} onHide={() => setTagVisible(false)} />
      <CreateBook
        show={bookVisible}
        onHide={() => {
          setBookVisible(false);
          loadBooks();
        }}
      />
      <LlmSettingsModal show={llmSettingsVisible} onHide={() => setLlmSettingsVisible(false)} />
      <ModerationFeedbackModal show={moderationVisible} onHide={() => setModerationVisible(false)} />
      <ManageClassifiersModal show={classifiersVisible} onHide={() => { setClassifiersVisible(false); loadBooks(); }} />
      <UsersModerationModal
        show={usersVisible}
        onHide={() => {
          setUsersVisible(false);
          fetchUsersAdmin()
            .then((list: unknown) => setUserCount(Array.isArray(list) ? list.length : null))
            .catch(() => {});
        }}
      />
      {editBookId ? (
        <EditBookModal
          show
          bookId={editBookId}
          onHide={() => {
            setEditBookId(null);
            loadBooks();
          }}
        />
      ) : null}
    </>
  );
}

