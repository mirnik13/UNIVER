/**
 * Задача 35 (сервер): Широковещательный (broadcast) WebSocket-сервер.
 *
 * Когда один клиент отправляет сообщение — сервер пересылает его ВСЕМ
 * подключённым клиентам (включая отправителя).
 *
 * Применение: чаты, уведомления, live-обновления.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «широковещательный WebSocket-сервер»):
 *   Broadcast — сообщение одного клиента всем подключённым.
 * Где в коде:
 *   - wss.clients.forEach + client.send(text) — рассылка всем.
 */

const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 4000, host: 'localhost' });

wss.on('connection', (ws) => {
    ws.on('message', (data) => {
        const text = data.toString();
        console.log('Server received:', text);

        // Broadcast: перебираем всех клиентов и шлём каждому
        // [ОСОБЕННОСТЬ: broadcast] пересылка сообщения всем клиентам
        wss.clients.forEach((client) => {
            // readyState OPEN — соединение готово принимать сообщения
            if (client.readyState === WebSocket.OPEN) {
                client.send(text);
            }
        });
    });
});

console.log('ws://localhost:4000');
