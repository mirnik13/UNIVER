/**
 * Задача 43: HTTP-сервер, GraphQL-запросы (query и mutation).
 *
 * GraphQL — язык запросов к API; один endpoint /graphql для всех операций.
 * schema.gql — описание типов, query (чтение) и mutation (изменение).
 * resolver — функции, выполняющие реальные запросы к БД.
 *
 * POST /graphql с телом: { "query": "...", "variables": {...} }
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «GraphQL query и mutation»):
 *   Один endpoint /graphql; query — чтение, mutation — запись.
 * Где в коде:
 *   - graphql(schema, body.query) — выполнение GraphQL;
 *   - resolver.getFaculties / setFaculty / deleteFaculty.
 */

const http = require('http');
const fs = require('fs');
const { graphql, buildSchema } = require('graphql');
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

/** buildSchema — компилирует SDL-схему из файла schema.gql */
const schema = buildSchema(fs.readFileSync('./schema.gql', 'utf-8'));

/**
 * resolver (rootValue) — объект с функциями для каждого поля query/mutation.
 * Имена ключей совпадают с именами в schema.gql.
 */
const resolver = {
    /** Query: getFaculties — SELECT всех факультетов */
    // [ОСОБЕННОСТЬ: GraphQL query] чтение через getFaculties
    getFaculties: () =>
        pool.request().query('SELECT * FROM FACULTY').then(r => r.recordset),

    /**
     * Mutation: setFaculty — upsert (INSERT или UPDATE если существует).
     * IF EXISTS ... UPDATE ... ELSE INSERT
     */
    // [ОСОБЕННОСТЬ: GraphQL mutation] запись через setFaculty
    setFaculty: ({ faculty }) =>
        pool.request()
            .input('f', sql.VarChar(50), faculty.FACULTY)
            .input('fn', sql.NVarChar(50), faculty.FACULTY_NAME)
            .query(
                'IF EXISTS (SELECT 1 FROM FACULTY WHERE RTRIM(FACULTY)=@f) ' +
                'UPDATE FACULTY SET FACULTY_NAME=@fn WHERE RTRIM(FACULTY)=@f; ' +
                'ELSE INSERT INTO FACULTY (FACULTY, FACULTY_NAME) VALUES(@f, @fn); ' +
                'SELECT * FROM FACULTY WHERE RTRIM(FACULTY)=@f'
            )
            .then(r => r.recordset[0]),

    /** Mutation: deleteFaculty — DELETE с OUTPUT DELETED (вернуть удалённую строку) */
    deleteFaculty: ({ faculty }) =>
        pool.request()
            .input('f', sql.VarChar(50), faculty)
            .query('DELETE FROM FACULTY OUTPUT DELETED.* WHERE RTRIM(FACULTY)=@f')
            .then(r => r.recordset[0] || null)
};

function getBody(req, cb) {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => cb(body));
}

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.url === '/graphql') {
        if (req.method !== 'POST') {
            res.writeHead(405);
            res.end(JSON.stringify({ error: 'Method Not Allowed' }));
            return;
        }
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not found' }));
        return;
    }

    getBody(req, body => {
        let obj;
        try {
            obj = JSON.parse(body);
        } catch {
            res.writeHead(400);
            res.end(JSON.stringify({ error: 'Invalid JSON' }));
            return;
        }

        /**
         * graphql() — выполняет запрос по схеме.
         * source — строка GraphQL (query или mutation)
         * rootValue — resolver-функции
         * variableValues — переменные $var из запроса
         */
        const source = obj.query || obj.mutation;
        // [ОСОБЕННОСТЬ: GraphQL] выполнение query/mutation на /graphql
        graphql({ schema, source, rootValue: resolver, variableValues: obj.variables || {} })
            .then(result => {
                if (result.errors) {
                    res.writeHead(400);
                    res.end(JSON.stringify({ error: result.errors[0].message }));
                } else {
                    res.writeHead(200);
                    res.end(JSON.stringify(result.data));
                }
            })
            .catch(err => {
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            });
    });
});

const pool = new sql.ConnectionPool(config, err => {
    if (err) {
        console.error('DB error:', err.message);
        return;
    }
    server.listen(5000, () => console.log('http://localhost:5000/graphql'));
});
