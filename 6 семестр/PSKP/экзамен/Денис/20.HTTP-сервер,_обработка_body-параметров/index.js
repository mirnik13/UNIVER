/**
 * Задача 20: HTTP-сервер, обработка body-параметров.
 *
 * Body (тело запроса) — данные, передаваемые в POST/PUT/PATCH.
 * Формат application/x-www-form-urlencoded: "op=add&a=10&b=5"
 *
 * Тело приходит потоком (stream) — нужно собрать chunks через события 'data' и 'end'.
 * querystring.parse() преобразует строку формы в объект { op, a, b }.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «HTTP-сервер, обработка body-параметров»):
 *   Чтение тела POST и разбор application/x-www-form-urlencoded.
 * Где в коде:
 *   - req.on('data') / req.on('end') — сбор тела;
 *   - querystring.parse(body) — разбор body-параметров.
 */

const http = require('http');
const url = require('url');
const querystring = require('querystring');

/**
 * Общая логика калькулятора — принимает уже распарсенные параметры.
 * @param {object} params — { op, a, b } из тела запроса
 * @param {http.ServerResponse} res — объект ответа
 */
function sendCalcResult(params, res) {
    if (!params.op || params.a === undefined || params.b === undefined) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('400 Bad Request');
    }

    const x = Number(params.a);
    const y = Number(params.b);

    if (isNaN(x) || isNaN(y)) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('400 Bad Request');
    }

    let result;

    if (params.op === 'add') result = x + y;
    else if (params.op === 'sub') result = x - y;
    else if (params.op === 'mul') result = x * y;
    else if (params.op === 'div') {
        if (y === 0) {
            res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('Division by zero');
        }
        result = x / y;
    }
    else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Unknown operation');
    }

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Result: ${result}`);
}

const server = http.createServer((req, res) => {
    const pathname = url.parse(req.url, true).pathname;

    if (req.method === 'POST' && pathname === '/calc') {
        let body = ''; // накопитель для фрагментов тела запроса

        /**
         * req — ReadableStream. Событие 'data' срабатывает при получении chunk (куска данных).
         * Тело может приходить частями — concat всех chunks даёт полную строку.
         */
        req.on('data', chunk => body += chunk);

        /**
         * 'end' — весь запрос прочитан, можно обрабатывать body.
         * querystring.parse("op=add&a=10&b=5") → { op: 'add', a: '10', b: '5' }
         */
        // [ОСОБЕННОСТЬ: body-параметры] querystring.parse после сбора тела
        req.on('end', () => sendCalcResult(querystring.parse(body), res));
    } else if (pathname === '/calc') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('405 Method Not Allowed');
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
    }
});

server.listen(5000, () => console.log('http://localhost:5000/calc'));
