const http = require('http');
const oracledb = require('oracledb');
const { graphql, buildSchema } = require('graphql');

// Конфигурация Oracle
const dbConfig = {
    user: 'KPIZZA',
    password: '555555',
    connectString: 'localhost:1521/KIPIZZA_PDB'
};

// GraphQL схема
const schema = buildSchema(`
    type Celebrity {
        id: ID!
        full_name: String!
        nationality: String
        req_photo_path: String
    }

    type Query {
        celebrities: [Celebrity]
        celebrity(id: ID!): Celebrity
    }

    type Mutation {
        addCelebrity(full_name: String!, nationality: String, req_photo_path: String): Celebrity
        updateCelebrity(id: ID!, full_name: String, nationality: String, req_photo_path: String): Celebrity
        deleteCelebrity(id: ID!): Boolean
    }
`);

// Резолверы (функции доступа к Oracle)
const root = {
    // ---------- Query ----------
    celebrities: async () => {
        let conn;
        try {
            conn = await oracledb.getConnection(dbConfig);
            const result = await conn.execute(`SELECT id, full_name, nationality, req_photo_path FROM Celebrities`);
            return result.rows.map(row => ({
                id: row[0],
                full_name: row[1],
                nationality: row[2],
                req_photo_path: row[3]
            }));
        } finally {
            if (conn) await conn.close();
        }
    },
    // ---------- Mutation ----------
    addCelebrity: async ({ full_name, nationality, req_photo_path }) => {
        let conn;
        try {
            conn = await oracledb.getConnection(dbConfig);
            const result = await conn.execute(
                `INSERT INTO Celebrities (full_name, nationality, req_photo_path)
                VALUES (:full_name, :nationality, :req_photo_path)
                RETURNING id INTO :id`,
                {
                    full_name,
                    nationality: nationality || null,
                    req_photo_path: req_photo_path || null,
                    id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
                },
                { autoCommit: true }
            );
            const newId = result.outBinds.id[0];
            return {
                id: newId,
                full_name,
                nationality,
                req_photo_path
            };
        } finally {
            if (conn) await conn.close();
        }
    }
};

const server = http.createServer(async (req, res) => {
    // Разрешаем только POST и путь /graphql
    if (req.method !== 'POST' || req.url !== '/graphql') {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found. Use POST /graphql' }));
        return;
    }

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
        try {
            const { query, variables } = JSON.parse(body);
            if (!query) {
                throw new Error('Missing "query" field in JSON body');
            }

            // Выполняем GraphQL-запрос
            const result = await graphql({
                schema,
                source: query,
                rootValue: root,
                variableValues: variables
            });

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result));
        } catch (err) {
            // Ошибки парсинга JSON или GraphQL
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ errors: [{ message: err.message }] }));
        }
    });
});

const PORT = 5000;
server.listen(PORT, () => {
    console.log(`GraphQL сервер запущен на http://localhost:${PORT}/graphql`);
});