const express = require('express');
const app = express();

// Middleware логирования
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Маршруты
app.get('/api/ping', (req, res) => res.json({ ok: true }));
app.get('/api/hello/:name', (req, res) => res.send(`Hello, ${req.params.name}`));

// Явная обработка неподдерживаемых методов для существующих путей (возвращаем 405)
app.all('/api/ping', (req, res) => res.status(405).json({ error: 'Method Not Allowed' }));
app.all('/api/hello/:name', (req, res) => res.status(405).json({ error: 'Method Not Allowed' }));

// Всё, что не подошло ни под один маршрут (включая несуществующие пути) — 404
app.use((req, res) => res.status(404).json({ error: 'Not Found' }));

app.listen(5000, () => console.log('http://localhost:5000/api/ping'));