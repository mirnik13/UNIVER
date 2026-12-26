const ApiError = require('../error/ApiError');
module.exports = (req, res, next, value) => {
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1) return next(ApiError.badRequest('Некорректный идентификатор'));
    return next();
};
