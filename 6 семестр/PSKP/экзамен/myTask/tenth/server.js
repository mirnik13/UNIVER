const http = require('http');
const multiparty = require('multiparty');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Читаем HTML-файл один раз при старте (можно и каждый запрос, но так эффективнее)
let uploadForm = '';
try {
    uploadForm = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
} catch (err) {
    console.error('Error reading index.html:', err.message);
    uploadForm = '<h1>File index.html not found</h1>';
}

const handler = (req, res) => {
    const { method, url } = req;
    console.log("Header: " + req.headers['content-type']);
    // Страница с формой
    if (method === 'GET' && url === '/upload-form') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(uploadForm);
    }
    
    // Обработка POST /upload (multipart/form-data)
    if (method === 'POST' && url === '/upload') {
        const contentType = req.headers['content-type'];
        if (!contentType || !contentType.includes('multipart/form-data')) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            return res.end('Expected multipart/form-data');
        }

        const form = new multiparty.Form({
            uploadDir: uploadDir,
            autoFiles: true,
            autoFields: true
        });

        form.parse(req, (err, fields, files) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
                return res.end(`<h3>Ошибка: ${err.message}</h3>`);
            }

            const textValue = fields.text ? fields.text[0] : '';
            const uploadedFile = files.upload ? files.upload[0] : null;
            const fileName = uploadedFile ? uploadedFile.originalFilename : 'none';
            const savedPath = uploadedFile ? uploadedFile.path : '';

            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(`
                <!DOCTYPE html>
                <html>
                <head><meta charset="utf-8"><title>Upload result</title></head>
                <body>
                    <h2>Файл получен</h2>
                    <p>Текст: ${textValue}</p>
                    <p>Имя файла: ${fileName}</p>
                    <p>Сохранён как: ${savedPath}</p>
                    <a href="/upload-form">Загрузить ещё</a>
                </body>
                </html>
            `);
        });
        return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
};

const server = http.createServer();
server.listen(3025, () => console.log('Server: http://localhost:3025/upload-form'))
        .on('error', (e) => console.log('Error:', e.code))
        .on('request', handler);