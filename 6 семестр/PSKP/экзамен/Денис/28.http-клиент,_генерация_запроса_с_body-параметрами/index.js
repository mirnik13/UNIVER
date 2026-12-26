/**
 * Задача 28: HTTP-клиент, генерация запроса с body-параметрами.
 *
 * POST с телом application/x-www-form-urlencoded.
 * Обязательные заголовки:
 *   Content-Type    — тип тела
 *   Content-Length  — длина тела в байтах (Buffer.byteLength учитывает UTF-8)
 *
 * Перед запуском — сервер из задачи 20 или 24.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «http-клиент, генерация запроса с body-параметрами»):
 *   POST с телом x-www-form-urlencoded.
 * Где в коде:
 *   - const body = 'op=mul&a=10&b=5';
 *   - req.write(body) — отправка body-параметров.
 */

const http = require('http');

// Тело запроса в формате HTML-формы (key=value&key2=value2)
const body = 'op=mul&a=10&b=5';

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/calc',
    method: 'POST',
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        // Content-Length обязателен для POST — сервер знает, сколько байт ждать
        'Content-Length': Buffer.byteLength(body)
    }
};

const req = http.request(options, (res) => {
    let data = '';

    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log(res.statusCode, data));
});

req.on('error', err => console.error(err.message));

// req.write(body) — отправляет тело запроса ПЕРЕД req.end()
// [ОСОБЕННОСТЬ: body-параметры в клиенте] отправка form-urlencoded тела
req.write(body);
req.end();
