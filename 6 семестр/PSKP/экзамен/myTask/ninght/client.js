const http = require('http');

const postData = 'name=Alice&age=30&city=Moscow';

const options = {
    hostname: 'localhost',
    port: 3024,
    path: '/',
    method: 'POST',
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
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