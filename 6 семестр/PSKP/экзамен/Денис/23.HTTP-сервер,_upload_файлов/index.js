/**
 * Задача 23: HTTP-сервер, upload (загрузка) файлов.
 *
 * multipart/form-data — формат для отправки файлов через HTML-форму.
 * Библиотека multiparty парсит multipart-поток без ручного разбора границ.
 *
 * GET /upload  — отдаёт HTML-форму для выбора файла.
 * POST /upload — принимает файл и сохраняет в папку static/.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «HTTP-сервер, upload файлов»):
 *   Приём multipart/form-data и сохранение файла на диск.
 * Где в коде:
 *   - multiparty.Form().parse(req) — разбор upload;
 *   - fs.rename(tempPath, targetPath) — сохранение загруженного файла.
 */

const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const multiparty = require('multiparty'); // парсер multipart/form-data

const server = http.createServer((req, res) => {
    const pathname = url.parse(req.url, true).pathname;

    if (pathname === '/upload') {
        if (req.method === 'GET') {
            // Отдаём HTML-страницу с формой загрузки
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
            /**
             * Form({ uploadDir }) — временные файлы сохраняются в uploadDir
             * до вызова rename в целевое место.
             */
            const form = new multiparty.Form({ uploadDir: path.join(__dirname, 'static') });

            /**
             * form.parse(req, callback):
             *   err    — ошибка парсинга
             *   fields — текстовые поля формы { name: ['value'] }
             *   files  — загруженные файлы { file: [{ path, originalFilename, ... }] }
             */
            // [ОСОБЕННОСТЬ: upload] парсинг multipart и приём файла
            form.parse(req, (err, fields, files) => {
                if (err) {
                    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                    res.end('Upload error');
                    return;
                }

                // files.file — массив (одно поле формы может иметь несколько файлов)
                const uploadedFile = files.file?.[0];
                if (!uploadedFile) {
                    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
                    res.end('File not found');
                    return;
                }

                const originalName = uploadedFile.originalFilename; // исходное имя файла
                const tempPath = uploadedFile.path;                 // временный путь на диске
                const targetPath = path.join(__dirname, 'static', originalName);

                // fs.rename — перемещает файл из temp в финальное место
                // [ОСОБЕННОСТЬ: upload] сохранение файла в static/
                fs.rename(tempPath, targetPath, err => {
                    if (err) {
                        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                        res.end('Save error');
                    } else {
                        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
                        res.end(`File "${originalName}" uploaded`);
                    }
                });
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

server.listen(5000, () => console.log('http://localhost:5000/upload'));
