const http = require('http');

const handler = (req, res) => {
    if (req.method !== 'POST') {
        res.writeHead(405, { 'Content-Type': 'text/plain' });
        return res.end('Method Not Allowed');
    }
    console.log("Header: " + req.headers['content-type']);

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
        const fields = Object.fromEntries(new URLSearchParams(body));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ fields }));
    });
};

const server = http.createServer();
server.listen(3024, () => console.log('Server: http://localhost:3024 (POST x-www-form-urlencoded)'))
        .on('error', (e) => console.log('Error:', e.code))
        .on('request', handler);