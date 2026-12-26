const express = require('express');
const bodyParser = require('body-parser');
const rpcServer = require('./rpc');

const app = express();
app.use(bodyParser.json());

app.post('/json-rpc', (req, res) => {
    const jsonRPCRequest = req.body;
    
    rpcServer.receive(jsonRPCRequest)//асинхронная, объект ответа
        .then(jsonRPCResponse => {
            if (jsonRPCResponse) {
                res.json(jsonRPCResponse);//ответ
            } else {
                res.sendStatus(204);
            }
        })
        .catch(error => {
            res.status(500).json({
                jsonrpc: "2.0",
                error: {
                    code: -32603,
                    message: "Internal error",
                    data: error.message
                },
                id: jsonRPCRequest.id || null
            });
        });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`JSON-RPC сервер запущен на порту ${PORT}`);
    console.log('Доступные методы: sum, mul, div, proc');
});
//http://localhost:3000/json-rpc
/*
sum
    {"jsonrpc": "2.0", "method": "sum","params": [5, 10, 15],"id": 1}
mul
{ "jsonrpc": "2.0", "method": "mul", "params": [2, 4, 6], "id": 2 }
 div
 { "jsonrpc": "2.0", "method": "div", "params": [10, 2], "id": 3 }
  proc
  { "jsonrpc": "2.0", "method": "proc", "params": [5, 50], "id": 4 }
   error
   { "jsonrpc": "2.0", "method": "div", "params": [10, 0], "id": 5 }
}*/