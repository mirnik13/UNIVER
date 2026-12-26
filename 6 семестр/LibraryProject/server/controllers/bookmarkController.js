const ApiError = require('../error/ApiError');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const MAX_MARKS_LEN = 65535;

class BookmarkController {
    /** GET /bookmarks/book/:bookId — закладка текущего пользователя по книге (для ридера). */
    async getForBook(req, res, next) {
        try {
            const bookId = parseInt(req.params.bookId, 10);
            if (!bookId || Number.isNaN(bookId)) {
                return next(ApiError.badRequest('Некорректный идентификатор книги'));
            }
            const bookmark = await prisma.user_bookmarks.findFirst({
                where: { USERID: req.user.id, BOOKID: bookId },
                select: {
                    ID: true,
                    BOOKID: true,
                    STATUS_READING: true,
                    MARKS: true,
                    DATA_READING: true,
                },
            });
            return res.json(bookmark);
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    /** PATCH /bookmarks/progress — сохранить позицию чтения (JSON в MARKS). */
    async saveProgress(req, res, next) {
        try {
            const { bookId, marks } = req.body;
            const bid = parseInt(bookId, 10);
            if (!bid || Number.isNaN(bid)) {
                return next(ApiError.badRequest('Укажите корректный bookId'));
            }
            const userId = req.user.id;
            const marksStr =
                marks == null || marks === '' ? null : String(marks);
            if (marksStr && marksStr.length > MAX_MARKS_LEN) {
                return next(ApiError.badRequest('Данные позиции слишком объёмные'));
            }

            let bookmark = await prisma.user_bookmarks.findFirst({
                where: { USERID: userId, BOOKID: bid },
            });

            if (bookmark) {
                bookmark = await prisma.user_bookmarks.update({
                    where: { ID: bookmark.ID },
                    data: { MARKS: marksStr, DATA_READING: new Date() },
                });
            } else {
                bookmark = await prisma.user_bookmarks.create({
                    data: {
                        USERID: userId,
                        BOOKID: bid,
                        STATUS_READING: 'READING',
                        DATA_READING: new Date(),
                        MARKS: marksStr,
                    },
                });
            }
            return res.json(bookmark);
        } catch (e) {
            next(ApiError.badRequest(e.message));
        }
    }

    async toggle(req, res, next) {
        try {
            const { bookId, status } = req.body; // status: 'READING', 'PLANNED', 'COMPLETED'
            const userId = req.user.id;

            let bookmark = await prisma.user_bookmarks.findFirst({
                where: { USERID: userId, BOOKID: parseInt(bookId) }
            });

            if (bookmark) {
                bookmark = await prisma.user_bookmarks.update({
                    where: { ID: bookmark.ID },
                    data: { STATUS_READING: status, DATA_READING: new Date() }
                });
            } else {
                bookmark = await prisma.user_bookmarks.create({
                    data: {
                        USERID: userId,
                        BOOKID: parseInt(bookId),
                        STATUS_READING: status,
                        DATA_READING: new Date()
                    }
                });
            }
            return res.json(bookmark);
        } catch (e) {
            next(ApiError.badRequest(e.message));
        }
    }

    async getUserBookmarks(req, res, next) {
        try {
            const userId = req.user.id;
            const bookmarks = await prisma.user_bookmarks.findMany({
                where: { USERID: userId },
                include: {
                    books: {
                        include: {
                            book_author: { include: { authors: true } },
                            book_genre: { include: { genre: true } },
                            book_tag: { include: { tag: true } },
                        },
                    },
                },
            });
            return res.json(bookmarks);
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }
}
module.exports = new BookmarkController();
