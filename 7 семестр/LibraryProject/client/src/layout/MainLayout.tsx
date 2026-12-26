import { Outlet } from 'react-router-dom';
import Navbar from '../ui/layout/Navbar';

type MainLayoutProps = {
  isAuth: boolean;
  isAdmin: boolean;
  onLogout: () => void;
  onHome: () => void;
};

export default function MainLayout({ isAuth, isAdmin, onLogout, onHome }: MainLayoutProps) {
  return (
    <div className="min-h-screen min-w-0 bg-[#fdfaf6] flex flex-col text-stone-800 overflow-x-hidden">
      <Navbar isAuth={isAuth} isAdmin={isAdmin} onLogout={onLogout} onHome={onHome} />
      <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden pt-16 min-h-[calc(100vh-4rem)]">
        <Outlet />
      </main>
    </div>
  );
}
