/**
 * Задача 30: HTTP-клиент, обработка download (скачивание) файлов.
 *
 * res.pipe(file) — потоковая передача: данные ответа сразу пишутся на диск
 * без загрузки всего файла в память (эффективно для больших файлов).
 *
 * Перед запуском — сервер из задачи 22.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «http-клиент, обработка download файлов»):
 *   Клиент скачивает файл с сервера на диск потоково.
 * Где в коде:
 *   - fs.createWriteStream — файл назначения;
 *   - res.pipe(file) — DOWNLOAD: поток ответа → файл на диск.
 */

const http = require('http');
const fs = require('fs');

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/files/sample.txt',
    method: 'GET'
};

const req = http.request(options, (res) => {
    // createWriteStream — поток записи в файл
    // [ОСОБЕННОСТЬ: download] поток записи скачанного файла
    const file = fs.createWriteStream('downloaded_sample.txt');

    /**
     * pipe — соединяет Readable (res) с Writable (file).
     * Данные автоматически перетекают из HTTP-ответа в файл.
     */
    // [ОСОБЕННОСТЬ: download] поток HTTP-ответа пишется в файл на диск
    res.pipe(file);

    // 'finish' на write stream — запись завершена
    file.on('finish', () => console.log('File saved: downloaded_sample.txt'));
});

req.on('error', err => console.error(err.message));
req.end();
