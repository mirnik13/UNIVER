/**
 * Задача 21: HTTP-сервер, обработка JSON-сообщения (в запросе и ответе).
 *
 * Content-Type: application/json — стандарт для REST API.
 * Тело запроса:  {"op":"add","a":10,"b":5}
 * Тело ответа:   {"op":"add","a":10,"b":5,"result":15}
 *
 * JSON.parse / JSON.stringify — сериализация и десериализация.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «HTTP-сервер, обработка json-сообщения»):
 *   JSON в запросе (JSON.parse) и в ответе (JSON.stringify).
 * Где в коде:
 *   - sendCalcJson(JSON.parse(body)) — разбор JSON-запроса;
 *   - res.end(JSON.stringify({...})) — JSON-ответ.
 */

const http = require('http');
const url = require('url');

/**
 * Калькулятор с JSON-ответами.
 * @param {object} data — распарсенный JSON из тела запроса
 * @param {http.ServerResponse} res
 */
function sendCalcJson(data, res) {
    if (!data.op || data.a === undefined || data.b === undefined) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify({ error: '400 Bad Request' }));
    }

    const x = Number(data.a);
    const y = Number(data.b);

    if (isNaN(x) || isNaN(y)) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify({ error: '400 Bad Request' }));
    }

    let result;

    if (data.op === 'add') result = x + y;
    else if (data.op === 'sub') result = x - y;
    else if (data.op === 'mul') result = x * y;
    else if (data.op === 'div') {
        if (y === 0) {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify({ error: 'Division by zero' }));
        }
        result = x / y;
    }
    else {
        res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify({ error: 'Unknown operation' }));
    }

    // Успешный ответ — JSON с результатом вычисления
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    // [ОСОБЕННОСТЬ: JSON в ответе] сериализация результата
    res.end(JSON.stringify({ op: data.op, a: x, b: y, result }));
}

const server = http.createServer((req, res) => {
    const pathname = url.parse(req.url, true).pathname;

    if (req.method === 'POST' && pathname === '/calc') {
        let body = '';

        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                // JSON.parse выбросит SyntaxError при невалидном JSON
                // [ОСОБЕННОСТЬ: JSON в запросе] JSON.parse тела POST
                sendCalcJson(JSON.parse(body), res);
            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
    } else if (pathname === '/calc') {
        res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: '405 Method Not Allowed' }));
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: '404 Not Found' }));
    }
});

server.listen(5000, () => console.log('http://localhost:5000/calc'));
