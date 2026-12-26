const express = require('express');

const app = express();

app.get('/calc', (req, res) => {
    const { op, a, b } = req.query;

    if (!op || a === undefined || b === undefined) {
        res.status(400).send('400 Bad Request');
    } else {
        const x = Number(a);
        const y = Number(b);

        if (isNaN(x) || isNaN(y)) {
            res.status(400).send('400 Bad Request');
        } else {
            if (op === 'add') {
                const result = x + y;
                res.send(`Result: ${result}`);
            } else if (op === 'sub') {
                const result = x - y;
                res.send(`Result: ${result}`);
            } else if (op === 'mul') {
                const result = x * y;
                res.send(`Result: ${result}`);
            } else if (op === 'div') {
                if (y === 0) {
                    res.status(400).send('Division by zero');
                } else {
                    const result = x / y;
                    res.send(`Result: ${result}`);
                }
            } else {
                res.status(404).send('Unknown operation');
            }
        }
    }
});

app.use((req, res) => {
    if (req.path === '/calc') {
        res.status(405).send('405 Method Not Allowed');
    } else {
        res.status(404).send('404 Not Found');
    }
});

app.listen(5000, () => console.log('http://localhost:5000/calc?op=add&a=10&b=5'));