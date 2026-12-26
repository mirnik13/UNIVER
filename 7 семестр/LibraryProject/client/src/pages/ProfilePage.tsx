import {
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { Context } from '../context';
import { fetchBookmarks } from '../http/bookmarkAPI';
import { $authHost } from '../http';
import { updateProfile } from '../http/userAPI';
import { PASSWORD_RULES_HINT, validateProfileForm, type FieldErrors } from '../lib/authValidation';
import { mapApiBookToUi, type ApiBook } from '../lib/mapBook';
import Profile from '../ui/profile/Profile';
import { BOOK_ROUTE } from '../utils/consts';
import { getPublicFileUrl } from '../utils/publicUrl';

type BookmarkRow = {
  STATUS_READING?: string | null;
  books?: ApiBook | null;
};

const ProfilePage = observer(() => {
  const { user } = useContext(Context)!;
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<{ ID: number; FEEDBACK: string; RATING: number; books: { ID: number; BOOK_NAME: string } }[]>([]);
  const [rows, setRows] = useState<BookmarkRow[]>([]);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFieldErrors, setProfileFieldErrors] = useState<FieldErrors>({});
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const u = user.user as { userName?: string; email?: string; role?: string; avatar?: string | null };
  const syncFormFromUser = () => {
    setEditName(u.userName || '');
    setEditEmail(u.email || '');
    setEditPassword('');
  };

  useEffect(() => {
    syncFormFromUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u.userName, u.email]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const onPickAvatar = (ev: ChangeEvent<HTMLInputElement>) => {
    const f = ev.target.files?.[0];
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/i.test(f.type)) {
      alert('Выберите изображение JPG, PNG или WebP');
      ev.target.value = '';
      return;
    }
    if (f.size > 2 * 1024 * 1024) {
      alert('Файл не больше 2 МБ');
      ev.target.value = '';
      return;
    }
    setAvatarFile(f);
    setAvatarPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(f);
    });
  };

  const clearAvatarPick = () => {
    setAvatarFile(null);
    setAvatarPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  };

  useEffect(() => {
    $authHost.get('feedback/mine').then(({ data }) => setReviews(data)).catch(() => setReviews([]));
    fetchBookmarks()
      .then((data: BookmarkRow[]) => setRows(data))
      .catch(() => setRows([]));
  }, []);

  const { reading, planned, completed } = useMemo(() => {
    const r: ApiBook[] = [];
    const p: ApiBook[] = [];
    const c: ApiBook[] = [];
    for (const row of rows) {
      const b = row.books;
      if (!b) continue;
      const st = row.STATUS_READING;
      if (st === 'READING') r.push(b);
      else if (st === 'PLANNED') p.push(b);
      else if (st === 'COMPLETED') c.push(b);
    }
    return {
      reading: r.map(mapApiBookToUi),
      planned: p.map(mapApiBookToUi),
      completed: c.map(mapApiBookToUi),
    };
  }, [rows]);

  const savedAvatarUrl = u.avatar ? getPublicFileUrl(u.avatar) : '';

  const profileUser = {
    name: u.userName || u.email || 'Читатель',
    email: u.email,
    role: u.role === 'ADMIN' ? 'Администратор' : 'Пользователь',
    registeredLabel: undefined as string | undefined,
    avatarUrl: avatarPreview || savedAvatarUrl || undefined,
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user.isAuth) return;
    setProfileFieldErrors({});
    const pErr = validateProfileForm(editName, editEmail, editPassword);
    if (Object.keys(pErr).length > 0) {
      setProfileFieldErrors(pErr);
      return;
    }
    try {
      setSavingProfile(true);
      const fd = new FormData();
      fd.append('userName', editName.trim());
      fd.append('email', editEmail.trim());
      if (editPassword.trim()) fd.append('password', editPassword.trim());
      if (avatarFile) fd.append('avatar', avatarFile);
      const decoded = await updateProfile(fd);
      user.setUser(decoded);
      setEditPassword('');
      clearAvatarPick();
      alert('Профиль обновлён');
    } catch (err: unknown) {
      const e2 = err as { response?: { data?: { message?: string } } };
      alert(e2.response?.data?.message || 'Не удалось сохранить профиль');
    } finally {
      setSavingProfile(false);
    }
  };

  const accountForm =
    user.isAuth ? (
      <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
        <h3 className="text-sm font-bold text-stone-400 uppercase tracking-widest">Данные аккаунта</h3>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={avatarInputRef}
            id="pf-avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={onPickAvatar}
          />
          <label
            htmlFor="pf-avatar"
            className="text-sm font-semibold text-primary-700 hover:text-primary-800 cursor-pointer select-none"
          >
            Загрузить аватарку
          </label>
          {avatarFile ? (
            <button
              type="button"
              onClick={clearAvatarPick}
              className="text-sm text-stone-500 hover:text-stone-800 border-0 bg-transparent cursor-pointer"
            >
              Отмена
            </button>
          ) : null}
        </div>
        <div>
          <label className="block text-xs font-bold text-stone-500 mb-1" htmlFor="pf-name">
            Имя *
          </label>
          <input
            id="pf-name"
            className={`w-full rounded-xl border px-3 py-2 text-sm ${
              profileFieldErrors.userName ? 'border-red-400' : 'border-stone-200'
            }`}
            value={editName}
            onChange={(ev) => {
              setEditName(ev.target.value);
              setProfileFieldErrors((prev) => {
                const n = { ...prev };
                delete n.userName;
                return n;
              });
            }}
            maxLength={20}
          />
          {profileFieldErrors.userName ? (
            <p className="mt-1 text-xs text-red-600">{profileFieldErrors.userName}</p>
          ) : null}
        </div>
        <div>
          <label className="block text-xs font-bold text-stone-500 mb-1" htmlFor="pf-email">
            Email *
          </label>
          <input
            id="pf-email"
            type="email"
            className={`w-full rounded-xl border px-3 py-2 text-sm ${
              profileFieldErrors.email ? 'border-red-400' : 'border-stone-200'
            }`}
            value={editEmail}
            onChange={(ev) => {
              setEditEmail(ev.target.value);
              setProfileFieldErrors((prev) => {
                const n = { ...prev };
                delete n.email;
                return n;
              });
            }}
          />
          {profileFieldErrors.email ? (
            <p className="mt-1 text-xs text-red-600">{profileFieldErrors.email}</p>
          ) : null}
        </div>
        <div>
          <label className="block text-xs font-bold text-stone-500 mb-1" htmlFor="pf-pass">
            Новый пароль (необязательно)
          </label>
          <input
            id="pf-pass"
            type="password"
            className={`w-full rounded-xl border px-3 py-2 text-sm ${
              profileFieldErrors.password ? 'border-red-400' : 'border-stone-200'
            }`}
            value={editPassword}
            onChange={(ev) => {
              setEditPassword(ev.target.value);
              setProfileFieldErrors((prev) => {
                const n = { ...prev };
                delete n.password;
                return n;
              });
            }}
            autoComplete="new-password"
          />
          <p className="mt-1 text-xs text-stone-500">{PASSWORD_RULES_HINT}</p>
          {profileFieldErrors.password ? (
            <p className="mt-1 text-xs text-red-600">{profileFieldErrors.password}</p>
          ) : null}
        </div>
        <button
          type="submit"
          disabled={savingProfile}
          className="px-5 py-2 rounded-xl bg-primary-600 text-white text-sm font-bold border-0 cursor-pointer disabled:opacity-50"
        >
          {savingProfile ? 'Сохранение…' : 'Сохранить изменения'}
        </button>
      </form>
    ) : null;

  return (
    <Profile
      reviews={reviews}
      user={profileUser}
      reading={reading}
      planned={planned}
      completed={completed}
      onBookSelect={(id) => navigate(`${BOOK_ROUTE}/${id}`)}
      accountExtras={accountForm}
    />
  );
});

export default ProfilePage;
