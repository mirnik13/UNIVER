const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 4000, host: 'localhost' });

wss.on('connection', (ws) => {
    ws.on('message', (data) => {
        const msg = JSON.parse(data);
        console.log('Server received:', msg);

        ws.send(JSON.stringify({
            echo: msg,
            serverTime: new Date().toISOString()
        }));
    });
});

wss.on('error', (err) => console.log(err.message))

console.log('ws://localhost:4000');