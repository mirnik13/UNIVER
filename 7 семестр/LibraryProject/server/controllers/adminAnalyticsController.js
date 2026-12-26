const ApiError = require('../error/ApiError');
const prisma = require('../db');

const hour = 3600000;
const day = 24 * hour;
const minskOffset = 3 * hour;

function calendarBuckets(now, period) {
    const local = new Date(now.getTime() + minskOffset);
    const year = local.getUTCFullYear();
    const month = local.getUTCMonth();
    const monday = Date.UTC(year, month, local.getUTCDate() - ((local.getUTCDay() + 6) % 7));
    const count = period === 'week' ? 8 : 6;
    const boundary = (index) => new Date((period === 'week'
        ? monday + index * 7 * day
        : Date.UTC(year, month + index, 1)) - minskOffset);
    return Array.from({ length: count }, (_, index) => {
        const offset = index - count + 1;
        return { start: boundary(offset), end: boundary(offset + 1), books: 0, users: 0, feedbacks: 0, bookmarks: 0 };
    });
}

class AdminAnalyticsController {
    async getStats(req, res, next) {
        try {
            const period = req.query.period ?? 'week';
            if (period !== 'week' && period !== 'month') return next(ApiError.badRequest('Выберите week или month.'));
            const now = new Date();
            const periods = calendarBuckets(now, period);
            const dateRange = { gte: periods[0].start, lte: now };
            const weekAgo = new Date(now);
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
                newBooks, newUsers, newFeedbacks, newBookmarks,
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
                prisma.books.findMany({ where: { DATA_ADD: dateRange }, select: { DATA_ADD: true } }),
                prisma.users.findMany({ where: { DATA_CREATE: dateRange }, select: { DATA_CREATE: true } }),
                prisma.feedback.findMany({ where: { DATE: dateRange }, select: { DATE: true } }),
                prisma.user_bookmarks.findMany({ where: { DATA_ADD: dateRange }, select: { DATA_ADD: true } }),
            ]);

            for (const [metric, dates] of [
                ['books', newBooks.map((row) => row.DATA_ADD)],
                ['users', newUsers.map((row) => row.DATA_CREATE)],
                ['feedbacks', newFeedbacks.map((row) => row.DATE)],
                ['bookmarks', newBookmarks.map((row) => row.DATA_ADD)],
            ]) {
                for (const date of dates) {
                    const bucket = periods.find((item) => date >= item.start && date < item.end);
                    if (bucket) bucket[metric]++;
                }
            }

            return res.json({
                books,
                users,
                feedbacks,
                bookmarks,
                genres,
                tags,
                authors,
                booksLast7Days,
                period,
                periods,
            });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }
}

module.exports = new AdminAnalyticsController();
