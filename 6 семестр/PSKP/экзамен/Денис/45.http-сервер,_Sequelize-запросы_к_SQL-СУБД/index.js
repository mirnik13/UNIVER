/**
 * Задача 45: HTTP-сервер, Sequelize-запросы к SQL-СУБД.
 *
 * Sequelize — ORM (Object-Relational Mapping): работа с таблицами как с JS-классами.
 * findAll, create, update, destroy — вместо сырого SQL.
 *
 * Модель Faculty описана в model.js (маппинг на таблицу FACULTY).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «Sequelize-запросы к SQL»):
 *   ORM вместо сырого SQL: findAll, create, update, destroy.
 * Где в коде:
 *   - Faculty.findAll(), Faculty.create(), Faculty.update(), Faculty.destroy().
 */

const http = require('http');
const Sequelize = require('sequelize');

/**
 * new Sequelize(database, username, password, options)
 * dialect: 'mssql' — Microsoft SQL Server
 */
const sequelize = new Sequelize('MNV', 'sa', '1111', {
    host: 'localhost',
    dialect: 'mssql',
    dialectOptions: { options: { encrypt: false, trustServerCertificate: true } }
});

// ORM(sequelize) — инициализирует модель Faculty и возвращает { Faculty }
const { Faculty } = require('./model').ORM(sequelize);

function getBody(req, cb) {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => cb(body));
}

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'GET' && req.url === '/api/faculties') {
        // SELECT * FROM FACULTY — через ORM
        // [ОСОБЕННОСТЬ: Sequelize findAll] ORM-аналог SELECT
        Faculty.findAll()
            .then(rows => {
                res.writeHead(200);
                res.end(JSON.stringify(rows));
            })
            .catch(err => {
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            });
    } else if (req.method === 'POST' && req.url === '/api/faculties') {
        getBody(req, body => {
            let data;
            try {
                data = JSON.parse(body);
            } catch {
                res.writeHead(400);
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
                return;
            }
            // [ОСОБЕННОСТЬ: Sequelize create] ORM-аналог INSERT
            Faculty.create(data)
                .then(row => {
                    res.writeHead(200);
                    res.end(JSON.stringify(row));
                })
                .catch(err => {
                    res.writeHead(500);
                    res.end(JSON.stringify({ error: err.message }));
                });
        });
    } else if (req.method === 'PUT' && req.url === '/api/faculties') {
        getBody(req, body => {
            let data;
            try {
                data = JSON.parse(body);
            } catch {
                res.writeHead(400);
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
                return;
            }
            // update(данные, { where }) + findByPk — обновить и вернуть запись
            // [ОСОБЕННОСТЬ: Sequelize update] ORM-аналог UPDATE
            Faculty.update(data, { where: { faculty: data.faculty } })
                .then(() => Faculty.findByPk(data.faculty))
                .then(row => {
                    res.writeHead(200);
                    res.end(JSON.stringify(row));
                })
                .catch(err => {
                    res.writeHead(500);
                    res.end(JSON.stringify({ error: err.message }));
                });
        });
    } else if (req.method === 'DELETE' && req.url.startsWith('/api/faculties/')) {
        const id = decodeURIComponent(req.url.split('/')[3]);
        Faculty.findByPk(id)
            .then(row => {
                if (!row) {
                    res.writeHead(404);
                    res.end(JSON.stringify({ error: 'Not found' }));
                    return;
                }
                // destroy() — DELETE; возвращаем удалённый объект
                // [ОСОБЕННОСТЬ: Sequelize destroy] ORM-аналог DELETE
                return row.destroy().then(() => {
                    res.writeHead(200);
                    res.end(JSON.stringify(row));
                });
            })
            .catch(err => {
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            });
    } else if (req.url === '/api/faculties' || req.url.startsWith('/api/faculties/')) {
        res.writeHead(405);
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not found' }));
    }
});

// authenticate() — проверка подключения к БД перед стартом сервера
sequelize.authenticate()
    .then(() => server.listen(5000, () => console.log('http://localhost:5000/api/faculties')))
    .catch(err => console.error('DB error:', err.message));
