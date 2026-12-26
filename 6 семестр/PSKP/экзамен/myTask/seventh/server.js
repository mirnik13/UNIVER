const http = require('http');
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'sample.txt');

const handler = (req, res) => {
    if (req.url === '/download' && fs.existsSync(FILE)) {
        res.writeHead(200, {
            'Content-Type': 'application/octet-stream',
            'Content-Disposition': 'attachment; filename="sample.txt"'
        });
        fs.createReadStream(FILE).pipe(res);
    } else {
        res.writeHead(404);
        res.end('File not found');
    }
};

const server = http.createServer();
server.listen(3022, () => console.log('Server: http://localhost:3022/download'))
      .on('request', handler);