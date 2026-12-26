/**
 * @fileoverview 
 *
 *
 * @param {string} modulePath 
 * @param {*} [fallback] 
 * @returns {*} 
 */
function safeRequire(modulePath, fallback) {
    try {
        return require(modulePath);
    } catch {
        return fallback;
    }
}

module.exports = { safeRequire };
