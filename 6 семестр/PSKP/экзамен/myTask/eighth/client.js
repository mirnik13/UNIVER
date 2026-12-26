const http = require('http');
const fs = require('fs');
const path = require('path');

const fileToUpload = path.join(__dirname, 'myfile.txt'); // файл для отправки
const fileStream = fs.createReadStream(fileToUpload);
const fileName = path.basename(fileToUpload);

const options = {
    hostname: 'localhost',
    port: 3023,
    path: '/upload',
    method: 'POST',
    headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Length': fs.statSync(fileToUpload).size,
        'X-Filename': fileName
    }
};

const req = http.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log(res.statusCode, JSON.parse(data)));
});
req.on('error', err => console.error(err.message));

fileStream.pipe(req);
fileStream.on('end', () => req.end());