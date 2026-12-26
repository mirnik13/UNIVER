const http = require('http');

const operations = [
    ['add', 10, 5],
    ['sub', 10, 5],
    ['mul', 10, 5],
    ['div', 10, 5],
    ['div', 10, 0]   // ошибка деления на ноль
];

operations.forEach(([op, a, b]) => {
    const options = {
        hostname: 'localhost',
        port: 5000,
        path: `/calc/${op}/${a}/${b}`,
        method: 'GET'
    };
    const req = http.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => console.log(`${op}(${a},${b}) → ${res.statusCode} → ${body}`));
    });
    req.on('error', err => console.error(err.message));
    req.end();
});