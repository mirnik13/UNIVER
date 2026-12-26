/**
 * Задача 34 (сервер): WebSocket ping-pong — проверка «живости» соединения.
 *
 * Ping/pong — служебные WebSocket-кадры (не видны как обычные message).
 * Сервер каждые 5 сек шлёт ping; если pong не пришёл — соединение разрывается.
 *
 * Это защита от «зависших» соединений (клиент отключился без close).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «WebSocket ping-pong», сервер):
 *   Heartbeat: ping/pong для проверки живости соединения.
 * Где в коде:
 *   - ws.ping() — отправка ping;
 *   - ws.on('pong') — ответ клиента; ws.terminate() при отсутствии pong.
 */

const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 4000, host: 'localhost' });

/**
 * Heartbeat — периодическая проверка всех подключённых клиентов.
 * wss.clients — Set всех активных WebSocket-соединений.
 */
const heartbeat = setInterval(() => {
    wss.clients.forEach((ws) => {
        // isAlive=false после ping; если к следующему циклу не стало true — клиент мёртв
        if (ws.isAlive === false) return ws.terminate(); // жёсткое закрытие
        ws.isAlive = false;
        // [ОСОБЕННОСТЬ: ping-pong] сервер шлёт ping
        ws.ping();
    });
}, 5000);

wss.on('connection', (ws) => {
    ws.isAlive = true; // флаг «клиент ответил на последний ping»

    // 'pong' — автоматический ответ клиента на ping
    // [ОСОБЕННОСТЬ: ping-pong] получен pong от клиента
    ws.on('pong', () => {
        ws.isAlive = true;
        console.log('Server: pong received');
    });

    ws.on('message', (data) => {
        console.log('Server:', data.toString());
    });
});

// При закрытии сервера — останавливаем интервал
wss.on('close', () => {
    clearInterval(heartbeat);
});

console.log('ws://localhost:4000');
