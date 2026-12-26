const http = require('http');
const oracledb = require('oracledb');

const dbConfig = {
    user: 'KPIZZA',
    password: '555555',
    connectString: 'localhost:1521/KIPIZZA_PDB'
};

const server = http.createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/api/celebrities') {
        res.writeHead(404); return res.end();
    }

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
        let conn;
        try {
            const { id, full_name, nationality, req_photo_path } = JSON.parse(body);
            conn = await oracledb.getConnection(dbConfig);
            await conn.execute(
                `INSERT INTO Celebrities (full_name, nationality, req_photo_path)
                 VALUES (:1, :2, :3)`,
                [full_name, nationality || null, req_photo_path || null],
                { autoCommit: true }
            );
            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'ok' }));
        } catch (err) {
            res.writeHead(500).end(JSON.stringify({ error: err.message }));
        } finally {
            if (conn) conn.close();
        }
    });
});

server.listen(5000, () => console.log('POST http://localhost:5000/api/celebrities'));