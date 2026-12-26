import { useContext, useEffect, useState, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { Context } from './context';
import { check } from './http/userAPI';
import MainLayout from './layout/MainLayout';
import CatalogPage from './pages/CatalogPage';
import BookPageStitch from './pages/BookPageStitch';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import AdminAnalyticsPage from './pages/AdminAnalyticsPage';
import {
  ADMIN_ROUTE,
  ADMIN_ANALYTICS_ROUTE,
  BOOK_ROUTE,
  LOGIN_ROUTE,
  MAIN_ROUTE,
  PROFILE_ROUTE,
  REGISTRATION_ROUTE,
} from './utils/consts';

function RequireAuth({ children, adminOnly }: { children: ReactNode; adminOnly?: boolean }) {
  const { user } = useContext(Context)!;
  if (!user.isAuth) {
    return <Navigate to={LOGIN_ROUTE} replace />;
  }
  const role = (user.user as { role?: string }).role;
  if (adminOnly && role !== 'ADMIN') {
    return <Navigate to={MAIN_ROUTE} replace />;
  }
  return children;
}

const App = observer(() => {
  const { user } = useContext(Context)!;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    check()
      .then((data) => {
        user.setUser(data);
        user.setIsAuth(true);
      })
      .catch(() => {
        /* не авторизован */
      })
      .finally(() => setLoading(false));
  }, [user]);

  const logout = () => {
    localStorage.removeItem('token');
    user.setIsAuth(false);
    user.setUser({});
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdfaf6] text-stone-500">
        Загрузка...
      </div>
    );
  }

  const role = (user.user as { role?: string }).role;
  const isAdmin = role === 'ADMIN';

  return (
    <Routes>
      <Route
        element={
          <MainLayout isAuth={user.isAuth} isAdmin={isAdmin} onLogout={logout} onHome={() => {}} />
        }
      >
        <Route path={MAIN_ROUTE} element={<CatalogPage />} />
        <Route path={`${BOOK_ROUTE}/:id`} element={<BookPageStitch />} />
        <Route path={LOGIN_ROUTE} element={<AuthPage />} />
        <Route path={REGISTRATION_ROUTE} element={<AuthPage />} />
        <Route
          path={PROFILE_ROUTE}
          element={
            <RequireAuth>
              <ProfilePage />
            </RequireAuth>
          }
        />
        <Route
          path={ADMIN_ANALYTICS_ROUTE}
          element={
            <RequireAuth adminOnly>
              <AdminAnalyticsPage />
            </RequireAuth>
          }
        />
        <Route
          path={ADMIN_ROUTE}
          element={
            <RequireAuth adminOnly>
              <AdminPage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to={MAIN_ROUTE} replace />} />
      </Route>
    </Routes>
  );
});

export default App;
