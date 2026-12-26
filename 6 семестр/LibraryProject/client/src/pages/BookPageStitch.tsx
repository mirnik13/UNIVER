import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { Context } from '../context';
import { downloadBookFile, fetchOneBook } from '../http/bookAPI';
import { generateSummary } from '../http/llmAPI';
import { fetchBookmarkForBook, toggleBookmark } from '../http/bookmarkAPI';
import { mapApiBookToUi, type ApiBook } from '../lib/mapBook';
import type { Book } from '../types/book';
import BookDetails from '../ui/details/BookDetails';
import Reader from '../ui/reader/Reader';
import FeedbackSection from '../components/FeedbackSection';
import { getBookReadUrl } from '../utils/publicUrl';
import { MAIN_ROUTE } from '../utils/consts';

function fileFormatFromStoredName(name: string | null | undefined): string | undefined {
  if (!name) return undefined;
  const m = String(name).match(/\.([^.]+)$/i);
  return m?.[1]?.toLowerCase();
}

const BookPageStitch = observer(() => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(Context)!;
  const [apiBook, setApiBook] = useState<ApiBook | null>(null);
  const [uiBook, setUiBook] = useState<Book | null>(null);
  const [summary, setSummary] = useState('');
  const [isLlmLoading, setIsLlmLoading] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [bookmarkStatus, setBookmarkStatus] = useState<'READING' | 'PLANNED' | 'COMPLETED' | null>(null);
  const [bookmarkMessage, setBookmarkMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchOneBook(id).then((data: ApiBook) => {
      setApiBook(data);
      setUiBook(mapApiBookToUi(data));
      if (data.LLM_SUMMARY) setSummary(data.LLM_SUMMARY);
    });
  }, [id]);

  useEffect(() => {
    if (!apiBook?.ID || !user.isAuth) {
      setBookmarkStatus(null);
      return;
    }
    let cancelled = false;
    fetchBookmarkForBook(apiBook.ID)
      .then((row: { STATUS_READING?: string | null } | null) => {
        if (cancelled) return;
        const st = row?.STATUS_READING;
        if (st === 'READING' || st === 'PLANNED' || st === 'COMPLETED') setBookmarkStatus(st);
        else setBookmarkStatus(null);
      })
      .catch(() => {
        if (!cancelled) setBookmarkStatus(null);
      });
    return () => {
      cancelled = true;
    };
  }, [apiBook?.ID, user.isAuth]);

  useEffect(() => {
    if (!user.isAuth && isReading) setIsReading(false);
  }, [user.isAuth, isReading]);

  const getSummary = () => {
    const fromUrl = id != null && id !== '' ? Number(id) : NaN;
    const bookId = apiBook?.ID ?? (Number.isFinite(fromUrl) ? fromUrl : NaN);
    if (!Number.isInteger(bookId) || bookId < 1) return;
    setIsLlmLoading(true);
    generateSummary(bookId)
      .then((data: { summary?: string }) => {
        if (data?.summary) setSummary(data.summary);
      })
      .catch((e: { response?: { data?: { message?: string } } }) => {
        alert(e.response?.data?.message || 'Не удалось подключиться к ИИ');
      })
      .finally(() => setIsLlmLoading(false));
  };

  const handleBookmark = async (status: 'READING' | 'PLANNED' | 'COMPLETED') => {
    if (!apiBook) return;
    try {
      const data = (await toggleBookmark(apiBook.ID, status)) as { STATUS_READING?: string };
      const st = data?.STATUS_READING;
      if (st === 'READING' || st === 'PLANNED' || st === 'COMPLETED') setBookmarkStatus(st);
      else setBookmarkStatus(status);
      setBookmarkMessage('Список чтения обновлён');
      window.setTimeout(() => setBookmarkMessage(''), 2800);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      setBookmarkMessage(err.response?.data?.message || 'Не удалось сохранить закладку');
      window.setTimeout(() => setBookmarkMessage(''), 4000);
    }
  };

  const handleDownloadFile = async () => {
    if (!apiBook?.BOOK_FILE || !user.isAuth) return;
    try {
      const blob = await downloadBookFile(apiBook.ID);
      const extMatch = apiBook.BOOK_FILE.match(/\.[^.]+$/);
      const ext = extMatch ? extMatch[0] : '';
      const safeName = (apiBook.BOOK_NAME || 'book')
        .replace(/[<>:"/\\|?*]/g, '_')
        .trim()
        .slice(0, 120);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName || 'book'}${ext}`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'Не удалось скачать файл');
    }
  };

  if (!uiBook || !apiBook) {
    return (
      <div className="flex justify-center items-center min-h-[40vh] text-stone-500">Загрузка...</div>
    );
  }

  const fileUrl = apiBook.BOOK_FILE ? getBookReadUrl(apiBook.ID) : '';

  if (isReading && user.isAuth) {
    return (
      <Reader
        book={uiBook}
        bookId={apiBook.ID}
        fileUrl={fileUrl}
        fileFormat={fileFormatFromStoredName(apiBook.BOOK_FILE)}
        onBack={() => setIsReading(false)}
      />
    );
  }

  return (
    <BookDetails
      book={uiBook}
      onBack={() => navigate(MAIN_ROUTE)}
      onStartReading={() => {
        if (user.isAuth) setIsReading(true);
      }}
      readUrl={fileUrl}
      onDownloadFile={user.isAuth ? handleDownloadFile : undefined}
      isAuth={user.isAuth}
      summary={summary}
      isGeneratingSummary={isLlmLoading}
      onGenerateSummary={getSummary}
      onBookmark={user.isAuth ? handleBookmark : undefined}
      bookmarkStatus={user.isAuth ? bookmarkStatus : null}
      bookmarkMessage={user.isAuth ? bookmarkMessage : undefined}
      feedbackSlot={<FeedbackSection bookId={apiBook.ID} />}
    />
  );
});

export default BookPageStitch;
