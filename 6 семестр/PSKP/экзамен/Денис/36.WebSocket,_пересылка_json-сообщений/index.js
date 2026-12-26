/**
 * Задача 36 (сервер): WebSocket, пересылка JSON-сообщений.
 *
 * Клиент шлёт JSON → сервер парсит → отвечает JSON с эхом и serverTime.
 * WebSocket передаёт строки/Buffer — JSON нужно сериализовать вручную.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «WebSocket, пересылка json-сообщений», сервер):
 *   Обмен JSON: parse входящего, stringify ответа.
 * Где в коде:
 *   - JSON.parse(data) — разбор JSON от клиента;
 *   - ws.send(JSON.stringify({echo, serverTime})) — JSON-ответ.
 */

const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 4000, host: 'localhost' });

wss.on('connection', (ws) => {
    ws.on('message', (data) => {
        // data — Buffer или string; JSON.parse ожидает строку
        // [ОСОБЕННОСТЬ: JSON over WebSocket] разбор входящего JSON
        const msg = JSON.parse(data);
        console.log('Server received:', msg);

        // Ответ — JSON-объект с эхом и меткой времени сервера
        // [ОСОБЕННОСТЬ: JSON over WebSocket] ответ сервера в JSON
        ws.send(JSON.stringify({
            echo: msg,
            serverTime: new Date().toISOString()
        }));
    });
});

wss.on('error', (err) => console.log(err.message))

console.log('ws://localhost:4000');
