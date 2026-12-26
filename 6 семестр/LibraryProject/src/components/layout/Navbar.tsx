import { Search, User, LogOut } from "lucide-react";
import { useState } from "react";

interface NavbarProps {
  onProfileClick: () => void;
  onHomeClick: () => void;
  onAdminClick: () => void;
  onRegisterClick: () => void;
}

export default function Navbar({ onProfileClick, onHomeClick, onAdminClick, onRegisterClick }: NavbarProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <nav className="h-16 w-full bg-white/90 border-b border-stone-200 flex items-center justify-between px-8 shrink-0 fixed top-0 z-50 backdrop-blur-sm">
      <div className="flex items-center gap-2 cursor-pointer" onClick={onHomeClick}>
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-white rounded-sm"></div>
        </div>
        <span className="text-xl font-bold tracking-tight text-primary-700">BookHub</span>
      </div>

      <div className="flex-1 max-w-lg px-8 hidden sm:block">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Поиск по книгам, авторам..." 
            className="w-full bg-stone-100/50 border border-stone-200 rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary-600/20 focus:border-primary-600 outline-none transition-all placeholder:text-stone-400"
          />
          <div className="absolute left-3 top-2.5 text-stone-400">
            <Search size={16} />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {isLoggedIn ? (
          <div className="flex items-center gap-4">
            <button 
              onClick={onAdminClick}
              className="text-sm font-bold text-primary-700 hover:text-primary-800 bg-accent-100 px-3 py-1.5 rounded-full transition-all"
            >
              Админ
            </button>
            <button 
              onClick={onProfileClick}
              className="text-sm font-medium text-stone-600 hover:text-primary-600"
            >
              Профиль
            </button>
            <button 
              onClick={() => {
                setIsLoggedIn(false);
                onHomeClick();
              }}
              className="text-sm font-medium text-stone-600 hover:text-primary-600 flex items-center gap-1"
            >
              <LogOut size={16} />
              <span className="hidden md:inline">Выйти</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsLoggedIn(true)}
              className="text-sm font-medium text-stone-600 hover:text-primary-600"
            >
              Войти
            </button>
            <button 
              onClick={onRegisterClick}
              className="bg-primary-600 text-white px-5 py-2 rounded-full text-sm font-medium shadow-sm hover:bg-primary-700 transition-colors"
            >
              Регистрация
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
