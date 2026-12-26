const http = require('http');
const oracledb = require('oracledb');

const dbConfig = {
    user: 'KPIZZA',
    password: '555555',
    connectString: 'localhost:1521/KIPIZZA_PDB'
};

const server = http.createServer(async (req, res) => {
    // Ожидаем PUT /api/celebrities/123 (id в конце URL)
    if (req.method === 'PUT' && req.url.startsWith('/api/celebrities/')) {
        const id = req.url.split('/')[3]; // извлекаем id из URL
        if (!id) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Missing id' }));
        }

        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            let conn;
            try {
                const { full_name, nationality, req_photo_path } = JSON.parse(body);
                conn = await oracledb.getConnection(dbConfig);

                const result = await conn.execute(
                    `UPDATE Celebrities
                     SET full_name = COALESCE(:1, full_name),
                         nationality = COALESCE(:2, nationality),
                         req_photo_path = COALESCE(:3, req_photo_path)
                     WHERE id = :4`,
                    [full_name || null, nationality || null, req_photo_path || null, id],
                    { autoCommit: true }
                );

                if (result.rowsAffected === 0) {
                    res.writeHead(404);
                    return res.end(JSON.stringify({ error: 'Record not found' }));
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'updated', rowsAffected: result.rowsAffected }));
            } catch (err) {
                console.error(err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            } finally {
                if (conn) conn.close();
            }
        });
    } else {
        res.writeHead(404);
        res.end();
    }
});

server.listen(5000, () => console.log('PUT http://localhost:5000/api/celebrities/{id}'));