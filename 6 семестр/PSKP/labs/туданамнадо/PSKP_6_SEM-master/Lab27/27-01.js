const TelegramBot = require('node-telegram-bot-api');

const token = '8033738322:AAF6V3QaOUcgBsiCuvEyWjzLJaSHMdBIxXo';


const bot = new TelegramBot(token, { polling: true, interval: 30 });

bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const userText = msg.text;

  if (userText) {
    bot.sendMessage(chatId, `echo: ${userText}`);
  } else {
    bot.sendMessage(chatId, 'Не отправляйте мне голосовые или файлы, я их не понимаю');
  }
});

console.log('Бот запущен и ожидает сообщений');