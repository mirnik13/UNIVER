const http = require('http');
const redis = require('redis');

const client = redis.createClient(6379, 'localhost');

const getBody = (req) => new Promise(resolve => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => resolve(body));
});

const server = http.createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    try {
        if (req.method === 'GET' && req.url.startsWith('/api/keys/')) {
            const key = req.url.split('/')[3];
            client.get(key, (err, value) => {
                if (err) throw err;
                res.end(JSON.stringify({ key, value }));
            });
        } else if ((req.method === 'POST' || req.method === 'PUT') && req.url === '/api/keys') {
            const { key, value } = JSON.parse(await getBody(req));
            client.set(key, value, () => {
                res.end(JSON.stringify({ key, value }));
            });
        } else if (req.method === 'DELETE' && req.url.startsWith('/api/keys/')) {
            const key = req.url.split('/')[3];
            client.del(key, (err, deleted) => {
                if (deleted === 0) res.writeHead(404);
                res.end(JSON.stringify({ key, deleted: !!deleted }));
            });
        } else {
            res.writeHead(404);
            res.end('Not found');
        }
    } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: err.message }));
    }
});

server.listen(5000, () => console.log('Server running on port 5000'));