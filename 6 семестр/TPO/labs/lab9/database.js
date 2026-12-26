/**
 * @fileoverview Имитация слоя доступа к данным при сохранении поста (lab9)
 *
 */

class Database {
    /**
     * @param {object} user — автор поста
     * @returns {Promise<never>} 
     */
    static async writePost(user) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                reject(new Error('База данных недоступна'));
            }, 1000);
        });
    }
}

module.exports = { Database };
