/**
 * Задача 41: HTTP-сервер, DELETE запросы к SQL-базе данных.
 *
 * DELETE /api/faculties/:id — удаление факультета по коду.
 * Route-параметр id извлекается из URL: /api/faculties/ИВТ → id = "ИВТ"
 *
 * RTRIM(FACULTY) — обрезка пробелов (char-поля в MSSQL дополняются пробелами).
 * Сначала SELECT (вернуть удаляемую запись), затем DELETE.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «DELETE запросы к SQL»):
 *   DELETE /api/faculties/:id → SQL DELETE.
 * Где в коде:
 *   - req.url.split('/')[3] — id из route;
 *   - DELETE FROM FACULTY WHERE RTRIM(FACULTY)=@f.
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

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'DELETE' && req.url.startsWith('/api/faculties/')) {
        /**
         * req.url.split('/') для "/api/faculties/ИВТ":
         *   ["", "api", "faculties", "ИВТ"] → индекс [3] = id
         * decodeURIComponent — раскодирование %XX в URL
         */
        const id = decodeURIComponent(req.url.split('/')[3]);

        pool.request()
            .input('f', sql.VarChar(50), id)
            .query(
                // [ОСОБЕННОСТЬ: DELETE] удаление записи из FACULTY
                'SELECT * FROM FACULTY WHERE RTRIM(FACULTY)=@f; DELETE FROM FACULTY WHERE RTRIM(FACULTY)=@f',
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
    } else if (req.url === '/api/faculties' || req.url.startsWith('/api/faculties/')) {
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
    server.listen(5000, () => console.log('http://localhost:5000/api/faculties/:id'));
});
