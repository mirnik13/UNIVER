const Router = require('express');
const router = new Router();
const validateId = require('../middleware/validateId');
router.param('id', validateId);
router.param('bookId', validateId);
const authorController = require('../controllers/authorController');
const checkRole = require('../middleware/checkRoleMiddleware');

router.post('/', checkRole('ADMIN'), authorController.create);
router.get('/', authorController.getAll);
router.put('/:id', checkRole('ADMIN'), authorController.update);
router.delete('/:id', checkRole('ADMIN'), authorController.delete);
module.exports = router;
