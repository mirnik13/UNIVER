/**
 * @fileoverview Имитация внешнего сервиса авторизации (lab9).
 *
 */

class Service {
    /**
     *
     * @param {object} user — экземпляр User 
     * @returns {Promise<string>} токен сессии
     */
    static async loginUser(user) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve('7Gsq$q');
            }, 1000);
        });
    }
}

module.exports = { Service };
