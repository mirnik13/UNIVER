/**
 * Задача 42: HTTP-сервер, запросы к NoSQL базе данных (MongoDB).
 *
 * MongoDB — документо-ориентированная БД (коллекции вместо таблиц, BSON/JSON документы).
 * mongodb — официальный драйвер Node.js.
 *
 * CRUD через коллекцию faculty:
 *   GET    /api/faculties       — find({})
 *   POST   /api/faculties       — insertOne
 *   PUT    /api/faculties       — findOneAndUpdate
 *   DELETE /api/faculties/:id   — findOneAndDelete
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «запросы к NoSQL MongoDB»):
 *   CRUD через MongoDB driver (коллекция faculty).
 * Где в коде:
 *   - db.collection('faculty').find/insertOne/findOneAndUpdate/findOneAndDelete.
 */

const http = require('http');
const { MongoClient } = require('mongodb');

/**
 * URI подключения к локальному контейнеру mongodb-lab (без логина/пароля):
 *   docker run -d --name mongodb-lab -p 27017:27017 mongo:latest
 */
const uri = 'mongodb://localhost:27017';

/** Сбор тела запроса в Promise (async/await стиль) */
function getBody(req) {
    return new Promise(resolve => {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => resolve(body));
    });
}

const client = new MongoClient(uri);
let db; // ссылка на базу после connect

const server = http.createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    try {
        if (req.method === 'GET' && req.url === '/api/faculties') {
            // find({}) — все документы коллекции; toArray() — массив
            // [ОСОБЕННОСТЬ: MongoDB find] чтение документов NoSQL
            const rows = await db.collection('faculty').find({}).toArray();
            res.writeHead(200);
            res.end(JSON.stringify(rows));
        } else if (req.method === 'POST' && req.url === '/api/faculties') {
            let data;
            try {
                data = JSON.parse(await getBody(req));
            } catch {
                res.writeHead(400);
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
                return;
            }
            // [ОСОБЕННОСТЬ: MongoDB insertOne] вставка документа
            const result = await db.collection('faculty').insertOne(data);
            // insertedId — _id созданного документа
            const doc = await db.collection('faculty').findOne({ _id: result.insertedId });
            res.writeHead(200);
            res.end(JSON.stringify(doc));
        } else if (req.method === 'PUT' && req.url === '/api/faculties') {
            let data;
            try {
                data = JSON.parse(await getBody(req));
            } catch {
                res.writeHead(400);
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
                return;
            }
            const { faculty, ...update } = data; // faculty — ключ поиска, остальное — поля обновления
            const result = await db.collection('faculty').findOneAndUpdate(
                { faculty },                    // фильтр
                { $set: update },               // оператор $set — обновить поля
                { returnDocument: 'after' }    // вернуть документ ПОСЛЕ обновления
            );
            res.writeHead(200);
            res.end(JSON.stringify(result));
        } else if (req.method === 'DELETE' && req.url.startsWith('/api/faculties/')) {
            const id = decodeURIComponent(req.url.split('/')[3]);
            const result = await db.collection('faculty').findOneAndDelete({ faculty: id });
            if (!result) {
                res.writeHead(404);
                res.end(JSON.stringify({ error: 'Not found' }));
            } else {
                res.writeHead(200);
                res.end(JSON.stringify(result));
            }
        } else if (req.url === '/api/faculties' || req.url.startsWith('/api/faculties/')) {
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
    .then(() => {
        db = client.db('EXAM_PSKP');
        server.listen(5000, () => console.log('http://localhost:5000/api/faculties'));
    })
    .catch(err => console.error('MongoDB error:', err.message));
