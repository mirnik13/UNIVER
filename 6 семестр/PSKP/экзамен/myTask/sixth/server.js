const http = require('http');

const handler = (req, res) => {
    // Ограничимся только POST (JSON обычно шлют в POST/PUT)
    if (req.method !== 'POST') {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Only POST allowed' }));
    }

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
        try {
            const data = JSON.parse(body);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                received: data,
                status: 'ok',
                timestamp: new Date().toISOString()
            }));
        } catch (err) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Invalid JSON', hint: 'Send valid JSON in request body' }));
        }
    });
};

const server = http.createServer();
server.listen(3021, () => console.log('Server: http://localhost:3021 (POST JSON)'))
        .on('error', (e) => console.log('Error:', e.code))
        .on('request', handler);