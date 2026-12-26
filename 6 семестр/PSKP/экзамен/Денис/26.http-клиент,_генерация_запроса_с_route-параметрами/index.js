/**
 * Задача 26: HTTP-клиент, генерация запроса с route-параметрами.
 *
 * http.request() — низкоуровневый клиент Node.js (аналог fetch в браузере).
 * path содержит route-параметры прямо в URI: /calc/add/10/5
 *
 * Перед запуском клиента должен работать сервер из задачи 18.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «http-клиент, генерация запроса с route-параметрами»):
 *   Клиент формирует path с параметрами в URI.
 * Где в коде:
 *   - options.path: '/calc/mul/10/5' — route-параметры в path запроса.
 */

const http = require('http');

/**
 * options — конфигурация исходящего HTTP-запроса:
 *   hostname — хост сервера
 *   port     — порт
 *   path     — путь с route-параметрами
 *   method   — HTTP-метод
 */
const options = {
    hostname: 'localhost',
    port: 5000,
    // [ОСОБЕННОСТЬ: route-параметры в клиенте] op/a/b встроены в path
    path: '/calc/mul/10/5',
    method: 'GET'
};

/**
 * http.request(options, callback) создаёт запрос.
 * callback вызывается при получении заголовков ответа (res — IncomingMessage).
 */
const req = http.request(options, (res) => {
    let body = ''; // накопление тела ответа

    // res тоже поток — читаем chunks
    res.on('data', chunk => body += chunk);
    res.on('end', () => console.log(res.statusCode, body)); // statusCode — HTTP-код (200, 404...)
});

// Обработка сетевых ошибок (сервер не запущен, connection refused)
req.on('error', err => console.error(err.message));

// req.end() — отправляет запрос (для GET тело не нужно)
req.end();
