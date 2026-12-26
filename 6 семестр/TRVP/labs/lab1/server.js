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
        return res.status(404).send("JSON-запрос не найден на сервере");
    }
    const result = calculate(savedRequest.op, savedRequest.x, savedRequest.y);
    res.status(200).json({ ...savedRequest, result });
});


app.post(route, (req, res) => {
    if (savedRequest) {
        return res.status(409).send("JSON-запрос уже существует");
    }
    savedRequest = req.body;
    const result = calculate(savedRequest.op, savedRequest.x, savedRequest.y);
    res.status(200).json({ ...savedRequest, result });
});


app.put(route, (req, res) => {
    if (!savedRequest) {
        return res.status(404).send("JSON-запрос не найден");
    }
    savedRequest = req.body;
    const result = calculate(savedRequest.op, savedRequest.x, savedRequest.y);
    res.status(200).json({ ...savedRequest, result });
});


app.delete(route, (req, res) => {
    if (!savedRequest) {
        return res.status(404).send("JSON-запрос не найден");
    }
    savedRequest = null;
    res.status(200).send("Запрос удален");
});

app.listen(PORT, () => {
    console.log(`Приложение запущено на http://localhost:${PORT}`);
});

//http://localhost:40000/NGINX-test
//POST
//JSON
//{"op": "sub", "x": 3, "y": 5}

//Повторный пост 409 конфликт

//PUT 
//{"op": "mul", "x": 6, "y": 5}

//DELETE

//GET

//http://localhost:20000/api/Save-JSON

//пост
//{"op": "add", "x": 10, "y": 20}