/**
 * Задача 50: Express, обработка JSON-сообщений.
 *
 * express.json() — middleware парсинга application/json в req.body.
 * res.json() — отправка JSON-ответа (автоматически Content-Type и stringify).
 *
 * Error middleware (4 аргумента) — перехват ошибок парсинга JSON.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «Express, обработка json-сообщений»):
 *   express.json() + res.json() для JSON API.
 * Где в коде:
 *   - // [ОСОБЕННОСТЬ: Express JSON] парсинг application/json в req.body
app.use(express.json());
 *   - res.status(200).json({...}) — JSON-ответ.
 */

const express = require('express');

const app = express();

app.use(express.json());

app.post('/calc', (req, res) => {
    const { op, a, b } = req.body;

    if (!op || a === undefined || b === undefined) {
        return res.status(400).json({ error: '400 Bad Request' });
    }

    const x = Number(a);
    const y = Number(b);

    if (isNaN(x) || isNaN(y)) {
        return res.status(400).json({ error: '400 Bad Request' });
    }

    let result;

    if (op === 'add') result = x + y;
    else if (op === 'sub') result = x - y;
    else if (op === 'mul') result = x * y;
    else if (op === 'div') {
        if (y === 0) return res.status(400).json({ error: 'Division by zero' });
        result = x / y;
    }
    else return res.status(404).json({ error: 'Unknown operation' });

    res.json({ op, a: x, b: y, result });
});

/**
 * Error-handling middleware — 4 параметра (err, req, res, next).
 * SyntaxError от body-parser при невалидном JSON.
 */
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: 'Invalid JSON' });
    }
    next(err);
});

app.use((req, res) => {
    if (req.path === '/calc') {
        res.status(405).json({ error: 'Method Not Allowed' });
    } else {
        res.status(404).json({ error: 'Not Found' });
    }
});

app.listen(5000, () => console.log('http://localhost:5000/calc'));
