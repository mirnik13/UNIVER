const http = require('http');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const handler = (req, res) => {
    if (req.method === 'POST' && req.url === '/upload') {
        const fileName = `uploaded_${Date.now()}.txt`;
        const filePath = path.join(uploadDir, fileName);
        const dest = fs.createWriteStream(filePath);

        req.pipe(dest);
        dest.on('finish', () => {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'uploaded', file: fileName }));
        });
        dest.on('error', (err) => {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        });
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
};

const server = http.createServer();
server.listen(3023, () => console.log('Server: http://localhost:3023/upload (POST)'))
      .on('error', (e) => console.log('Error:', e.code))
      .on('request', handler);