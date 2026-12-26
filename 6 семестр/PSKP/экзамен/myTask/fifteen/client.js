const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:4000');

ws.on('open', () => {
    ws.send(JSON.stringify({ client: 'exam', value: 42 }));
});

ws.on('message', (data) => {
    console.log('Client received:', JSON.parse(data));
    ws.close();
});

ws.on("close", () => {
    console.log("Client disconnected");
});

ws.on('error', (err) => console.error(err.message));