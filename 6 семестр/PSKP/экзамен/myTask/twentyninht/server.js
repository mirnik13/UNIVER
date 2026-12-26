const express = require('express');
const path = require('path'); // добавлено
const app = express();

// Middleware для разбора x-www-form-urlencoded
app.use(express.urlencoded({ extended: true }));

// GET /submit – отдаём HTML-форму из файла index.html
app.get('/submit', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// POST /submit – обработка данных формы
app.post('/submit', (req, res) => {

    console.log('Content-Type:', req.headers['content-type'] );
    const { name, age, email } = req.body;
    if (!name || !age || !email) {
        return res.status(400).json({ error: 'Missing required fields: name, age, email' });
    }
    res.status(200).json({
        message: 'Data received',
        data: { name, age, email }
    });
});

// Обработка 404 для прочих маршрутов
app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Сервер запущен на http://localhost:5000/submit`));