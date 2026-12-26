
// nyjgegihmgcjysid



const http = require('http');
const url = require('url');
const fs = require('fs');
const { parse } = require('querystring');
const nodemailer = require('nodemailer');



http.createServer((request, response) => {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });

    if (url.parse(request.url).pathname === '/' && request.method === 'GET') 
    {
        response.end(fs.readFileSync('./06-02.html'));
    }
   
    else if (url.parse(request.url).pathname === '/' && request.method === 'POST') 
    {
        let body = '';
        request.on('data', chunk => { body += chunk.toString(); });

        request.on('end', () => {
            let parm = parse(body);

            const transporter = nodemailer.createTransport({
                host: 'smtp.gmail.com',
                port: 465,
                secure: false,
                service: 'Gmail',
                auth: {
                    user: parm.sender,
                    pass: parm.password
                }
            });

            const mailOptions = {
                from: parm.sender,
                to: parm.receiver,
                subject: parm.subject,
                text: parm.message
            }

            transporter.sendMail(mailOptions, (err, info) => {
                err ? console.log(err) : console.log('Sent: ' + info.response);
            })

            response.end(`<h2>Отправитель: ${parm.sender}</br>Получатель: ${parm.receiver}//Формирует HTML-ответ с данными из формы
                    </br>Тема: ${parm.subject}</br>Сообщение: ${parm.message}</h2>`);
        })
    }

    else
        response.end('<html><body><h1>Error! Visit localhost:5000/</h1></body></html>');
}).listen(5000, () => console.log('Server running at localhost:5000/\n'));





/*SMTP (Simple Mail Transfer Protocol)


Порт: 25 (обычный), 587 (с шифрованием STARTTLS), 465 (SSL/TLS)

POP3 (Post Office Protocol v3)
Назначение: Загрузка почты с сервера на локальное устройство

Порт: 110 (обычный), 995 (SSL/TLS)
IMAP (Internet Message Access Protocol)
Назначение: Управление почтой на сервере

Порт: 143 (обычный), 993 (SSL/TLS)
Sendmail — один из старейших и самых известных MTA (Mail Transfer Agent).

Характеристики:
MTA (агент пересылки почты): Передает почту между серверами

Конфигурация: Сложная, через файл sendmail.cf
Nodemailer — популярная библиотека для отправки почты из Node.js приложений.

Преимущества:
Простая настройка

Поддержка SMTP, Sendmail, и других транспортов

Встроенная поддержка шаблонов, вложений

Поддерживает OAuth2 аутентификацию
SSL/TLS — это протокол безопасности, который:

Работает между транспортным и прикладным уровнями

Обеспечивает конфиденциальность (шифрование)

Обеспечивает целостность (хеши)

Обеспечивает аутентификацию (сертификаты)

Не является службой, а протоколом, который реализуется библиотеками (OpenSSL, BoringSSL, LibreSSL)
*/