/**
 * Задача 25: Обработка POST с Content-Type multipart/form-data.
 *
 * multipart/form-data используется для форм с файлами и текстовыми полями.
 * Каждая часть тела отделена boundary (границей), указанной в Content-Type.
 *
 * GET /form  — HTML-форма.
 * POST /form — парсинг multipart и возврат JSON с fields и files.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «обработка POST с content-type multipart/form-data»):
 *   Проверка multipart/form-data и парсинг полей/файлов.
 * Где в коде:
 *   - contentType.includes('multipart/form-data');
 *   - multiparty.Form().parse(req) — разбор multipart-тела.
 */

const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const multiparty = require('multiparty');

const server = http.createServer((req, res) => {
    const pathname = url.parse(req.url, true).pathname;

    if (pathname === '/form') {
        if (req.method === 'GET') {
            fs.readFile(path.join(__dirname, 'form.html'), (err, data) => {
                if (err) {
                    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                    res.end('Error loading form');
                    return;
                }
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(data);
            });
        } else if (req.method === 'POST') {
            const contentType = req.headers['content-type'] || '';

            // multipart/form-data; boundary=----WebKitFormBoundary...
            // [ОСОБЕННОСТЬ: multipart/form-data] проверка Content-Type
            if (!contentType.includes('multipart/form-data')) {
                res.writeHead(415, { 'Content-Type': 'text/plain; charset=utf-8' });
                return res.end('415 Unsupported Media Type');
            }

            const form = new multiparty.Form();

            // [ОСОБЕННОСТЬ: multipart] парсинг полей и файлов
            form.parse(req, (err, fields, files) => {
                if (err) {
                    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
                    res.end('Parse error');
                    return;
                }

                // Возвращаем клиенту распарсенные поля и имена загруженных файлов
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ fields, files: Object.keys(files) }, null, 2));
            });
        } else {
            res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('405 Method Not Allowed');
        }
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
    }
});

server.listen(5000, () => console.log('http://localhost:5000/form'));
