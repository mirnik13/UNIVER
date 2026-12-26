/**
 * Задача 27: HTTP-клиент, генерация запроса с query-параметрами.
 *
 * Query-параметры передаются в path после знака ?:
 *   /calc?op=add&a=10&b=5
 *
 * Перед запуском клиента должен работать сервер из задачи 19.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «http-клиент, генерация запроса с query-параметрами»):
 *   Query-строка в path HTTP-клиента.
 * Где в коде:
 *   - path: '/calc?op=add&a=10&b=5' — query-параметры после ?.
 */

const http = require('http');

const options = {
    hostname: 'localhost',
    port: 5000,
    // query-строка: op, a, b — параметры калькулятора
    // [ОСОБЕННОСТЬ: query-параметры в клиенте] op, a, b в query-строке
    path: '/calc?op=add&a=10&b=5',
    method: 'GET'
};

const req = http.request(options, (res) => {
    let body = '';

    res.on('data', chunk => body += chunk);
    res.on('end', () => console.log(res.statusCode, body));
});

req.on('error', err => console.error(err.message));
req.end();
