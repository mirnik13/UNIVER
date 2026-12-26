const Server = require('rpc-websockets').Server;

const server = new Server({ port: 4000, host: 'localhost' });

server.register('sum', (params) => {
    const numbers = Array.isArray(params) ? params : [params];
    return numbers.reduce((a, b) => a + b, 0);
}).public();

server.register('mul', (params) => {
    const numbers = Array.isArray(params) ? params : [params];
    return numbers.reduce((a, b) => a * b, 1);
}).public();

server.on('listening', () => console.log('ws://localhost:4000'));

server.on('error', (err) => console.log(err.message));