/**
 * Задача 48: Express, обработка query-параметров.
 *
 * req.query — объект query-параметров (Express парсит автоматически).
 * GET /calc?op=add&a=10&b=5 → req.query = { op: 'add', a: '10', b: '5' }
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «Express, query-параметры»):
 *   req.query — автоматический парсинг ?op=add&a=10&b=5.
 * Где в коде:
 *   - const { op, a, b } = req.query.
 */

const express = require('express');

const app = express();

app.get('/calc', (req, res) => {
    // [ОСОБЕННОСТЬ: Express query] req.query из URL
    const { op, a, b } = req.query;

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

app.listen(5000, () => console.log('http://localhost:5000/calc?op=add&a=10&b=5'));
