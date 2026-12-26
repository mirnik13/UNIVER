/**
 * Задача 22: HTTP-сервер, download (скачивание) файлов.
 *
 * Отдача статических файлов из папки `static/` по URL /files/<имя>.
 * Content-Disposition: attachment — браузер предложит сохранить файл.
 * Content-Type зависит от расширения файла (MIME-тип).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «HTTP-сервер, download файлов»):
 *   Сервер отдаёт файлы клиенту для скачивания.
 * Где в коде:
 *   - sendFile(): fs.readFile + Content-Disposition: attachment — download на стороне сервера;
 *   - маршрут GET /files/:filename.
 */

const http = require('http');
const url = require('url');
const fs = require('fs');       // работа с файловой системой
const path = require('path');   // безопасное построение путей

// Абсолютный путь к каталогу со статикой (рядом с index.js)
const staticDir = path.join(__dirname, 'static');

/**
 * Проверяет, что URL заканчивается на нужное расширение.
 * @param {string} extension — расширение без точки (txt, html, ...)
 * @param {string} urlPath — pathname из URL
 */
const isStatic = (extension, urlPath) => new RegExp(`^/.*\\.${extension}$`).test(urlPath);

/** Ответ 404 — файл не найден */
function writeHTTP404(res) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404: File Not Found');
}

/** Ответ 405 — метод не GET */
function writeHTTP405(res) {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('405: Method Not Allowed');
}

/**
 * Читает файл с диска и отправляет клиенту.
 * @param {string} filename — имя файла в папке static
 * @param {http.ServerResponse} res
 * @param {object} headers — заголовки Content-Type и др.
 */
function sendFile(filename, res, headers) {
    // fs.readFile — асинхронное чтение файла целиком в Buffer
    fs.readFile(path.join(staticDir, filename), (err, data) => {
        if (err) return writeHTTP404(res);

        res.writeHead(200, {
            ...headers,
            // [ОСОБЕННОСТЬ: download] Content-Disposition: attachment — браузер сохраняет файл
            'Content-Disposition': `attachment; filename="${filename}"`
        });
        // [ОСОБЕННОСТЬ: download] отправка содержимого файла клиенту
        res.end(data);
    });
}

const server = http.createServer((req, res) => {
    const pathname = url.parse(req.url, true).pathname;

    if (pathname.startsWith('/files/')) {
        if (req.method !== 'GET') {
            return writeHTTP405(res);
        }

        // Извлекаем имя файла из пути /files/sample.txt → sample.txt
        const filename = pathname.replace('/files/', '').trim();

        // Выбор MIME-типа по расширению файла
        if (isStatic('txt', pathname)) sendFile(filename, res, { 'Content-Type': 'text/plain; charset=utf-8' });
        else if (isStatic('html', pathname)) sendFile(filename, res, { 'Content-Type': 'text/html; charset=utf-8' });
        else if (isStatic('css', pathname)) sendFile(filename, res, { 'Content-Type': 'text/css; charset=utf-8' });
        else if (isStatic('js', pathname)) sendFile(filename, res, { 'Content-Type': 'application/javascript; charset=utf-8' });
        else if (isStatic('png', pathname)) sendFile(filename, res, { 'Content-Type': 'image/png' });
        else if (isStatic('docx', pathname)) sendFile(filename, res, { 'Content-Type': 'application/msword' });
        else if (isStatic('json', pathname)) sendFile(filename, res, { 'Content-Type': 'application/json; charset=utf-8' });
        else if (isStatic('xml', pathname)) sendFile(filename, res, { 'Content-Type': 'application/xml; charset=utf-8' });
        else if (isStatic('mp4', pathname)) sendFile(filename, res, { 'Content-Type': 'video/mp4' });
        else writeHTTP404(res); // неизвестное расширение
    } else {
        writeHTTP404(res);
    }
});

server.listen(5000, () => console.log('http://localhost:5000/files/sample.txt'));
