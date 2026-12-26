const WebSocket = require("ws");

let parm2 = process.argv[2];
console.log('parm2 = ', parm2);

let prefix = typeof parm2 === "undefined" ? 'A' : parm2;
const ws = new WebSocket("ws://localhost:5000/broadcast");

let intervalId = null;

ws.on("open", () => {
    let k = 0;
    intervalId = setInterval(() => {
        ws.send(`client: ${prefix}-${++k}`);
    }, 1000);
    
    setTimeout(() => {
        ws.close();
    }, 25000);
});

// Обработчик вынесен наружу – будет вызываться после открытия автоматически
ws.on("message", (data) => {
    console.log(`Received ${data}`);
});

ws.on("close", () => {
    if (intervalId) clearInterval(intervalId);
    console.log("Client disconnected");
});

ws.on("error", (err) => {
    console.error("Client error:", err.message);
});