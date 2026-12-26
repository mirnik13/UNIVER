/**
 * Задача 32: HTTP-сервер, применение stdin и stdout (стандартный ввод/вывод).
 *
 * process.stdin  — поток ввода (клавиатура / pipe).
 * process.stdout — поток вывода (консоль).
 *
 * Сервер логирует каждый запрос в stdout.
 * Команда "stop" в stdin — graceful shutdown (корректное закрытие сервера).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «http-сервер, stdin и stdout»):
 *   Логирование через process.stdout; управление через process.stdin.
 * Где в коде:
 *   - process.stdout.write — вывод в консоль;
 *   - process.stdin.on('readable') + 'stop' → server.close().
 */

const http = require('http');

const server = http.createServer((req, res) => {
    // Логируем метод и URL каждого запроса в стандартный вывод
    // [ОСОБЕННОСТЬ: stdout] лог каждого запроса в стандартный вывод
    process.stdout.write(`${req.method} ${req.url}\n`);
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('OK');
});

server.listen(5000, () => {
    process.stdout.write('Server http://localhost:5000\n');
});

// Кодировка UTF-8 для корректного чтения кириллицы
process.stdin.setEncoding('utf-8');

/**
 * 'readable' — в stdin есть данные для чтения.
 * process.stdin.read() возвращает строку или null.
 */
process.stdin.on('readable', () => {
    process.stdout.write('> '); // приглашение к вводу
    let chunk;

    while ((chunk = process.stdin.read()) !== null) {
        // [ОСОБЕННОСТЬ: stdin] команда stop из стандартного ввода
        if (chunk.trim() === 'stop') {
            // server.close() — перестаёт принимать новые соединения, затем callback
            server.close(() => process.exit(0));
        }
    }
});
