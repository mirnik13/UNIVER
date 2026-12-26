const express = require('express');
const path = require('path');
const app = express();

// Маршрут для скачивания файла
app.get('/download', (req, res) => {
    const filePath = path.join(__dirname, 'Chomsky.jpg');
    res.download(filePath, 'Chomsky.jpg', (err) => {
        if (err) res.status(404).send('Файл не найден');
    });
});

app.listen(5000, () => console.log('http://localhost:5000/download'));