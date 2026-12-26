const Router = require('express');
const router = new Router();
const validateId = require('../middleware/validateId');
router.param('id', validateId);
router.param('bookId', validateId);
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const checkRole = require('../middleware/checkRoleMiddleware');

router.post('/registration', userController.registration);
router.post('/login', userController.login);
router.get('/auth', authMiddleware, userController.check);
/** Обновление профиля текущего пользователя (имя, email, пароль). */
router.patch('/profile', authMiddleware, userController.updateProfile);
/** Список пользователей (только ADMIN). */
router.get('/', checkRole('ADMIN'), userController.getAllUsers);
/** Удаление пользователя (только ADMIN). */
router.delete('/:id', checkRole('ADMIN'), userController.deleteUser);

module.exports = router;
