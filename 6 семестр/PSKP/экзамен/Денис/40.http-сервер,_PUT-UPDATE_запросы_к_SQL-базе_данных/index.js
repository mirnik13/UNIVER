/**
 * Задача 40: HTTP-сервер, PUT (UPDATE) запросы к SQL-базе данных.
 *
 * PUT /api/faculties — обновление FACULTY_NAME по ключу FACULTY.
 * UPDATE ... WHERE FACULTY=@f — изменяет только указанную запись.
 *
 * Тело (JSON): { "FACULTY": "ИВТ", "FACULTY_NAME": "Новое название" }
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «PUT-UPDATE запросы к SQL»):
 *   PUT /api/faculties → SQL UPDATE.
 * Где в коде:
 *   - UPDATE FACULTY SET FACULTY_NAME=@fn WHERE FACULTY=@f.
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

function getBody(req, cb) {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => cb(body));
}

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'PUT' && req.url === '/api/faculties') {
        getBody(req, body => {
            const data = JSON.parse(body);
            pool.request()
                .input('f', sql.VarChar(50), data.FACULTY)
                .input('fn', sql.NVarChar(50), data.FACULTY_NAME)
                .query(
                    // UPDATE + SELECT обновлённой строки
                    // [ОСОБЕННОСТЬ: PUT + UPDATE] обновление записи в FACULTY
                    'UPDATE FACULTY SET FACULTY_NAME=@fn WHERE FACULTY=@f; SELECT * FROM FACULTY WHERE FACULTY=@f',
                    (err, result) => {
                        if (err) {
                            res.writeHead(500);
                            res.end(JSON.stringify({ error: err.message }));
                        } else {
                            res.writeHead(200);
                            res.end(JSON.stringify(result.recordset));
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
