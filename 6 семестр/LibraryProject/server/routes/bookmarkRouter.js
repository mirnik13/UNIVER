const Router = require('express');
const router = new Router();
const bookmarkController = require('../controllers/bookmarkController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/book/:bookId', authMiddleware, bookmarkController.getForBook);
router.patch('/progress', authMiddleware, bookmarkController.saveProgress);
router.post('/', authMiddleware, bookmarkController.toggle);
router.get('/', authMiddleware, bookmarkController.getUserBookmarks);
module.exports = router;
