const http = require('http');

const postData = JSON.stringify({
    name: 'Alice',
    age: 30,
    city: 'Moscow'
});

const options = {
    hostname: 'localhost',
    port: 3021,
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
    res.on('end', () => {
        console.log(`Status: ${res.statusCode}`);
        console.log('Response JSON:', JSON.parse(data));
    });
});
req.on('error', err => console.error(err.message));
req.write(postData);
req.end();