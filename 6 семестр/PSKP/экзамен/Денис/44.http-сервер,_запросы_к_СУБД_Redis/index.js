/**
 * Задача 44: HTTP-сервер, запросы к СУБД Redis.
 *
 * Redis — in-memory key-value хранилище (строки, списки, hash и др.).
 * Используется для кэша, сессий, очередей.
 *
 * CRUD для ключей:
 *   GET    /api/keys/:key  — client.get(key)
 *   POST   /api/keys       — client.set(key, value) — создание
 *   PUT    /api/keys       — client.set(key, value) — обновление
 *   DELETE /api/keys/:key  — client.del(key)
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «запросы к СУБД Redis»):
 *  *   CRUD ключ-значение в Redis.
 *  * Где в коде:
 *  *   - client.get(key) — чтение;
 *  *   - client.set(key, value) — запись;
 *  *   - client.del(key) — удаление.
 */

const http = require('http');
const redis = require('redis');

function getBody(req, cb) {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => cb(body));
}

/** createClient — подключение к Redis по URL */
const client = redis.createClient({ url: 'redis://localhost:6379/' });

client.on('error', err => console.error('Redis error:', err.message));

const server = http.createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    try {
        if (req.method === 'GET' && req.url.startsWith('/api/keys/')) {
            const key = decodeURIComponent(req.url.split('/')[3]);
            // [ОСОБЕННОСТЬ: Redis GET] чтение значения по ключу
            const value = await client.get(key);
            res.writeHead(200);
            res.end(JSON.stringify({ key, value }));
        } else if (req.method === 'POST' && req.url === '/api/keys') {
            getBody(req, body => {
                let data;
                try {
                    data = JSON.parse(body); // { key, value }
                } catch {
                    res.writeHead(400);
                    res.end(JSON.stringify({ error: 'Invalid JSON' }));
                    return;
                }
                // [ОСОБЕННОСТЬ: Redis SET] создание/обновление ключа
                client.set(data.key, data.value).then(() => {
                    res.writeHead(200);
                    res.end(JSON.stringify({ key: data.key, value: data.value }));
                });
            });
        } else if (req.method === 'PUT' && req.url === '/api/keys') {
            getBody(req, body => {
                let data;
                try {
                    data = JSON.parse(body);
                } catch {
                    res.writeHead(400);
                    res.end(JSON.stringify({ error: 'Invalid JSON' }));
                    return;
                }
                // [ОСОБЕННОСТЬ: Redis SET] обновление ключа (PUT)
                client.set(data.key, data.value).then(() => {
                    res.writeHead(200);
                    res.end(JSON.stringify({ key: data.key, value: data.value }));
                });
            });
        } else if (req.method === 'DELETE' && req.url.startsWith('/api/keys/')) {
            const key = decodeURIComponent(req.url.split('/')[3]);
            // [ОСОБЕННОСТЬ: Redis DEL] удаление ключа
            const deleted = await client.del(key);
            if (!deleted) {
                res.writeHead(404);
                res.end(JSON.stringify({ error: 'Key not found' }));
            } else {
                res.writeHead(200);
                res.end(JSON.stringify({ key, deleted: true }));
            }
        } else if (req.url === '/api/keys' || req.url.startsWith('/api/keys/')) {
            res.writeHead(405);
            res.end(JSON.stringify({ error: 'Method Not Allowed' }));
        } else {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Not found' }));
        }
    } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: err.message }));
    }
});

client.connect()
    .then(() => server.listen(5000, () => console.log('http://localhost:5000/api/keys')))
    .catch(err => console.error('Redis connect error:', err.message));
