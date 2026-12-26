/**
 * Задача 37 (клиент): WebSocket RPC-клиент.
 *
 * client.call('имя_метода', [аргументы]) — удалённый вызов процедуры.
 * Возвращает Promise с результатом.
 *
 * Запуск: node client.js (сервер должен быть запущен).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «WebSocket RPC», клиент):
 *   Удалённый вызов процедур через client.call().
 * Где в коде:
 *   - client.call('sum', [1,2,3]) — RPC-вызов на сервере.
 */

const { Client } = require('rpc-websockets');

const client = new Client('ws://localhost:4000');

client.on('open', () => {
    // Цепочка вызовов: sum → mul → закрытие соединения
    // [ОСОБЕННОСТЬ: RPC] удалённый вызов метода sum
    client.call('sum', [1, 2, 3])
        .then(res => console.log('sum(1,2,3) =', res))
        .then(() => client.call('mul', [2, 3, 4]))
        .then(res => console.log('mul(2,3,4) =', res))
        .finally(() => client.close());
});
