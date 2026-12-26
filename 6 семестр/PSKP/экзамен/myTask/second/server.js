const http = require('http');
const url = require('url');

let items = [
    { id: 1, name: 'Item 1', category: 'general' },
    { id: 2, name: 'Item 2', category: 'work' }
];
let nextId = 3;

const sendJson = (res, status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
};

const handler = (req, res) => {
    const { pathname } = url.parse(req.url, true);
    const method = req.method;
    const allowed = ['GET', 'POST', 'PUT', 'DELETE'];

    // ----- Проверка пути -----
    if (!pathname.startsWith('/api/items')) {
        sendJson(res, 404, { error: 'Not Found' });
    }
    else {
        const parts = pathname.split('/').filter(p => p);
        const hasId = parts.length === 3 && /^\d+$/.test(parts[2]);
        const id = hasId ? parseInt(parts[2]) : null;

        // ----- Некорректный путь -----
        if ((parts.length === 3 && !hasId) || parts.length > 3) {
            sendJson(res, 404, { error: 'Not Found' });
        }
        // ----- Метод не разрешён -----
        else if (!allowed.includes(method)) {
            res.writeHead(405, {
                'Content-Type': 'application/json',
                'Allow': allowed.join(', ')
            });
            res.end(JSON.stringify({
                error: 'Method Not Allowed',
                allowed
            }));
        }
        // ----- GET -----
        else if (method === 'GET') {
            if (hasId) {
                const item = items.find(i => i.id === id);
                if (!item) {
                    sendJson(res, 404, { error: 'Item not found' });
                } else {
                    sendJson(res, 200, item);
                }
            } else {
                sendJson(res, 200, items);
            }
        }
        // ----- POST -----
        else if (method === 'POST') {
            if (hasId) {
                sendJson(res, 400, { error: 'POST does not support id in path' });
            } else {
                let body = '';
                req.on('data', chunk => body += chunk);
                req.on('end', () => {
                    try {
                        const { name, category } = JSON.parse(body);
                        if (!name || !category) {
                            throw new Error('Both "name" and "category" are required');
                        }
                        const newItem = { id: nextId++, name, category };
                        items.push(newItem);
                        sendJson(res, 201, newItem);
                    } catch (err) {
                        sendJson(res, 400, { error: err.message });
                    }
                });
            }
        }
        // ----- PUT -----
        else if (method === 'PUT') {
            if (!hasId) {
                sendJson(res, 400, { error: 'PUT requires id in path, e.g. /api/items/1' });
            } else {
                let body = '';
                req.on('data', chunk => body += chunk);
                req.on('end', () => {
                    try {
                        const updates = JSON.parse(body);
                        const item = items.find(i => i.id === id);
                        if (!item) {
                            sendJson(res, 404, { error: 'Item not found' });
                        } else {
                            if (updates.name !== undefined) item.name = updates.name;
                            if (updates.category !== undefined) item.category = updates.category;
                            sendJson(res, 200, item);
                        }
                    } catch (err) {
                        sendJson(res, 400, { error: err.message });
                    }
                });
            }
        }
        // ----- DELETE -----
        else if (method === 'DELETE') {
            if (!hasId) {
                sendJson(res, 400, { error: 'DELETE requires id in path, e.g. /api/items/1' });
            } else {
                const index = items.findIndex(i => i.id === id);
                if (index === -1) {
                    sendJson(res, 404, { error: 'Item not found' });
                } else {
                    const deleted = items.splice(index, 1);
                    sendJson(res, 200, { deleted: deleted[0] });
                }
            }
        }
    }
};

const server = http.createServer();   // создаём пустой сервер
server.on('request', handler);        // добавляем обработчик запросов
server.listen(5000, () => {
    console.log('Server running at http://localhost:5000/api/items');
});