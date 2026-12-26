const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    if (req.method === "OPTIONS") {
        next();
    }
    try {
        const header = req.headers.authorization;
        if (!header || typeof header !== 'string') {
            return res.status(401).json({ message: 'Не авторизован' });
        }
        const parts = header.split(' ');
        const token = parts.length >= 2 ? parts[1] : null;
        if (!token) {
            return res.status(401).json({message: "Не авторизован"});
        }
        const decoded = jwt.verify(token, process.env.SECRET_KEY);
        req.user = decoded;
        next();
    } catch (e) {
        res.status(401).json({message: "Не авторизован"});
    }
};
