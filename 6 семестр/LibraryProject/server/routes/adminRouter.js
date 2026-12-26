const Router = require('express');
const router = new Router();
const checkRole = require('../middleware/checkRoleMiddleware');
const adminAnalyticsController = require('../controllers/adminAnalyticsController');

router.get('/stats', checkRole('ADMIN'), adminAnalyticsController.getStats);

module.exports = router;
