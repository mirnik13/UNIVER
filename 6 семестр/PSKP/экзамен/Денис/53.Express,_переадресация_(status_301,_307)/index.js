/**
 * Задача 53: Express, переадресация (redirect) — status 301, 307 и др.
 *
 * res.redirect(status, url) — ответ с Location и кодом перенаправления.
 *
 * 301 Moved Permanently — постоянный редирект (кэшируется браузером).
 * 302 Found — временный (метод может смениться на GET).
 * 307 Temporary Redirect — временный, метод сохраняется.
 * 308 Permanent Redirect — постоянный, метод сохраняется.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «Express, переадресация 301/307»):
 *   HTTP redirect с разными кодами статуса.
 * Где в коде:
 *   - res.redirect(301, '/target') — постоянный;
 *   - res.redirect(307, '/target') — временный с сохранением метода.
 */

const express = require('express');

const app = express();

/** 301 — постоянное перенаправление */
app.get('/permanent', (req, res) => {
    // [ОСОБЕННОСТЬ: redirect 301] Moved Permanently
    res.redirect(301, '/target');
});

/** 307 — временное, HTTP-метод не меняется при повторном запросе */
app.get('/temporary', (req, res) => {
    // [ОСОБЕННОСТЬ: redirect 307] Temporary Redirect
    res.redirect(307, '/target');
});

/** 302 — классический временный редирект (по умолчанию в Express) */
app.get('/found', (req, res) => {
    res.redirect(302, '/target');
});

/** 308 — постоянный с сохранением метода */
app.get('/permanent-method', (req, res) => {
    res.redirect(308, '/target');
});

/** Целевая страница после редиректа */
app.get('/target', (req, res) => {
    res.send('Target page');
});

const redirectRoutes = ['/permanent', '/temporary', '/found', '/permanent-method', '/target'];

app.use((req, res) => {
    if (redirectRoutes.includes(req.path)) {
        res.status(405).send('405 Method Not Allowed');
    } else {
        res.status(404).send('404 Not Found');
    }
});

app.listen(5000, () => console.log('http://localhost:5000/permanent'));
