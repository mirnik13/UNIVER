const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', (ws) => {
  console.log('Клиент подключился');

  ws.send('Добро пожаловать!');

  // Флаг активности клиента
  let isAlive = true;

  ws.on('pong', () => {
    // Клиент ответил на наш ping
    isAlive = true;
    console.log('Получен pong от клиента');
  });

  // Каждые 15 секунд проверяем, жив ли клиент
  const interval = setInterval(() => {
    if (isAlive === false) {
      console.log('Клиент не ответил на ping, закрываем соединение');
      return ws.terminate();
    }
    isAlive = false;
    console.log('Отправляем ping клиенту');
    ws.ping(); // можно передать данные: ws.ping('проверка')
  }, 15000);

  // Обработка обычных текстовых сообщений
  ws.on('message', (data) => {
    console.log('Получено текстовое сообщение:', data.toString());
    ws.send(`Эхо: ${data}`);
  });

  ws.on('close', () => {
    clearInterval(interval);
    console.log('Клиент отключился');
  });
});

console.log('Сервер запущен на ws://localhost:8080');


///

const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:8080');

ws.on('open', () => {
  console.log('Подключение к серверу установлено');
  ws.send('Привет, сервер!');
});

// Обрабатываем ping от сервера и отвечаем вручную
ws.on('ping', (data) => {
  console.log(`Получен ping от сервера, данные: ${data ? data.toString() : 'empty'}`);
  ws.pong(data); // явно отправляем pong
  console.log('Отправлен pong серверу');
});

ws.on('message', (data) => {
  console.log('Текстовое сообщение от сервера:', data.toString());
});

ws.on('close', () => {
  console.log('Соединение закрыто');
});

ws.on('error', (err) => {
  console.error('Ошибка:', err.message);
});


//

//34.	Node.JS: WebSocket: разработка простейшего приложения: WebSocket-client и WebSocket-сервер. Процедура ping/pong.       

let WebSocket = require('ws');

let wss = new WebSocket.Server({port: 5000, host: 'localhost'});
let n = 0;
wss.on('connection', ws => {
    ws.on('pong', data => {
        console.log(`pong-server: ${data.toString()}`);
    })
    ws.on('message', data => {
        console.log('message: ', data.toString());
        ws.send(data);
    })
    ws.on('ping', data => {
    console.log(`ping received from client: ${data.toString()}`);
    ws.pong(data); 
})
    setInterval(() => {
        wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(`11-03-server: ${++n}`);
            }
        });
    }, 15000);

    setInterval(() => {
        console.log(`available: ${wss.clients.size}`);
        wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.ping(`pinged client`);
            }
        });
    }, 5000);
})

const WebSocket = require('ws');


setTimeout(() => {
    const ws = new WebSocket('ws://localhost:5000');

    ws.on('message', msg => {
        console.log('message: ', msg.toString());
    })

    ws.on('pong', data => {
        console.log(`pong-client: ${data.toString()}`);
    });

    setInterval(() => {
        ws.ping('ping from client');
    }, 5000);
}, 500);