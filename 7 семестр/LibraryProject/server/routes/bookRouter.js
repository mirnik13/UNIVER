const Router = require('express');
const router = new Router();
const validateId = require('../middleware/validateId');
router.param('id', validateId);
router.param('bookId', validateId);
const bookController = require('../controllers/bookController');
const checkRole = require('../middleware/checkRoleMiddleware');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', checkRole('ADMIN'), bookController.create);
router.get('/', bookController.getAll);
router.get('/home/sections', bookController.getHomeSections);
router.get('/:id/read', authMiddleware, bookController.readInline);
router.get('/:id/download', authMiddleware, bookController.downloadFile);
router.put('/:id', checkRole('ADMIN'), bookController.update);
router.get('/:id', bookController.getOne);
router.delete('/:id', checkRole('ADMIN'), bookController.delete);
module.exports = router;
