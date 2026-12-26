/**
 * Задача 19: HTTP-сервер, обработка query-параметров.
 *
 * Query-параметры — пары ключ=значение после `?` в URL:
 *   GET /calc?op=add&a=10&b=5
 *
 * Модуль url.parse с флагом true автоматически парсит query в объект.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «HTTP-сервер, обработка query-параметров»):
 *   Параметры после ?: /calc?op=add&a=10&b=5.
 * Где в коде:
 *   - parsedUrl.query и query.op, query.a, query.b — чтение query-параметров.
 */

const http = require('http');
const url = require('url');

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    // [ОСОБЕННОСТЬ: query-параметры] url.parse(..., true) → объект query
    const query = parsedUrl.query;

    if (req.method === 'GET' && pathname === '/calc') {
        const op = query.op;
        const a = Number(query.a); // явное преобразование строки в число
        const b = Number(query.b);

        if (!op || isNaN(a) || isNaN(b)) {
            res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('Ошибка: укажите op, a и b, например /calc?op=add&a=10&b=5');
        }

        let result;

        if (op === 'add') {
            result = a + b;
        } else if (op === 'sub') {
            result = a - b;
        } else if (op === 'mul') {
            result = a * b;
        } else if (op === 'div') {
            if (b === 0) {
                res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
                return res.end('Division by zero');
            }
            result = a / b;
        } else {
            // Неверное имя операции — 400 Bad Request (ошибка клиента)
            res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('Unknown operation');
        }

        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`Result: ${result}`);
    } else if (pathname === '/calc') {
        // POST/PUT/DELETE на /calc не поддерживаются
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('405 Method Not Allowed');
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
    }
});

server.listen(5000, () => {
    console.log('Сервер запущен: http://localhost:5000/calc?op=add&a=10&b=5');
});
