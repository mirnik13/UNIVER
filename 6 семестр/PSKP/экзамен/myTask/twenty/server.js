const http = require('http');
const oracledb = require('oracledb');

const dbConfig = {
    user: 'KPIZZA',
    password: '555555',
    connectString: 'localhost:1521/KIPIZZA_PDB'
};

const server = http.createServer(async (req, res) => {
    if (req.method === 'DELETE' && req.url.startsWith('/api/celebrities/')) {
        const id = req.url.split('/')[3]; // извлекаем id из URL
        if (!id) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Missing id' }));
        }

        let conn;
        try {
            conn = await oracledb.getConnection(dbConfig);
            const result = await conn.execute(
                `DELETE FROM Celebrities WHERE id = :id`,
                [id],
                { autoCommit: true }
            );

            if (result.rowsAffected === 0) {
                res.writeHead(404, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Record not found' }));
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'deleted', rowsAffected: result.rowsAffected }));
        } catch (err) {
            console.error(err);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        } finally {
            if (conn) conn.close();
        }
    } else {
        res.writeHead(404);
        res.end();
    }
});

server.listen(5000, () => console.log('DELETE http://localhost:5000/api/celebrities/{id}'));