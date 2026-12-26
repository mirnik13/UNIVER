/**
 * Задача 29: HTTP-клиент, генерация POST-запроса с JSON-сообщением.
 *
 * Content-Type: application/json
 * Тело — строка JSON, полученная через JSON.stringify().
 *
 * Перед запуском — сервер из задачи 21.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «http-клиент, генерация POST с json-сообщением»):
 *   POST с JSON-телом и заголовком application/json.
 * Где в коде:
 *   - JSON.stringify({...}) — формирование JSON-тела;
 *   - req.write(body) — отправка JSON.
 */

const http = require('http');

// Объект → JSON-строка для тела запроса
// [ОСОБЕННОСТЬ: JSON в клиенте] формирование тела запроса
const body = JSON.stringify({ op: 'mul', a: 10, b: 5 });

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/calc',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
    }
};

const req = http.request(options, (res) => {
    let data = '';

    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log(res.statusCode, data));
});

req.on('error', err => console.error(err.message));
req.write(body);
req.end();
