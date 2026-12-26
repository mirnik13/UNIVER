/**
 * Задача 49: Express, обработка body-параметров (x-www-form-urlencoded).
 *
 * express.urlencoded({ extended: true }) — middleware парсинга тела формы.
 * extended: true — библиотека qs (поддержка вложенных объектов).
 *
 * После middleware данные доступны в req.body: { op, a, b }.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «Express, body x-www-form-urlencoded»):
 *   express.urlencoded() парсит тело формы в req.body.
 * Где в коде:
 *   - // [ОСОБЕННОСТЬ: Express urlencoded] парсинг body в req.body
app.use(express.urlencoded({ extended: true }));
 *   - req.body — body-параметры.
 */

const express = require('express');

const app = express();

// Middleware — должен быть ДО маршрутов, использующих req.body
app.use(express.urlencoded({ extended: true }));

app.post('/calc', (req, res) => {
    const { op, a, b } = req.body;

    if (!op || a === undefined || b === undefined) {
        return res.status(400).send('400 Bad Request');
    }

    const x = Number(a);
    const y = Number(b);

    if (isNaN(x) || isNaN(y)) {
        return res.status(400).send('400 Bad Request');
    }

    let result;

    if (op === 'add') result = x + y;
    else if (op === 'sub') result = x - y;
    else if (op === 'mul') result = x * y;
    else if (op === 'div') {
        if (y === 0) return res.status(400).send('Division by zero');
        result = x / y;
    }
    else return res.status(404).send('Unknown operation');

    res.send(`Result: ${result}`);
});

app.use((req, res) => {
    if (req.path === '/calc') {
        res.status(405).send('405 Method Not Allowed');
    } else {
        res.status(404).send('404 Not Found');
    }
});

app.listen(5000, () => console.log('http://localhost:5000/calc'));
