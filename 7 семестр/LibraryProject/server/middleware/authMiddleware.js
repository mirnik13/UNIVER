const jwt = require('jsonwebtoken');
const prisma = require('../db');
module.exports = async function (req, res, next) {
    if (req.method === 'OPTIONS') return next();
    const match = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization || '');
    if (!match) return res.status(401).json({ message: 'Не авторизован' });
    let decoded;
    try { decoded = jwt.verify(match[1], process.env.SECRET_KEY, { algorithms: ['HS256'] }); }
    catch { return res.status(401).json({ message: 'Не авторизован' }); }
    if (!Number.isSafeInteger(decoded.id) || decoded.id < 1) return res.status(401).json({ message: 'Не авторизован' });
    try {
        // Существование пользователя и его актуальная роль проверяются для каждого запроса.
        const user = await prisma.users.findUnique({ where: { ID: decoded.id }, select: { ID: true, EMAIL: true, ACCESS_LEVEL: true, USER_NAME: true } });
        if (!user) return res.status(401).json({ message: 'Учётная запись удалена' });
        req.user = { id: user.ID, email: user.EMAIL, role: user.ACCESS_LEVEL, userName: user.USER_NAME };
        return next();
    } catch (e) { return next(e); }
};
