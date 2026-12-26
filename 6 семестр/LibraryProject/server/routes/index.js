const Router = require('express');
const router = new Router();

const userRouter = require('./userRouter');
const bookRouter = require('./bookRouter');
const authorRouter = require('./authorRouter');
const genreRouter = require('./genreRouter');
const tagRouter = require('./tagRouter');
const feedbackRouter = require('./feedbackRouter');
const bookmarkRouter = require('./bookmarkRouter');
const llmRouter = require('./llmRouter');
const adminRouter = require('./adminRouter');

router.use('/users', userRouter);
router.use('/books', bookRouter);
router.use('/authors', authorRouter);
router.use('/genres', genreRouter);
router.use('/tags', tagRouter);
router.use('/feedback', feedbackRouter);
router.use('/bookmarks', bookmarkRouter);
router.use('/llm', llmRouter);
router.use('/admin', adminRouter);

module.exports = router;
