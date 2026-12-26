const authenticate = require('./authMiddleware');
module.exports = role => (req, res, next) => authenticate(req, res, () => {
    if (req.method === 'OPTIONS') return next();
    if (req.user.role !== role) return res.status(403).json({ message: 'Нет доступа' });
    return next();
});
