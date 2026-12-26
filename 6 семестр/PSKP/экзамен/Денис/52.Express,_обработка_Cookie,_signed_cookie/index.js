/**
 * Задача 52: Express, обработка Cookie и signed cookie.
 *
 * Cookie — пара ключ=значение в заголовке Set-Cookie / Cookie.
 * Signed cookie — подпись HMAC секретом; защита от подделки на клиенте.
 *
 * cookieParser('secret') — парсит req.cookies и req.signedCookies.
 * res.cookie(name, value, { signed: true }) — установка подписанной cookie.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «Express, Cookie и signed cookie»):
 *   Обычные и подписанные cookies.
 * Где в коде:
 *   - res.cookie(..., { signed: true });
 *   - req.cookies и req.signedCookies.
 */

const express = require('express');
const cookieParser = require('cookie-parser');

const app = express();

// '1111' — секрет для подписи signed cookies
app.use(cookieParser('1111'));

/** Установка обычной и подписанной cookie */
app.get('/set-cookies', (req, res) => {
    res.cookie('user', 'test');                    // обычная cookie
    // [ОСОБЕННОСТЬ: signed cookie] подпись HMAC-секретом
    res.cookie('role', 'guest', { signed: true });
    res.send('Cookies set');
});

/** Чтение cookies из заголовка запроса */
app.get('/read-cookies', (req, res) => {
    res.json({
        cookies: req.cookies,           // { user: 'test' }
        // [ОСОБЕННОСТЬ: signed cookie] чтение проверенной подписи
        signedCookies: req.signedCookies
    });
});

/** Удаление cookies (Max-Age=0) */
app.get('/clear-cookies', (req, res) => {
    res.clearCookie('user');
    res.clearCookie('role');
    res.send('Cookies cleared');
});

const cookieRoutes = ['/set-cookies', '/read-cookies', '/clear-cookies'];

app.use((req, res) => {
    if (cookieRoutes.includes(req.path)) {
        res.status(405).json({ error: 'Method Not Allowed' });
    } else {
        res.status(404).json({ error: 'Not Found' });
    }
});

app.listen(5000, () => console.log('http://localhost:5000/set-cookies'));
