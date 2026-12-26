const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:8080');

ws.on('open', () => {
  console.log('Подключение к серверу установлено');

  ws.send('Привет, сервер!');

  setInterval(() => {
    const pingData = Date.now().toString(); // полезная нагрузка ping
    console.log(`Отправляем ping с данными: ${pingData}`);
    ws.ping(pingData);
  }, 10000);
});

ws.on('message', (data) => {
  console.log('Текстовое сообщение от сервера:', data.toString());
});

ws.on('pong', (data) => {
  console.log(`Получен pong от сервера, данные: ${data ? data.toString() : 'empty'}`);
});

ws.on('ping', (data) => {
    console.log(`Получен ping от сервера, данные: ${data ? data.toString() : 'empty'}`);
    ws.pong(data); // автоматически отправляется, но можно и явно
});

ws.on('close', () => {
  console.log('Соединение закрыто');
});

ws.on('error', (err) => {
  console.error('Ошибка:', err.message);
});