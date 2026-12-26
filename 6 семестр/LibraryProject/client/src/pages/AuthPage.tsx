import { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { Book, Lock, Mail, User } from 'lucide-react';
import { motion } from 'motion/react';
import { Context } from '../context';
import { login, registration } from '../http/userAPI';
import { LOGIN_ROUTE, MAIN_ROUTE, REGISTRATION_ROUTE } from '../utils/consts';
import {
  PASSWORD_RULES_HINT,
  validateLoginForm,
  validateRegistrationForm,
  type FieldErrors,
} from '../lib/authValidation';

const AuthPage = observer(() => {
  const { user } = useContext(Context)!;
  const location = useLocation();
  const navigate = useNavigate();
  const isLogin = location.pathname === LOGIN_ROUTE;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    setFieldErrors({});
  }, [isLogin]);

  const clearFieldError = (key: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const submit = async () => {
    setFieldErrors({});
    const errors = isLogin
      ? validateLoginForm(email, password)
      : validateRegistrationForm(email, password, userName);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    try {
      let data;
      if (isLogin) {
        data = await login(email, password);
      } else {
        data = await registration(email, password, userName);
      }
      user.setUser(data);
      user.setIsAuth(true);
      navigate(MAIN_ROUTE);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'Произошла ошибка');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-gradient-to-br from-[#f5f0e6] via-[#fdfaf6] to-[#e8e2d2]">
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-stone-400/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white/40 backdrop-blur-xl p-8 rounded-3xl border border-white/50 shadow-2xl shadow-stone-200/50">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-4 shadow-lg shadow-primary-200/50">
              <Book className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-black text-stone-900 tracking-tight">
              {isLogin ? 'Вход' : 'Регистрация'}
            </h1>
            <p className="text-stone-500 font-medium mt-2">Доступ к каталогу и ИИ-пересказам</p>
          </div>

          <div className="space-y-4">
            {!isLogin && (
              <div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-primary-600 transition-colors">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    id="auth-userName"
                    required
                    autoComplete="username"
                    placeholder="Имя пользователя *"
                    value={userName}
                    onChange={(e) => {
                      setUserName(e.target.value);
                      clearFieldError('userName');
                    }}
                    aria-invalid={Boolean(fieldErrors.userName)}
                    aria-describedby={fieldErrors.userName ? 'err-userName' : 'hint-userName'}
                    className={`w-full pl-11 pr-4 py-3 bg-white/60 border rounded-2xl focus:ring-4 focus:ring-primary-600/10 outline-none transition-all placeholder:text-stone-400 font-medium ${
                      fieldErrors.userName
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-stone-200 focus:border-primary-600'
                    }`}
                  />
                </div>
                {fieldErrors.userName ? (
                  <p id="err-userName" className="mt-1.5 text-sm text-red-600 px-1">
                    {fieldErrors.userName}
                  </p>
                ) : (
                  <p id="hint-userName" className="mt-1.5 text-xs text-stone-500 px-1">
                    Обязательно, до 20 символов.
                  </p>
                )}
              </div>
            )}
            <div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-primary-600 transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  id="auth-email"
                  required
                  autoComplete="email"
                  placeholder="Email *"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'err-email' : undefined}
                  className={`w-full pl-11 pr-4 py-3 bg-white/60 border rounded-2xl focus:ring-4 focus:ring-primary-600/10 outline-none transition-all placeholder:text-stone-400 font-medium ${
                    fieldErrors.email
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-stone-200 focus:border-primary-600'
                  }`}
                />
              </div>
              {fieldErrors.email ? (
                <p id="err-email" className="mt-1.5 text-sm text-red-600 px-1">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>
            <div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-primary-600 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  id="auth-password"
                  required
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  placeholder="Пароль *"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void submit();
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'err-password' : !isLogin ? 'hint-password' : undefined
                  }
                  className={`w-full pl-11 pr-4 py-3 bg-white/60 border rounded-2xl focus:ring-4 focus:ring-primary-600/10 outline-none transition-all placeholder:text-stone-400 font-medium ${
                    fieldErrors.password
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-stone-200 focus:border-primary-600'
                  }`}
                />
              </div>
              {fieldErrors.password ? (
                <p id="err-password" className="mt-1.5 text-sm text-red-600 px-1">
                  {fieldErrors.password}
                </p>
              ) : !isLogin ? (
                <p id="hint-password" className="mt-1.5 text-xs text-stone-500 px-1">
                  {PASSWORD_RULES_HINT}
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => void submit()}
              className="w-full py-4 bg-primary-600 text-white font-bold rounded-2xl shadow-xl shadow-primary-200/30 hover:bg-primary-700 transition-all active:scale-[0.98] border-0 cursor-pointer mt-2"
            >
              {isLogin ? 'Войти' : 'Создать аккаунт'}
            </button>
          </div>

          <div className="mt-8 text-center text-stone-500 font-medium">
            {isLogin ? (
              <>
                Нет аккаунта?{' '}
                <Link to={REGISTRATION_ROUTE} className="text-primary-600 font-bold hover:underline">
                  Зарегистрируйтесь
                </Link>
              </>
            ) : (
              <>
                Уже есть аккаунт?{' '}
                <Link to={LOGIN_ROUTE} className="text-primary-600 font-bold hover:underline">
                  Войти
                </Link>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
});

export default AuthPage;
