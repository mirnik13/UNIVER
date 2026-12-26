const express = require('express');

const app = express();

app.use(express.json());

app.post('/calc', (req, res) => {
    const { op, a, b } = req.body;

    if (!op || a === undefined || b === undefined) {
        res.status(400).json({ error: '400 Bad Request' });
    } else {
        const x = Number(a);
        const y = Number(b);

        if (isNaN(x) || isNaN(y)) {
            res.status(400).json({ error: '400 Bad Request' });
        } else {
            if (op === 'add') {
                const result = x + y;
                res.json({ op, a: x, b: y, result });
            } else if (op === 'sub') {
                const result = x - y;
                res.json({ op, a: x, b: y, result });
            } else if (op === 'mul') {
                const result = x * y;
                res.json({ op, a: x, b: y, result });
            } else if (op === 'div') {
                if (y === 0) {
                    res.status(400).json({ error: 'Division by zero' });
                } else {
                    const result = x / y;
                    res.json({ op, a: x, b: y, result });
                }
            } else {
                res.status(404).json({ error: 'Unknown operation' });
            }
        }
    }
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        res.status(400).json({ error: 'Invalid JSON' });
    } else {
        next(err);
    }
});

app.use((req, res) => {
    if (req.path === '/calc') {
        res.status(405).json({ error: 'Method Not Allowed' });
    } else {
        res.status(404).json({ error: 'Not Found' });
    }
});

app.listen(5000, () => console.log('http://localhost:5000/calc'));