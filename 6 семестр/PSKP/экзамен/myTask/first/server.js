const http = require('http');

const server = http.createServer((req, res) => {
    if (req.url === '/html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>success</h1><p>Welcome to /html</p>');
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found - the requested URL does not exist');
    }
});

server.listen(5000, () => {
    console.log('Server running at http://localhost:5000/html');
});