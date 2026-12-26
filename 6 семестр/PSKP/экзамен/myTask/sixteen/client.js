const Client = require('rpc-websockets').Client;

const client = new Client('ws://localhost:4000');

client.on('open', () => {
    client.call('sum', [1, 2, 3])
        .then(res => console.log('sum(1,2,3) =', res))
        .then(() => client.call('mul', [2, 3, 4]))
        .then(res => console.log('mul(2,3,4) =', res))
        .finally(() => client.close());
});