/**
 * Задача 18: HTTP-сервер, обработка route (URI) параметров.
 *
 * Route-параметры — части пути URL, несущие данные:
 *   GET /calc/add/10/5  →  operation=add, a=10, b=5
 *
 * В отличие от query-параметров (?op=add&a=10), route-параметры встроены в путь.
 * Парсинг вручную через split('/') — без фреймворка.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «HTTP-сервер, обработка route(uri)-параметров»):
 *   Параметры встроены в путь: /calc/:op/:a/:b.
 * Где в коде:
 *   - pathname.split('/') и parts[2], parts[3], parts[4] — извлечение route-параметров.
 */

const http = require('http');
const url = require('url');

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    // Маршрут /calc/:operation/:a/:b — только GET
    if (req.method === 'GET' && pathname.startsWith('/calc/')) {
        /**
         * pathname.split('/') для "/calc/add/10/5":
         *   ["", "calc", "add", "10", "5"]
         * parts[0] — пустая строка (до первого /)
         * parts[1] — "calc"
         * parts[2] — operation
         * parts[3] — a
         * parts[4] — b
         */
        // [ОСОБЕННОСТЬ: route-параметры] разбор URI /calc/op/a/b
        const parts = pathname.split('/');
        const operation = parts[2];
        const a = Number(parts[3]); // преобразуем строку в число
        const b = Number(parts[4]);

        // Валидация: все части должны быть заданы и числа — корректны
        if (!operation || isNaN(a) || isNaN(b)) {
            res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('Ошибка: требуется URI вида /calc/add/10/5');
        }

        let result;

        // Выбор операции по route-параметру operation
        if (operation === 'add') {
            result = a + b;
        } else if (operation === 'sub') {
            result = a - b;
        } else if (operation === 'mul') {
            result = a * b;
        } else if (operation === 'div') {
            if (b === 0) {
                res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
                return res.end('Division by zero');
            }
            result = a / b;
        } else {
            // Неизвестная операция — 404 (ресурс/действие не найдено)
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('Unknown operation');
        }

        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`Result: ${result}`);
    } else if (pathname.startsWith('/calc/')) {
        // Путь /calc/... существует, но метод не GET → 405
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('405 Method Not Allowed');
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
    }
});

server.listen(5000, () => {
    console.log('Сервер запущен: http://localhost:5000/calc/add/10/5');
});
