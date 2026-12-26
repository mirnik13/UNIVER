/**
 * @fileoverview Заглушка слоя представления (GUI) для lab9
 *
 */

class GUI {
    /**
     *
     * @returns {{ username: string, email: string }} 
     */
    getInputForm() {
        return { username: 'nikita', email: 'nikita@gmail.com' };
    }
}

module.exports = { GUI };
