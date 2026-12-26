/**
 * Задача 31: HTTP-клиент, отправка upload (загрузка) файлов.
 *
 * form-data — библиотека для формирования multipart/form-data на клиенте.
 * form.getHeaders() — возвращает Content-Type с boundary и др. заголовки.
 * form.pipe(req) — отправляет multipart-тело в HTTP-запрос.
 *
 * Перед запуском — сервер из задачи 23 и файл upload.txt в текущей папке.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «http-клиент, отправка upload файлов»):
 *   Клиент отправляет файл через multipart/form-data.
 * Где в коде:
 *   - form.append('file', fs.createReadStream(...)) — прикрепление файла;
 *   - form.pipe(req) — upload на сервер.
 */

const http = require('http');
const fs = require('fs');
const FormData = require('form-data');

const form = new FormData();

// append('file', stream) — добавляет файл как поле формы с именем "file"
// [ОСОБЕННОСТЬ: upload] прикрепление файла к multipart-форме
form.append('file', fs.createReadStream('upload.txt'));

const req = http.request({
    hostname: 'localhost',
    port: 5000,
    path: '/upload',
    method: 'POST',
    // getHeaders() включает Content-Type: multipart/form-data; boundary=...
    headers: form.getHeaders()
}, (res) => {
    let body = '';

    res.on('data', chunk => body += chunk);
    res.on('end', () => console.log(res.statusCode, body));
});

req.on('error', err => console.error(err.message));

// pipe формы в запрос — multipart-тело уходит на сервер
// [ОСОБЕННОСТЬ: upload] отправка multipart-тела на сервер
form.pipe(req);
