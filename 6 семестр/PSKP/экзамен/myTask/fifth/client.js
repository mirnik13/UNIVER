// client.js
const http = require('http');

const postData = JSON.stringify({
    name: 'Alice',
    age: 30
});

const options = {
    hostname: 'localhost',
    port: 3020,
    path: '/',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

const req = http.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log(res.statusCode, JSON.parse(data)));
});
req.write(postData);
req.end();