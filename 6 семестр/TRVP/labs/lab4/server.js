const express = require('express');
const app = express();


const nick = process.argv[2] || 'Default';
const port = process.argv[3] || 3000;


app.all('/A', (req, res) => {
    console.log(`[${nick}] Получен запрос: ${req.method}`);
    
    res.json({
        Nick: nick,
        Method: req.method
    });
});

app.listen(port, () => {
    console.log(`Сервер ${nick} запущен на порту ${port}`);
});

//node server.js X 5001
//node server.js Y 5002
//node server.js Z 5003
//dotnet run --urls="http://localhost:5000"
//curl -X GET http://localhost:5000/api
//curl -X POST http://localhost:5000/api
//curl -X PUT http://localhost:5000/api
//curl -X DELETE http://localhost:5000/api
//Проверка работы серверов:
//curl -X GET http://localhost:5001/A
//curl -X POST http://localhost:5002/A
//curl -X PUT http://localhost:5003/A
//curl -X DELETE http://localhost:5003/A
//Проверка работы gateway:
//curl -i -X GET http://localhost:5000/api
//curl -i -X POST http://localhost:5000/api
//curl -i -X PUT http://localhost:5000/api
//curl -i -X DELETE http://localhost:5000/api
