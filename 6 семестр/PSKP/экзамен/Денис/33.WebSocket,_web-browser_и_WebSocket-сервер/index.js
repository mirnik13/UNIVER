/**
 * Задача 33: WebSocket — web-browser и WebSocket-сервер.
 *
 * Архитектура:
 *   HTTP-сервер (порт 5000) — отдаёт index.html с JS-клиентом WebSocket.
 *   WebSocket-сервер (порт 4000, path /ws) — двусторонняя связь в реальном времени.
 *
 * WebSocket — протокол поверх TCP, полный duplex (сервер и клиент шлют сообщения в любой момент).
 * Библиотека `ws` — реализация WebSocket для Node.js.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «WebSocket, web-browser и WebSocket-сервер»):
 *   HTTP отдаёт HTML; браузер подключается к WebSocket.
 * Где в коде:
 *   - HTTP :5000 — index.html для браузера;
 *   - WebSocket.Server :4000/ws — двусторонняя связь.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

// HTTP-сервер для раздачи HTML-страницы браузеру
const server = http.createServer((req, res) => {
    if (req.url === '/') {
        if (req.method !== 'GET') {
            res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('405 Method Not Allowed');
        }
        fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('Error');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(data);
        });
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
    }
});

server.listen(5000, () => console.log('http://localhost:5000'));

/**
 * WebSocket.Server — отдельный сервер на порту 4000.
 * path: '/ws' — клиент подключается к ws://localhost:4000/ws
 */
// [ОСОБЕННОСТЬ: WebSocket-сервер для браузера] ws://localhost:4000/ws
const wss = new WebSocket.Server({ port: 4000, host: 'localhost', path: '/ws' });

// 'connection' — новый клиент установил WebSocket-соединение
wss.on('connection', (ws) => {
    // 'message' — клиент отправил текстовое или бинарное сообщение
    ws.on('message', (message) => {
        console.log('Server:', message.toString());

        // Эхо: 5 раз с интервалом 1 сек отправляем сообщение обратно клиенту
        let count = 0;
        const interval = setInterval(() => {
            // ws.readyState === WebSocket.OPEN (1) — соединение активно
            if (count >= 5 || ws.readyState !== WebSocket.OPEN) {
                clearInterval(interval);
                return;
            }
            ws.send(`Echo: ${message}`);
            count++;
        }, 1000);
    });
});

console.log('ws://localhost:4000/ws');
