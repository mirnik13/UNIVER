const Router = require('express');
const router = new Router();
const validateId = require('../middleware/validateId');
router.param('id', validateId);
router.param('bookId', validateId);
const feedbackController = require('../controllers/feedbackController');
const authMiddleware = require('../middleware/authMiddleware');
const checkRole = require('../middleware/checkRoleMiddleware');

router.post('/', authMiddleware, feedbackController.create);
router.get('/mine', authMiddleware, feedbackController.getMine);
router.get('/admin/all', checkRole('ADMIN'), feedbackController.getAllForAdmin);
router.get('/book/:bookId', feedbackController.getByBook);
router.delete('/:id', checkRole('ADMIN'), feedbackController.delete);
module.exports = router;
