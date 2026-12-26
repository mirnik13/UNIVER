const express = require('express');

const app = express();

app.get('/permanent', (req, res) => {
    res.redirect(301, '/target1');
});

app.get('/temporary', (req, res) => {
    res.redirect(307, '/target2');
});

app.get('/target1', (req, res) => {
    res.send('Target page1');
});

app.get('/target2', (req, res) => {
    res.send('Target page2');
});

const redirectRoutes = ['/permanent', '/temporary', '/target1', '/target2'];

app.use((req, res) => {
    if (redirectRoutes.includes(req.path)) {
        res.status(405).send('405 Method Not Allowed');
    } else {
        res.status(404).send('404 Not Found');
    }
});

app.listen(5000, () => console.log('http://localhost:5000/permanent'));