const http = require('http');
const url = require('url');

const handler = (req, res) => {
    const { pathname, query } = url.parse(req.url, true);

    if (req.method === 'GET' && pathname === '/calc') {
        const { op, a, b } = query;
        const numA = parseFloat(a);
        const numB = parseFloat(b);

        if (isNaN(numA) || isNaN(numB)) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end('Error: a and b must be numbers');
        }
        else if (op === 'add') {
            const result = numA + numB;
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end(`Result: ${result}`);
        }
        else if (op === 'sub') {
            const result = numA - numB;
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end(`Result: ${result}`);
        }
        else if (op === 'mul') {
            const result = numA * numB;
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end(`Result: ${result}`);
        }
        else if (op === 'div') {
            if (numB === 0) {
                res.writeHead(400, { 'Content-Type': 'text/plain' });
                res.end('Error: division by zero');
            } else {
                const result = numA / numB;
                res.writeHead(200, { 'Content-Type': 'text/plain' });
                res.end(`Result: ${result}`);
            }
        }
        else {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end('Error: unknown operation');
        }
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
};

const server = http.createServer();
server.listen(5000, () => console.log('Server: http://localhost:5000/calc?op=add&a=10&b=5'))
        .on('error', (e) => console.log('Error:', e.code))
        .on('request', handler);