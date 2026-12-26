/**
 * Задача 24: Обработка POST с Content-Type application/x-www-form-urlencoded.
 *
 * Отличие от задачи 20: явная проверка заголовка Content-Type.
 * 415 Unsupported Media Type — если клиент отправил JSON или другой формат.
 *
 * Заголовок Content-Type сообщает серверу, как интерпретировать тело запроса.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «обработка POST с content-type x-www-form-urlencoded»):
 *   Явная проверка Content-Type и ответ 415 при неверном формате.
 * Где в коде:
 *   - req.headers['content-type'].includes('application/x-www-form-urlencoded');
 *   - writeHead(415) — Unsupported Media Type.
 */

const http = require('http');
const url = require('url');
const querystring = require('querystring');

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
        // req.headers — объект HTTP-заголовков (ключи в нижнем регистре)
        const contentType = req.headers['content-type'] || '';

        // Сервер принимает только x-www-form-urlencoded
        // [ОСОБЕННОСТЬ: x-www-form-urlencoded] проверка Content-Type
        if (!contentType.includes('application/x-www-form-urlencoded')) {
            // [ОСОБЕННОСТЬ: 415] неверный Content-Type
            res.writeHead(415, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('415 Unsupported Media Type');
        }

        let body = '';

        req.on('data', chunk => body += chunk);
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
