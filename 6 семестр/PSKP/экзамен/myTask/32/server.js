const express = require('express');
const cookieParser = require('cookie-parser');

const app = express();

app.use(cookieParser('1111'));

app.get('/set-cookies', (req, res) => {
    res.cookie('user', 'test');
    res.cookie('role', 'guest', { signed: true });
    res.send('Cookies set');
});

app.get('/read-cookies', (req, res) => {
    res.json({
        cookies: req.cookies,
        signedCookies: req.signedCookies
    });
});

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