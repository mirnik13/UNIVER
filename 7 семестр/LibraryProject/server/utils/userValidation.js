/** Общие правила для email и пароля (регистрация и смена пароля). */

function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
}

function isValidEmailFormat(email) {
    if (!email || email.length > 50) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** @returns {string|null} текст ошибки или null, если пароль подходит */
function validatePasswordStrength(password) {
    const p = String(password || '');
    if (Buffer.byteLength(p, 'utf8') > 72) return 'Пароль не должен превышать 72 байта UTF-8.';
    if (p.length < 8) {
        return 'Пароль должен содержать не менее 8 символов.';
    }
    if (!/[a-zA-Zа-яА-ЯёЁ]/.test(p)) {
        return 'Пароль должен содержать хотя бы одну букву (латиница или кириллица).';
    }
    if (!/[A-ZА-ЯЁ]/.test(p)) {
        return 'Пароль должен содержать хотя бы одну заглавную букву (латиница или кириллица).';
    }
    if (!/\d/.test(p)) {
        return 'Пароль должен содержать хотя бы одну цифру.';
    }
    return null;
}

/**
 * Регистрация: обязательные поля, формат email, сложность пароля, длина имени.
 * @returns {{ ok: boolean, message?: string, email?: string, userName?: string }}
 */
function validateRegistrationBody(body) {
    const { email, password, userName } = body || {};
    const name = String(userName || '').trim();
    if (!name) {
        return { ok: false, message: 'Укажите имя пользователя.' };
    }
    if (name.length > 20) {
        return { ok: false, message: 'Имя пользователя не должно превышать 20 символов.' };
    }
    const em = normalizeEmail(email);
    if (!em) {
        return { ok: false, message: 'Укажите email.' };
    }
    if (!isValidEmailFormat(em)) {
        return { ok: false, message: 'Некорректный формат email.' };
    }
    const pwdErr = validatePasswordStrength(password);
    if (pwdErr) {
        return { ok: false, message: pwdErr };
    }
    return { ok: true, email: em, userName: name };
}

/** Вход: непустые поля и формат email (пароль не ослабляем по длине — старые учётки). */
function validateLoginBody(body) {
    const { email, password } = body || {};
    const em = normalizeEmail(email);
    if (!em) {
        return { ok: false, message: 'Укажите email.' };
    }
    if (!isValidEmailFormat(em)) {
        return { ok: false, message: 'Некорректный формат email.' };
    }
    if (!password || !String(password).length) {
        return { ok: false, message: 'Укажите пароль.' };
    }
    return { ok: true, email: em };
}

module.exports = {
    normalizeEmail,
    isValidEmailFormat,
    validatePasswordStrength,
    validateRegistrationBody,
    validateLoginBody,
};
