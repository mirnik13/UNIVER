/**
 * Задача 37 (сервер): WebSocket RPC-сервер.
 *
 * RPC (Remote Procedure Call) — клиент вызывает функции на сервере по имени.
 * Библиотека rpc-websockets реализует JSON-RPC поверх WebSocket.
 *
 * server.register('имя', handler).public() — регистрирует удалённый метод.
 * handler получает params и возвращает результат (или Promise).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «WebSocket, разработка RPC-сервера»):
 *   Удалённые процедуры sum и mul через rpc-websockets.
 * Где в коде:
 *   - server.register('sum', handler).public() — регистрация RPC-метода.
 */

const { Server } = require('rpc-websockets');

const server = new Server({ port: 4000, host: 'localhost' });

/**
 * Метод sum — сумма чисел из массива params.
 * .public() — метод доступен без авторизации.
 */
// [ОСОБЕННОСТЬ: RPC] регистрация удалённого метода sum
server.register('sum', (params) => {
    const numbers = Array.isArray(params) ? params : [params];
    return numbers.reduce((a, b) => a + b, 0);
}).public();

/**
 * Метод mul — произведение чисел.
 * reduce с начальным значением 1 (для умножения).
 */
server.register('mul', (params) => {
    const numbers = Array.isArray(params) ? params : [params];
    return numbers.reduce((a, b) => a * b, 1);
}).public();

server.on('listening', () => console.log('ws://localhost:4000'));

server.on('error', (err) => console.log(err.message));
