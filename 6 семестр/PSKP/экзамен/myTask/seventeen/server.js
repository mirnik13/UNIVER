const http = require('http');
const oracledb = require('oracledb');

const dbConfig = {
    user: 'KPIZZA',
    password: '555555',
    connectString: 'localhost:1521/KIPIZZA_PDB'
};

// Глобальная переменная для пула (будет инициализирована позже)
let pool = null;

// Основной обработчик HTTP-запросов
const handler = async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'GET' && req.url === '/api/celebrities') {
        let connection;
        try {
            connection = await pool.getConnection();
            const result = await connection.execute(
                `SELECT id, full_name, nationality, req_photo_path FROM Celebrities`,
                [],
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );
            res.writeHead(200);
            res.end(JSON.stringify(result.rows));
        } catch (err) {
            console.error(err);
            res.writeHead(500);
            res.end(JSON.stringify({ error: err.message }));
        } finally {
            if (connection) connection.close();
        }
    } else if (req.url === '/api/celebrities') {
        res.writeHead(405);
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not found' }));
    }
};

// Создаём пул соединений и запускаем сервер
oracledb.createPool(dbConfig, (err, createdPool) => {
    if (err) {
        console.error('Ошибка создания пула соединений:', err.message);
        return;
    }
    pool = createdPool;

    const server = http.createServer(handler);
    server.listen(5000, () => {
        console.log('HTTP сервер запущен на http://localhost:5000/api/celebrities');
    });
});