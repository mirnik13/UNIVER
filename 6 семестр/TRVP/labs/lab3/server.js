const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const PORT = 40000;

app.use(bodyParser.json());

let savedRequest = null;

function calculate(op, x, y) {
    x = parseFloat(x);
    y = parseFloat(y);
    switch (op) {
        case 'add': return x + y;
        case 'sub': return x - y;
        case 'mul': return x * y;
        case 'div': return y !== 0 ? x / y : "Error (div by zero)";
        default: return 0;
    }
}

const route = '/NGINX-test';

app.get(route, (req, res) => {
    if (!savedRequest) {

        return res.status(200).json({ message: "Данные еще не созданы", result: null });
    }
    const result = calculate(savedRequest.op, savedRequest.x, savedRequest.y);
    res.status(200).json({ ...savedRequest, result });
});

app.post(route, (req, res) => {

    savedRequest = req.body;
    const result = calculate(savedRequest.op, savedRequest.x, savedRequest.y);
    res.status(200).json({ ...savedRequest, result, status: "Created/Updated POST" });
});

app.put(route, (req, res) => {
    if (!savedRequest) {
        return res.status(404).json({ error: "JSON-запрос не найден" });
    }
    savedRequest = req.body;
    const result = calculate(savedRequest.op, savedRequest.x, savedRequest.y);
    res.status(200).json({ ...savedRequest, result, status: "Updated via PUT" });
});

app.delete(route, (req, res) => {
    savedRequest = null;

    res.status(200).json({ message: "Запрос удален", result: null });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    console.log(`Маршрут: ${route}`);
});