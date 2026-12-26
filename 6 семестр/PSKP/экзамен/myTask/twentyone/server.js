const http = require('http');
const { MongoClient } = require('mongodb');

const uri = 'mongodb://localhost:27017/BSTU';
const client = new MongoClient(uri);
let db;

const getBody = (req) => {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => resolve(body));
        req.on('error', reject);
    });
};

const server = http.createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    try {
        // GET /api/celebrities – получить всех
        if (req.method === 'GET' && req.url === '/api/celebrities') {
            const docs = await db.collection('Celebrities').find({}).toArray();
            res.writeHead(200);
            return res.end(JSON.stringify(docs));
        }

        // POST /api/celebrities – добавить одного
        if (req.method === 'POST' && req.url === '/api/celebrities') {
            const body = await getBody(req);
            let data;
            try { data = JSON.parse(body); } catch { throw new Error('Invalid JSON'); }
            // Проверка обязательного поля full_name
            if (!data.full_name) {
                res.writeHead(400);
                return res.end(JSON.stringify({ error: 'Missing full_name' }));
            }
            const result = await db.collection('Celebrities').insertOne(data);
            const newDoc = await db.collection('Celebrities').findOne({ _id: result.insertedId });
            res.writeHead(201);
            return res.end(JSON.stringify(newDoc));
        }

        // PUT /api/celebrities/{id} – обновить по _id
        if (req.method === 'PUT' && req.url.startsWith('/api/celebrities/')) {
            const id = req.url.split('/')[3];
            if (!id) throw new Error('Missing id');
            const body = await getBody(req);
            let update;
            try { update = JSON.parse(body); } catch { throw new Error('Invalid JSON'); }
            const { ObjectId } = require('mongodb'); // для работы с _id
            const result = await db.collection('Celebrities').findOneAndUpdate(
                { _id: new ObjectId(id) },
                { $set: update },
                { returnDocument: 'after' }
            );
            if (!result) {
                res.writeHead(404);
                return res.end(JSON.stringify({ error: 'Not found' }));
            }
            res.writeHead(200);
            return res.end(JSON.stringify(result));
        }

        // DELETE /api/celebrities/{id} – удалить по _id
        if (req.method === 'DELETE' && req.url.startsWith('/api/celebrities/')) {
            const id = req.url.split('/')[3];
            if (!id) throw new Error('Missing id');
            const { ObjectId } = require('mongodb');
            const result = await db.collection('Celebrities').findOneAndDelete({ _id: new ObjectId(id) });
            if (!result) {
                res.writeHead(404);
                return res.end(JSON.stringify({ error: 'Not found' }));
            }
            res.writeHead(200);
            return res.end(JSON.stringify({ deleted: result }));
        }

        // Остальные маршруты
        if (req.url === '/api/celebrities' || req.url.startsWith('/api/celebrities/')) {
            res.writeHead(405);
            return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
        }
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not found' }));
    } catch (err) {
        console.error(err);
        res.writeHead(500);
        res.end(JSON.stringify({ error: err.message }));
    }
});

// Подключение к MongoDB и запуск сервера
client.connect()
    .then(() => {
        db = client.db('Celebrities'); // база данных
        // Создаём коллекцию, если её нет (не обязательно)
        return db.createCollection('Celebrities').catch(() => {});
    })
    .then(() => {
        server.listen(5000, () => {
            console.log('MongoDB + HTTP server: http://localhost:5000/api/celebrities');
        });
    })
    .catch(err => {
        console.error('MongoDB connection error:', err.message);
        process.exit(1);
    });