const Router = require('express');
const router = new Router();
const feedbackController = require('../controllers/feedbackController');
const authMiddleware = require('../middleware/authMiddleware');
const checkRole = require('../middleware/checkRoleMiddleware');

router.post('/', authMiddleware, feedbackController.create);
router.get('/admin/all', checkRole('ADMIN'), feedbackController.getAllForAdmin);
router.get('/book/:bookId', feedbackController.getByBook);
router.delete('/:id', checkRole('ADMIN'), feedbackController.delete);
module.exports = router;
