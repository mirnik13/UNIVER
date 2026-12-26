const Router = require('express');
const router = new Router();
const llmController = require('../controllers/llmController');
const checkRole = require('../middleware/checkRoleMiddleware');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/summary', authMiddleware, llmController.generateSummary);
router.post('/search', authMiddleware, llmController.semanticSearch);
router.get('/settings', checkRole('ADMIN'), llmController.getSettings);
router.put('/settings', checkRole('ADMIN'), llmController.updateSettings);

module.exports = router;