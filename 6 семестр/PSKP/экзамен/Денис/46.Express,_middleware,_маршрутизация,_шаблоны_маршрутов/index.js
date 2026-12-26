
const express = require('express');
const app = express();

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

const routes = [
    {
        method: 'get',
        path: '/api/ping',
        handler: (req, res) => res.json({ ok: true })
    },
    {
        method: 'get',

        path: '/api/hello/:name',
        handler: (req, res) => res.send(`Hello, ${req.params.name}`)
    }
];

function matchRoute(pathname, pattern) {
    const patternParts = pattern.split('/');
    const pathParts = pathname.split('/');
    if (patternParts.length !== pathParts.length) return false;
    return patternParts.every((part, i) => part.startsWith(':') || part === pathParts[i]);
}

for (const route of routes) {
    app[route.method](route.path, route.handler);
}

app.use((req, res) => {
    const exists = routes.some(r => matchRoute(req.path, r.path));
    if (exists) {
        res.status(405).json({ error: 'Method Not Allowed' });
    } else {
        res.status(404).json({ error: 'Not Found' });
    }
});

app.listen(5000, () => console.log('http://localhost:5000/api/ping'));
