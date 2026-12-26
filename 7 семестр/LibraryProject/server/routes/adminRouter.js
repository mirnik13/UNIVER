const Router = require('express');
const router = new Router();
const validateId = require('../middleware/validateId');
router.param('id', validateId);
router.param('bookId', validateId);
const checkRole = require('../middleware/checkRoleMiddleware');
const adminAnalyticsController = require('../controllers/adminAnalyticsController');

router.get('/stats', checkRole('ADMIN'), adminAnalyticsController.getStats);

module.exports = router;
