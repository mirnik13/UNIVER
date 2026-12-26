const Router = require('express');
const router = new Router();
const validateId = require('../middleware/validateId');
router.param('id', validateId);
router.param('bookId', validateId);
const genreController = require('../controllers/genreController');
const checkRole = require('../middleware/checkRoleMiddleware');

router.post('/', checkRole('ADMIN'), genreController.create);
router.get('/', genreController.getAll);
router.put('/:id', checkRole('ADMIN'), genreController.update);
router.delete('/:id', checkRole('ADMIN'), genreController.delete);
module.exports = router;
