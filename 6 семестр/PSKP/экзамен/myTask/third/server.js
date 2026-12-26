const http = require('http');
const url = require('url');

const handler = (req, res) => {
    const { pathname } = url.parse(req.url);
    const parts = pathname.split('/').filter(p => p);

    if (parts[0] === 'calc' && parts.length === 4) {
        const operation = parts[1];
        const a = parseFloat(parts[2]);
        const b = parseFloat(parts[3]);
        let result;
        let valid = true;

        switch (operation) {
            case 'add': result = a + b; break;
            case 'sub': result = a - b; break;
            case 'mul': result = a * b; break;
            case 'div':
                if (b === 0) {
                    res.writeHead(400, { 'Content-Type': 'text/plain' });
                    return res.end('Error: Division by zero');
                }
                result = a / b;
                break;
            default:
                valid = false;
        }

        if (valid && !isNaN(result)) {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end(`Result: ${result}`);
        } else {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end('Invalid operation or numbers');
        }
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
};

const server = http.createServer();
server.listen(5000, () => console.log('Server running at http://localhost:5000'))
        .on('error', (e) => console.log('Error:', e.code))
        .on('request', handler);