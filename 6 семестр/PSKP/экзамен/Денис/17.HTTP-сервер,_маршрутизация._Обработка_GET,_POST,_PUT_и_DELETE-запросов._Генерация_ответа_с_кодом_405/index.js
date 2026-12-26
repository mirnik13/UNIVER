/**
 * Задача 17: HTTP-сервер, маршрутизация. Обработка GET, POST, PUT и DELETE.
 * Генерация ответа с кодом 405.
 *
 * Один endpoint `/api` обрабатывает все основные REST-методы.
 * switch по req.method — классический способ маршрутизации по HTTP-методу.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «HTTP-сервер, маршрутизация. GET/POST/PUT/DELETE + 405»):
 *   Маршрутизация по HTTP-методу на одном endpoint /api.
 * Где в коде:
 *   - switch (req.method): обработка GET, POST, PUT, DELETE;
 *   - default: writeHead(405) — Method Not Allowed.
 */

const http = require('http');
// url.parse — разбор URL на компоненты (pathname, query и т.д.)
const url = require('url');

const server = http.createServer((req, res) => {
    /**
     * url.parse(req.url, true):
     *   req.url = "/api?page=2" → pathname: "/api", query: { page: "2" }
     *   Второй аргумент true — парсить query-строку в объект.
     */
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname; // только путь, без query-параметров

    if (pathname === '/api') {
        // [ОСОБЕННОСТЬ: маршрутизация по методу] GET/POST/PUT/DELETE на /api
        switch (req.method) {
            case 'GET':
                // GET — получение данных (идемпотентный, без тела запроса)
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ method: 'GET' }));
                break;

            case 'POST':
                // POST — создание ресурса; 201 Created — стандартный код для успешного создания
                res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ method: 'POST' }));
                break;

            case 'PUT':
                // PUT — полное обновление ресурса
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ method: 'PUT' }));
                break;

            case 'DELETE':
                // DELETE — удаление ресурса
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ method: 'DELETE' }));
                break;

            default:
                // [ОСОБЕННОСТЬ: 405 Method Not Allowed] неподдерживаемый метод
                res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('405 Method Not Allowed');
        }
    } else {
        // Неизвестный путь
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
    }
});

server.listen(5000, () => {
    console.log('Сервер запущен: http://localhost:5000/api');
});
