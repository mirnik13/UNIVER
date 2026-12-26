/** Текст подсказки для поля пароля при регистрации / смене пароля. */
export const PASSWORD_RULES_HINT =
  'Минимум 8 символов: буквы (латиница или кириллица), хотя бы одна заглавная, хотя бы одна цифра.';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function passwordError(password: string): string | null {
  if (!password) return 'Введите пароль.';
  if (new TextEncoder().encode(password).length > 72) return 'Пароль не должен превышать 72 байта UTF-8.';
  if (password.length < 8) return 'Пароль должен содержать не менее 8 символов.';
  if (!/[a-zA-Zа-яА-ЯёЁ]/.test(password)) {
    return 'Пароль должен содержать хотя бы одну букву.';
  }
  if (!/[A-ZА-ЯЁ]/.test(password)) {
    return 'Пароль должен содержать хотя бы одну заглавную букву.';
  }
  if (!/\d/.test(password)) return 'Пароль должен содержать хотя бы одну цифру.';
  return null;
}

export type FieldErrors = Partial<Record<'userName' | 'email' | 'password', string>>;

export function validateRegistrationForm(
  email: string,
  password: string,
  userName: string
): FieldErrors {
  const errors: FieldErrors = {};
  const name = userName.trim();
  if (!name) errors.userName = 'Обязательное поле. Введите имя пользователя.';
  else if (name.length > 20) errors.userName = 'Не более 20 символов.';

  const em = email.trim();
  if (!em) errors.email = 'Обязательное поле. Введите email.';
  else if ((!EMAIL_RE.test(em) || em.length > 50)) errors.email = 'Некорректный формат email.';

  const pe = passwordError(password);
  if (pe) errors.password = pe;

  return errors;
}

export function validateLoginForm(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const em = email.trim();
  if (!em) errors.email = 'Обязательное поле. Введите email.';
  else if ((!EMAIL_RE.test(em) || em.length > 50)) errors.email = 'Некорректный формат email.';
  if (!password) errors.password = 'Обязательное поле. Введите пароль.';
  return errors;
}

/** Для смены пароля в профиле (если поле не пустое). */
export function validateNewPasswordOptional(password: string): string | null {
  if (!password.trim()) return null;
  return passwordError(password);
}

/** Редактирование профиля: имя и email обязательны; пароль — по правилам, только если заполнен. */
export function validateProfileForm(userName: string, email: string, newPassword: string): FieldErrors {
  const errors: FieldErrors = {};
  const name = userName.trim();
  if (!name) errors.userName = 'Имя не может быть пустым.';
  else if (name.length > 20) errors.userName = 'Не более 20 символов.';

  const em = email.trim();
  if (!em) errors.email = 'Email обязателен.';
  else if ((!EMAIL_RE.test(em) || em.length > 50)) errors.email = 'Некорректный формат email.';

  const pwdErr = validateNewPasswordOptional(newPassword);
  if (pwdErr) errors.password = pwdErr;

  return errors;
}
