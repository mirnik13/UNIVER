const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const indexHtmlPath = path.join(__dirname, 'index.html');
let cachedHtml = null;

try {
    cachedHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    console.log('index.html loaded');
} catch (err) {
    console.error('Error reading index.html:', err.message);
    cachedHtml = '<h1>index.html not found</h1>';
}

const httpHandler = (req, res) => {
    if (req.url === '/' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(cachedHtml);
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
};

const server = http.createServer(httpHandler);
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
    console.log('Browser connected');
    
    let counter = 1;
    const interval = setInterval(() => {
        if (counter <= 5) {
            const msg = `Auto message ${counter}`;
            ws.send(msg);
            console.log(`Sent: ${msg}`);
            counter++;
        } else {
            clearInterval(interval);
            console.log('Finished sending 5 auto messages');
        }
    }, 1000);
    
    // Обработка сообщений от клиента (эхо, если клиент что-то пришлёт)
    ws.on('message', (msg) => {
        const messageStr = msg.toString();
        console.log(`Received from client: ${messageStr}`);
        ws.send(`Echo: ${messageStr}`);
    });
    
    ws.on('close', () => {
        clearInterval(interval); // важно очистить таймер, иначе будет утечка
        console.log('Browser disconnected');
    });
    
    ws.on('error', (err) => console.error('WS error:', err.message));
});

server.listen(3033, () => {
    console.log('Server running at http://localhost:3033');
});