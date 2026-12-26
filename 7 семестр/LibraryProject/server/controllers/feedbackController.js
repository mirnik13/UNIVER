const ApiError = require('../error/ApiError');
const prisma = require('../db');

class FeedbackController {
    async create(req, res, next) {
        try {
            const { bookId, text, rating } = req.body;
            const userId = req.user.id;
            if (!Number.isSafeInteger(Number(bookId)) || Number(bookId) < 1 || !Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5 || typeof text !== 'string' || !text.trim() || text.length > 10000) return next(ApiError.badRequest('Укажите книгу, текст отзыва до 10000 символов и целую оценку от 1 до 5'));
            if (!await prisma.books.findUnique({ where: { ID: Number(bookId) } })) return next(ApiError.notFound('Книга не найдена'));  // берется из authMiddleware

            const feedback = await prisma.feedback.create({
                data: {
                    ID_USER: userId,
                    ID_BOOK: parseInt(bookId),
                    FEEDBACK: text.trim(),
                    RATING: parseFloat(rating)
                },
                include: {
                    users: { select: { USER_NAME: true } }
                }
            });

            // WebSocket: отправляем новый отзыв всем, кто находится на странице этой книги
            const io = req.app.get('io');
            io.to(`book_${bookId}`).emit('new_feedback', feedback);

            return res.json(feedback);
        } catch (e) {
            next(ApiError.badRequest(e.message));
        }
    }

    async getMine(req, res, next) {
        try { return res.json(await prisma.feedback.findMany({ where: { ID_USER: req.user.id }, include: { books: { select: { ID: true, BOOK_NAME: true } } }, orderBy: { DATE: 'desc' } })); }
        catch (e) { next(e); }
    }

    async getByBook(req, res, next) {
        try {
            const { bookId } = req.params;
            const feedbacks = await prisma.feedback.findMany({
                where: { ID_BOOK: parseInt(bookId) },
                include: { users: { select: { USER_NAME: true } } },
                orderBy: { DATE: 'desc' }
            });
            return res.json(feedbacks);
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    /** Все отзывы для панели модерации (только ADMIN). */
    async getAllForAdmin(req, res, next) {
        try {
            const list = await prisma.feedback.findMany({
                orderBy: { DATE: 'desc' },
                take: 500,
                include: {
                    users: { select: { USER_NAME: true, EMAIL: true } },
                    books: { select: { ID: true, BOOK_NAME: true } },
                },
            });
            return res.json(list);
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    async delete(req, res, next) {
        try {
            const { id } = req.params;
            const removed = await prisma.feedback.delete({ where: { ID: parseInt(id) } });
            req.app.get('io').to(`book_${removed.ID_BOOK}`).emit('deleted_feedback', { id: removed.ID });
            return res.json({ message: "Отзыв удален" });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }
}
module.exports = new FeedbackController();
