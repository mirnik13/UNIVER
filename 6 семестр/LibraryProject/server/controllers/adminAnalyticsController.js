const ApiError = require('../error/ApiError');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class AdminAnalyticsController {
    async getStats(req, res, next) {
        try {
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);

            const [
                books,
                users,
                feedbacks,
                bookmarks,
                genres,
                tags,
                authors,
                booksLast7Days,
            ] = await Promise.all([
                prisma.books.count(),
                prisma.users.count(),
                prisma.feedback.count(),
                prisma.user_bookmarks.count(),
                prisma.genre.count(),
                prisma.tag.count(),
                prisma.authors.count(),
                prisma.books.count({
                    where: { DATA_ADD: { gte: weekAgo } },
                }),
            ]);

            return res.json({
                books,
                users,
                feedbacks,
                bookmarks,
                genres,
                tags,
                authors,
                booksLast7Days,
            });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }
}

module.exports = new AdminAnalyticsController();
