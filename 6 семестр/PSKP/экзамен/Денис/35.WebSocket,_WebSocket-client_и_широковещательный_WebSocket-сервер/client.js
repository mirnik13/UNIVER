/**
 * Задача 35 (клиент): Широковещательный WebSocket-сервер.
 *
 * Можно запустить несколько экземпляров с разными именами:
 *   node client.js Alice
 *   node client.js Bob
 *
 * Каждый клиент получает сообщения от всех остальных.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «широковещательный WebSocket», клиент):
 *   Клиент отправляет и получает broadcast-сообщения.
 * Где в коде:
 *   - ws.send(...) — отправка в общий чат;
 *   - ws.on('message') — приём от всех.
 */

const WebSocket = require('ws');

// process.argv[2] — первый аргумент командной строки (имя клиента)
const name = process.argv[2] || 'client';
const ws = new WebSocket('ws://localhost:4000');

ws.on('open', () => {
    console.log(`${name} connected`);
    // [ОСОБЕННОСТЬ: broadcast] сообщение уходит всем клиентам
    ws.send(`${name}: hello`);
});

ws.on('message', (data) => {
    console.log(`${name} received:`, data.toString());
});

// Периодическая отправка сообщений с меткой времени
setInterval(() => {
    ws.send(`${name}: ${Date.now()}`);
}, 10000);

ws.on('error', (err) => console.error(err.message));
