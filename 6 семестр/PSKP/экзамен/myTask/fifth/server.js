// server.js (CommonJS)
const http = require('http');

const server = http.createServer((req, res) => {
    // Обрабатываем только POST, PUT
    if (req.method === 'POST' || req.method === 'PUT') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                // Пытаемся распарсить JSON
                const parsedBody = JSON.parse(body);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    message: 'Body received',
                    data: parsedBody
                }));
            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
    } else {
        res.writeHead(405, { 'Content-Type': 'text/plain' });
        res.end('Method Not Allowed (use POST/PUT)');
    }
});

server.listen(3020, () => console.log('Server: http://localhost:3020'));