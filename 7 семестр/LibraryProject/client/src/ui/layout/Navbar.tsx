import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import {
  ADMIN_ROUTE,
  LOGIN_ROUTE,
  MAIN_ROUTE,
  PROFILE_ROUTE,
  REGISTRATION_ROUTE,
} from '../../utils/consts';

type NavbarProps = {
  isAuth: boolean;
  isAdmin: boolean;
  onLogout: () => void;
  onHome: () => void;
};

export default function Navbar({ isAuth, isAdmin, onLogout, onHome }: NavbarProps) {
  const navigate = useNavigate();

  return (
    <nav className="h-16 w-full bg-white/90 border-b border-stone-200 flex items-center justify-between px-4 sm:px-8 shrink-0 fixed top-0 z-50 backdrop-blur-sm">
      <button
        type="button"
        className="flex items-center gap-2 cursor-pointer bg-transparent border-0 p-0"
        onClick={() => {
          onHome();
          navigate(MAIN_ROUTE);
        }}
      >
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-white rounded-sm" />
        </div>
        <span className="text-xl font-bold tracking-tight text-primary-700">BookHub</span>
      </button>

      <div className="flex-1 hidden sm:block" />

      <div className="flex items-center gap-2 sm:gap-4 shrink-0 [&_a]:[-webkit-tap-highlight-color:transparent]">
        {isAuth ? (
          <>
            {isAdmin && (
              <Link
                to={ADMIN_ROUTE}
                className="text-sm font-bold !no-underline !text-stone-800 hover:!text-stone-950 visited:!text-stone-800 focus-visible:!text-stone-800 active:!text-stone-900 bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-600/35 focus-visible:ring-offset-2"
              >
                Админ
              </Link>
            )}
            <Link
              to={PROFILE_ROUTE}
              className="text-sm font-medium !no-underline !text-stone-700 hover:!text-primary-700 visited:!text-stone-700 focus-visible:!text-stone-700 active:!text-stone-800 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-600/35 focus-visible:ring-offset-2 rounded-md px-1 py-0.5 -mx-1"
            >
              Профиль
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="text-sm font-medium text-stone-600 hover:text-primary-600 flex items-center gap-1 bg-transparent border-0 cursor-pointer"
            >
              <LogOut size={16} />
              <span className="hidden md:inline">Выйти</span>
            </button>
          </>
        ) : (
          <>
            <Link
              to={LOGIN_ROUTE}
              className="text-sm font-medium !no-underline !text-stone-700 hover:!text-stone-900 visited:!text-stone-700 focus-visible:!text-stone-700 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-600/35 focus-visible:ring-offset-2 rounded-md px-1 py-0.5 -mx-1"
            >
              Войти
            </Link>
            <Link
              to={REGISTRATION_ROUTE}
              className="bg-primary-600 !text-white hover:!text-white visited:!text-white px-4 sm:px-5 py-2 rounded-full text-sm font-medium shadow-sm hover:bg-primary-700 transition-colors !no-underline outline-none focus-visible:ring-2 focus-visible:ring-primary-600/50 focus-visible:ring-offset-2"
            >
              Регистрация
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
