/**
 * Задача 47: Express, обработка route (URI) параметров.
 *
 * app.get('/calc/:op/:a/:b', ...) — Express автоматически парсит req.params.
 * req.params = { op: 'add', a: '10', b: '5' }
 *
 * Аналог задачи 18, но через Express (короче и удобнее).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «Express, route-параметры»):
 *   req.params — автоматический разбор /calc/:op/:a/:b.
 * Где в коде:
 *   - app.get('/calc/:op/:a/:b') и const { op, a, b } = req.params.
 */

const express = require('express');

const app = express();

// [ОСОБЕННОСТЬ: Express route-параметры] :op/:a/:b в path
app.get('/calc/:op/:a/:b', (req, res) => {
    // Деструктуризация route-параметров из req.params
    const { op, a, b } = req.params;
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

/** Обработчик для необработанных запросов к /calc/... */
app.use((req, res) => {
    if (req.path.startsWith('/calc/')) {
        if (req.method === 'GET') {
            return res.status(400).send('400 Bad Request');
        }
        return res.status(405).json({ error: 'Method Not Allowed' });
    }
    res.status(404).json({ error: 'Not Found' });
});

app.listen(5000, () => console.log('http://localhost:5000/calc/add/10/5'));
