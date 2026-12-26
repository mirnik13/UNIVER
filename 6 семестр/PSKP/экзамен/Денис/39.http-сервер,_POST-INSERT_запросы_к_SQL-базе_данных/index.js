/**
 * Задача 39: HTTP-сервер, POST (INSERT) запросы к SQL-базе данных.
 *
 * POST /api/faculties — вставка новой записи в таблицу FACULTY.
 * Параметризованный запрос (@f, @fn) защищает от SQL-инъекций.
 *
 * Тело запроса (JSON): { "FACULTY": "ИВТ", "FACULTY_NAME": "Информатика" }
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «POST-INSERT запросы к SQL»):
 *   POST /api/faculties → SQL INSERT с параметрами.
 * Где в коде:
 *   - .input('f', ...) + INSERT INTO FACULTY — параметризованный INSERT.
 */

const http = require('http');
const sql = require('mssql');

const config = {
    user: 'sa',
    password: '1111',
    server: 'localhost',
    port: 1433,
    database: 'MNV',
    pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
    options: { encrypt: false, trustServerCertificate: true }
};

/**
 * Сбор тела HTTP-запроса в строку (callback-стиль).
 * @param {http.IncomingMessage} req
 * @param {function(string): void} cb — callback с полным телом
 */
function getBody(req, cb) {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => cb(body));
}

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'POST' && req.url === '/api/faculties') {
        getBody(req, body => {
            const data = JSON.parse(body);

            /**
             * .input(name, type, value) — привязка параметра к SQL-запросу.
             * sql.VarChar / sql.NVarChar — типы данных MSSQL.
             */
            pool.request()
                .input('f', sql.VarChar(50), data.FACULTY)
                .input('fn', sql.NVarChar(50), data.FACULTY_NAME)
                .query(
                    // INSERT + SELECT — возвращаем все факультеты после вставки
                    // [ОСОБЕННОСТЬ: POST + INSERT] вставка записи в FACULTY
                    'INSERT INTO FACULTY(FACULTY, FACULTY_NAME) VALUES(@f, @fn); SELECT * FROM FACULTY',
                    (err, result) => {
                        if (err) {
                            res.writeHead(500);
                            res.end(JSON.stringify({ error: err.message }));
                        } else {
                            res.writeHead(200);
                            res.end(JSON.stringify(result.recordset, null, 2));
                        }
                    }
                );
        });
    } else if (req.url === '/api/faculties') {
        res.writeHead(405);
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not found' }));
    }
});

const pool = new sql.ConnectionPool(config, err => {
    if (err) {
        console.error('DB error:', err.message);
        return;
    }
    server.listen(5000, () => console.log('http://localhost:5000/api/faculties'));
});
