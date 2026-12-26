const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', (ws) => {
    console.log('Клиент подключился');

  ws.send('Добро пожаловать!');

  // Обработка обычных текстовых сообщений
  ws.on('message', (data) => {
    console.log('Получено текстовое сообщение:', data.toString());
    ws.send(`Эхо: ${data}`);
  });

  ws.on('ping', (data) => {
    console.log(`Получен ping от клиента, data: ${data}`);
    ws.pong(data);
    console.log('Отправлен pong клиенту');
  });

   ws.on('pong', (data) => {
        console.log(`Получен PONG: ${data ? data.toString() : '(пусто)'}`);
    });

  ws.on('close', () => {
    console.log('Клиент отключился');
  });
});

setInterval(() => {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.ping('ping от сервера');
        }
    });
}, 5000);

console.log('Сервер запущен на ws://localhost:8080');