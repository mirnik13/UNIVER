/**
 * Задача 34 (клиент): WebSocket ping-pong.
 *
 * Клиент подключается к серверу, каждые 5 сек:
 *   - отправляет ping (ws.ping())
 *   - отправляет текстовое сообщение
 *
 * Запуск: node client.js (предварительно — node index.js сервера)
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «WebSocket ping-pong», клиент):
 *   Клиент инициирует ping и получает pong.
 * Где в коде:
 *   - ws.ping() — ping от клиента;
 *   - ws.on('pong') — обработка pong.
 */

const WebSocket = require('ws');

// new WebSocket(url) — инициирует handshake и подключение
const ws = new WebSocket('ws://localhost:4000');

// 'open' — handshake завершён, можно отправлять данные
ws.on('open', () => {
    console.log('Client connected');

    setInterval(() => {
        console.log('Client: ping');
        // [ОСОБЕННОСТЬ: ping-pong] клиент шлёт ping
        ws.ping();
        ws.send('Hello from client'); // обычное текстовое сообщение
    }, 5000);
});

ws.on('message', (data) => console.log('Client message:', data.toString()));

ws.on('pong', () => console.log('Client: pong received'));

ws.on('error', (err) => console.error(err.message));
