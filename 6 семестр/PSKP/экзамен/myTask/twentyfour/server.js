const http = require('http');
const { Sequelize, DataTypes } = require('sequelize');
const oracledb = require('oracledb');

const sequelize = new Sequelize({
    dialect: 'oracle',
    username: 'KPIZZA',
    password: '555555',
    dialectModule: oracledb,
    dialectOptions: {
        connectString: 'localhost:1521/KIPIZZA_PDB'
    },
    logging: false
});

const Celebrity = sequelize.define('Celebrity', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'ID'               // ← заглавными
    },
    full_name: {
        type: DataTypes.STRING(200),
        allowNull: false,
        field: 'FULL_NAME'
    },
    nationality: {
        type: DataTypes.STRING(100),
        field: 'NATIONALITY'
    },
    req_photo_path: {
        type: DataTypes.STRING(500),
        field: 'REQ_PHOTO_PATH'
    }
}, {
    tableName: 'CELEBRITIES',    // тоже заглавными (если таблица без кавычек)
    timestamps: false
});

const getBody = req => new Promise(resolve => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => resolve(body));
});

const server = http.createServer(async (req, res) => {
    const { method, url } = req;
    const matchId = url.match(/^\/api\/celebrities\/(\d+)$/);
    res.setHeader('Content-Type', 'application/json');

    try {
        if (method === 'GET' && url === '/api/celebrities') {
        res.end(JSON.stringify(await Celebrity.findAll()));
        } else if (method === 'GET' && matchId) {
        const c = await Celebrity.findByPk(matchId[1]);
        if (!c) {
            res.writeHead(404);
            res.end('{"error":"Not found"}');
        } else {
            res.end(JSON.stringify(c));
        }
        } else if (method === 'POST' && url === '/api/celebrities') {
        const data = JSON.parse(await getBody(req));
        if (!data.full_name) {
            res.writeHead(400);
            res.end('{"error":"full_name required"}');
        } else {
            const c = await Celebrity.create(data);
            res.writeHead(201);
            res.end(JSON.stringify(c));
        }
        } else if (method === 'PUT' && matchId) {
        const c = await Celebrity.findByPk(matchId[1]);
        if (!c) {
            res.writeHead(404);
            res.end('{"error":"Not found"}');
        } else {
            const upd = JSON.parse(await getBody(req));
            Object.assign(c, upd);
            await c.save();
            res.end(JSON.stringify(c));
        }
        } else if (method === 'DELETE' && matchId) {
        const del = await Celebrity.destroy({ where: { id: matchId[1] } });
        if (!del) {
            res.writeHead(404);
            res.end('{"error":"Not found"}');
        } else {
            res.writeHead(204);
            res.end();
        }
        } else {
        res.writeHead(404);
        res.end('{"error":"Not found"}');
        }
    } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: err.message }));
    }
});

sequelize.sync().then(() => {
    server.listen(5000, () => console.log('http://localhost:5000'));
});