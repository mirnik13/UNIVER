/**
 * @fileoverview 
 *
 */

class User {
    /**
     * @param {string} username
     * @param {string} email 
     * @param {{ loginUser?: function }} 
     * @param {{ writePost?: function }} 
     */
    constructor(username, email, service, database) {
        this.username = username;
        this.email = email;
        this.token = '';
        this.service = service;
        this.database = database;
    }

    /**

     *
     * @throws {Error} 
     * @throws 
     */
    async login() {
        if (!this.service?.loginUser) {
            throw new Error('Сервис авторизации недоступен');
        }
        this.token = await this.service.loginUser(this);
    }

    
    /**
     * @returns {Promise<*>} 
     * @throws {Error} 
     */
    async writePost() {
        if (!this.database?.writePost) {
            throw new Error('База данных недоступна');
        }
        return await this.database.writePost(this);
    }
}

module.exports = { User };
