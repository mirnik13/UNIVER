/**
 * Задача 38: HTTP-сервер, GET (SELECT) запросы к SQL-базе данных.
 *
 * mssql — драйвер Microsoft SQL Server для Node.js.
 * ConnectionPool — пул переиспользуемых соединений с БД (эффективнее одного connect).
 *
 * GET /api/faculties → SELECT * FROM FACULTY → JSON-массив записей.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «GET-SELECT запросы к SQL»):
 *   GET /api/faculties → SQL SELECT.
 * Где в коде:
 *   - pool.request().query('SELECT * FROM FACULTY') — SELECT к MSSQL.
 */

const http = require('http');
const sql = require('mssql');

/** Параметры подключения к MS SQL Server */
const config = {
    user: 'sa',                  // логин SQL Server
    password: '1111',
    server: 'localhost',         // хост (или IP)
    port: 1433,                  // стандартный порт MSSQL
    database: 'MNV',             // имя базы данных
    pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }, // настройки пула
    options: { encrypt: false, trustServerCertificate: true } // для локальной разработки
};

const server = http.createServer((req, res) => {
    // Заголовок Content-Type для всех ответов — JSON
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'GET' && req.url === '/api/faculties') {
        /**
         * pool.request().query(sql, callback):
         *   выполняет SQL-запрос SELECT
         *   result.recordset — массив строк результата
         */
        // [ОСОБЕННОСТЬ: GET + SELECT] SQL-запрос чтения из FACULTY
        pool.request().query('SELECT * FROM FACULTY', (err, result) => {
            if (err) {
                res.writeHead(500); // Internal Server Error — ошибка БД
                res.end(JSON.stringify({ error: err.message }));
            } else {
                res.writeHead(200);
                res.end(JSON.stringify(result.recordset));
            }
        });
    } else if (req.url === '/api/faculties') {
        // POST/PUT/DELETE на этот URL — 405
        res.writeHead(405);
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not found' }));
    }
});

/**
 * ConnectionPool создаётся с callback — сервер стартует только после успешного подключения к БД.
 */
const pool = new sql.ConnectionPool(config, err => {
    if (err) {
        console.error('DB error:', err.message);
        return;
    }
    server.listen(5000, () => console.log('http://localhost:5000/api/faculties'));
});
