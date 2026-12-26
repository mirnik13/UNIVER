
const express = require('express');
const app = express();


const nick = process.argv[2] || 'Default';
const port = Number.parseInt(process.argv[3] ?? '', 10) || 3000;
const baseDelayMs = Math.max(0, Number.parseInt(process.argv[4] ?? '', 10) || 0);

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function getDelayMs(method, baseMs) {
    switch ((method || '').toUpperCase()) {
        case 'GET':
            return Math.floor(baseMs / 3);
        case 'POST':
            return Math.floor((2 * baseMs) / 3);
        case 'PUT':
            return Math.floor(baseMs);
        case 'DELETE':
            return Math.floor(baseMs / 4);
        default:
            return 0;
    }
}


app.all('/A', async (req, res) => {
    const delayMs = getDelayMs(req.method, baseDelayMs);
    console.log(`[${nick}] Получен запрос: ${req.method}. Задержка: ${delayMs} ms`);

    if (delayMs > 0) {
        await sleep(delayMs);
    }
    
    res.json({
        Nick: nick,
        Method: req.method
    });
});

app.listen(port, () => {
    console.log(`Сервер ${nick} запущен на порту ${port}`);
});

//node server.js X 5001 1000
//node server.js Y 5002 2000
//node server.js Z 5003 3000
//curl http://localhost:5000/lb 4 раза быстро
//curl -c cookies.txt http://localhost:5000/lb
//curl -b cookies.txt http://localhost:5000/lb
//curl -b cookies.txt http://localhost:5000/lb
//.\test_lb.ps1

