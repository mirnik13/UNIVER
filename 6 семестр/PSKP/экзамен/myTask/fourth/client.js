const http = require('http');

const operations = [
    { op: 'add', a: 10, b: 5 },
    { op: 'sub', a: 10, b: 5 },
    { op: 'mul', a: 10, b: 5 },
    { op: 'div', a: 10, b: 5 },
    { op: 'div', a: 10, b: 0 }
];

operations.forEach(({ op, a, b }) => {
    const path = `/calc?op=${op}&a=${a}&b=${b}`;
    const options = {
        hostname: 'localhost',
        port: 5000,
        path: path,
        method: 'GET'
    };
    const req = http.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
            console.log(`${op}(${a},${b}) ${body}`);
        });
    });
    req.on('error', err => console.error(err.message));
    req.end();
});