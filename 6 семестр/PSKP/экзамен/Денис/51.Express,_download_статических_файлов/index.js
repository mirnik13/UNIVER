/**
 * Задача 51: Express, download статических файлов.
 *
 * /static/:file — просмотр файла в браузере (inline).
 * /download/:file — принудительное скачивание (res.download).
 *
 * res.sendFile — отдача файла с правильным Content-Type.
 * res.download — добавляет Content-Disposition: attachment.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «Express, download статических файлов»):
 *   res.sendFile (просмотр) и res.download (скачивание).
 * Где в коде:
 *   - res.download(filePath) — принудительный download.
 */

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

const staticDir = path.join(__dirname, 'static');

/** Проверка расширения файла в URL */
const isStatic = (extension, urlPath) => new RegExp(`^.*/.*\\.${extension}$`).test(urlPath);

/** Таблица MIME-типов: [расширение, Content-Type] */
const staticTypes = [
    ['txt', 'text/plain; charset=utf-8'],
    ['html', 'text/html; charset=utf-8'],
    ['css', 'text/css; charset=utf-8'],
    ['js', 'application/javascript; charset=utf-8'],
    ['png', 'image/png'],
    ['docx', 'application/msword'],
    ['json', 'application/json; charset=utf-8'],
    ['xml', 'application/xml; charset=utf-8'],
    ['mp4', 'video/mp4'],
];

function getStaticType(urlPath) {
    return staticTypes.find(([ext]) => isStatic(ext, urlPath));
}

/**
 * Общая логика отдачи статического файла.
 * @param {boolean} download — true: скачивание, false: просмотр
 */
function handleStatic(req, res, download) {
    const urlPath = req.path;
    const type = getStaticType(urlPath);

    if (!type) {
        return res.status(404).send('404: File Not Found');
    }

    const filename = urlPath.split('/').pop();
    if (!filename) {
        return res.status(400).send('400 Bad Request');
    }

    const filePath = path.join(staticDir, filename);

    // fs.access — проверка существования файла без чтения
    fs.access(filePath, fs.constants.F_OK, err => {
        if (err) return res.status(404).send('404: File Not Found');
        // [ОСОБЕННОСТЬ: Express download] Content-Disposition: attachment
        if (download) res.download(filePath);
        else res.type(type[1]).sendFile(filePath);
    });
}

app.get('/static/:file', (req, res) => handleStatic(req, res, false));
app.get('/download/:file', (req, res) => handleStatic(req, res, true));

app.use((req, res) => {
    if (req.path === '/static' || req.path === '/download') {
        res.status(400).send('400 Bad Request');
    } else if (/^\/(static|download)\/.+/.test(req.path)) {
        res.status(405).send('405 Method Not Allowed');
    } else {
        res.status(404).send('404 Not Found');
    }
});

app.listen(5000, () => console.log('http://localhost:5000/static/sample.txt'));
