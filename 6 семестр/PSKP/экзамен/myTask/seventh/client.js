const http = require('http');
const fs = require('fs');
const path = require('path');

const options = {
    hostname: 'localhost',
    port: 3022,
    path: '/download',
    method: 'GET'
};

const req = http.request(options, (res) => {
    if (res.statusCode !== 200) {
        console.error(`Error: ${res.statusCode}`);
        return;
    }
    const fileStream = fs.createWriteStream(path.join(__dirname, 'downloaded_sample.txt'));
    res.pipe(fileStream);
    fileStream.on('finish', () => console.log('File downloaded successfully'));
});
req.end();