/**
 * Задача 36 (клиент): WebSocket, пересылка JSON-сообщений.
 *
 * Отправляет JSON при подключении, выводит JSON-ответ сервера.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «WebSocket, пересылка json-сообщений», клиент):
 *   Клиент шлёт и принимает JSON.
 * Где в коде:
 *   - ws.send(JSON.stringify(...));
 *   - JSON.parse(data) в обработчике message.
 */

const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:4000');

ws.on('open', () => {
    // Отправляем JSON-строку
    // [ОСОБЕННОСТЬ: JSON over WebSocket] отправка JSON клиентом
    ws.send(JSON.stringify({ client: 'exam', value: 42 }));
});

ws.on('message', (data) => {
    console.log('Client received:', JSON.parse(data));
});

ws.on('error', (err) => console.error(err.message));
