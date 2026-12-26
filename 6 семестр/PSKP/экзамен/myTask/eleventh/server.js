const http = require('http');

const handler = (req, res) => {
    // Логируем метод и URL в stdout
    process.stdout.write(`${req.method} ${req.url}\n`);
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('OK');
};

const server = http.createServer();
server.listen(5000, () => {
    process.stdout.write('Server running at http://localhost:5000\n');
})
.on('error', (e) => console.error('Server error:', e.code))
.on('request', handler);

// Настройка стандартного ввода
process.stdin.setEncoding('utf-8');
process.stdout.write('Type "stop" to shutdown server\n> ');

process.stdin.on('readable', () => {
    let chunk;
    while ((chunk = process.stdin.read()) !== null) {
        const input = chunk.trim();
        if (input === 'stop') {
            process.stdout.write('Shutting down server...\n');
            server.close(() => {
                process.stdout.write('Server closed. Goodbye!\n');
                process.exit(0);
            });
        } else if (input === 'help') {
            process.stdout.write('Commands: stop - shutdown server\n> ');
        } else {
            process.stdout.write(`Unknown command: ${input}\n> `);
        }
    }
});