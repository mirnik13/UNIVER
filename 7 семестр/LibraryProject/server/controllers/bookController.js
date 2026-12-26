const uuid = require('uuid');
const fs = require('fs');
const path = require('path');
const ApiError = require('../error/ApiError');
const convertBook = require('../utils/bookConversion');
const { Prisma } = require('@prisma/client');
const prisma = require('../db');
const { parseIds, validateUpload, saveUpload, removeFile, removeUnusedFile } = require('../utils/bookStorage');

function normalizeBookTitle(title) {
    return String(title ?? '')
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase();
}

/** ID существующей книги с тем же названием (после нормализации), или null. */
async function findDuplicateBookTitle(title, excludeBookId) {
    const t = String(title ?? '').trim();
    if (!t) return null;
    if (excludeBookId == null) {
        const rows = await prisma.$queryRaw(
            Prisma.sql`SELECT ID FROM books WHERE LOWER(TRIM(BOOK_NAME)) = LOWER(TRIM(${t})) LIMIT 1`,
        );
        return rows[0]?.ID ?? null;
    }
    const rows = await prisma.$queryRaw(
        Prisma.sql`SELECT ID FROM books WHERE LOWER(TRIM(BOOK_NAME)) = LOWER(TRIM(${t})) AND ID <> ${excludeBookId} LIMIT 1`,
    );
    return rows[0]?.ID ?? null;
}

const MIME_BY_EXT = {
    '.pdf': 'application/pdf',
    '.epub': 'application/epub+zip',
    '.fb2': 'application/xml',
};

function resolveBookFilePath(fileName) {
    if (!fileName || String(fileName).includes('..')) return null;
    const safe = path.basename(String(fileName));
    const full = path.resolve(__dirname, '..', 'static', safe);
    const staticDir = path.resolve(__dirname, '..', 'static');
    if (!full.startsWith(staticDir)) return null;
    return fs.existsSync(full) ? full : null;
}

class BookController {
    /** Файлы проверяются до записи, книга и все связи меняются одной транзакцией. */
    async persist(req, res, next, existing = null) {
        const saved = [];
        let committed = false;
        try {
            const body = req.body || {};
            const title = body.name === undefined && existing ? existing.BOOK_NAME : String(body.name ?? '').trim();
            if (!title) throw ApiError.badRequest('Укажите название книги');
            if (await findDuplicateBookTitle(title, existing?.ID)) throw ApiError.badRequest('Книга с таким названием уже существует');
            const relations = [
                ['authors', 'book_author', 'AUTHORID'], ['genres', 'book_genre', 'GENREID'], ['tags', 'book_tag', 'TAGID'],
            ].map(([field, model, key]) => ({ model, key, ids: parseIds(body[field], field) }));
            const numberField = (key, previous) => {
                if (body[key] === undefined) return previous ?? null;
                if (body[key] === '') return null;
                const value = Number(body[key]);
                if (!Number.isSafeInteger(value) || value < 0 || value > 2147483647) throw ApiError.badRequest(`Некорректное поле: ${key}`);
                return value;
            };
            const data = {
                BOOK_NAME: title,
                BOOK_SERIES: body.series === undefined ? existing?.BOOK_SERIES ?? null : body.series || null,
                BOOK_DESCRIPTION: body.description === undefined ? existing?.BOOK_DESCRIPTION ?? null : body.description || null,
                CHAPTERS: numberField('chapters', existing?.CHAPTERS), DATA_RELEASE: numberField('release', existing?.DATA_RELEASE),
                COVER_FILE: existing?.COVER_FILE ?? null, BOOK_FILE: existing?.BOOK_FILE ?? null,
            };
            const cover = req.files?.cover, file = req.files?.bookFile;
            const coverExt = validateUpload(cover, true), bookExt = validateUpload(file);
            if (cover) { data.COVER_FILE = await saveUpload(cover, coverExt); saved.push(data.COVER_FILE); }
            if (file) { data.BOOK_FILE = await saveUpload(file, bookExt); saved.push(data.BOOK_FILE); }
            const book = await prisma.$transaction(async tx => {
                const row = existing ? await tx.books.update({ where: { ID: existing.ID }, data }) : await tx.books.create({ data });
                for (const { model, key, ids } of relations) {
                    if (ids === undefined) continue;
                    if (existing) await tx[model].deleteMany({ where: { BOOKID: row.ID } });
                    if (ids.length) await tx[model].createMany({ data: ids.map(id => ({ BOOKID: row.ID, [key]: id })) });
                }
                return row;
            });
            committed = true;
            if (existing && cover) await removeUnusedFile(existing.COVER_FILE);
            if (existing && file) await removeUnusedFile(existing.BOOK_FILE);
            return res.json(book);
        } catch (e) {
            if (!committed) for (const name of saved) await removeFile(name);
            return next(e instanceof ApiError ? e : ApiError.badRequest('Не удалось сохранить книгу. Проверьте поля и выбранные классификаторы.'));
        }
    }
    async create(req, res, next) { return bookController.persist(req, res, next); }

    async getAll(req, res, next) {
        try {
            let { limit, page } = req.query;
            page = Number(page ?? 1);
            limit = Number(limit ?? 9);
            if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 1000 || !Number.isSafeInteger((page - 1) * limit)) return next(ApiError.badRequest('Некорректные page или limit (1–1000)'));
            const offset = (page - 1) * limit;

            const books = await prisma.books.findMany({
                orderBy: { ID: 'asc' },
                skip: offset,
                take: parseInt(limit),
                include: {
                    book_author: { include: { authors: true } },
                    book_genre: { include: { genre: true } },
                    book_tag: { include: { tag: true } },
                }
            });

            const ids = books.map((b) => b.ID);
            const avgByBook = {};
            if (ids.length) {
                const grouped = await prisma.feedback.groupBy({
                    by: ['ID_BOOK'],
                    where: { ID_BOOK: { in: ids } },
                    _avg: { RATING: true },
                });
                for (const g of grouped) {
                    const v = g._avg.RATING;
                    if (typeof v === 'number' && !Number.isNaN(v)) {
                        avgByBook[g.ID_BOOK] = Math.round(v * 10) / 10;
                    }
                }
            }

            const payload = books.map((b) => ({
                ...b,
                avgRating: avgByBook[b.ID] ?? null,
            }));
            return res.json(payload);
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    /** GET /books/home/sections — подборки для главной (рейтинг, советы, новинки, отзывы). */
    async getHomeSections(req, res, next) {
        try {
            const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 8, 1), 20);
            const bookInclude = {
                book_author: { include: { authors: true } },
                book_genre: { include: { genre: true } },
                book_tag: { include: { tag: true } },
            };

            const grouped = await prisma.feedback.groupBy({
                by: ['ID_BOOK'],
                _avg: { RATING: true },
                _count: { _all: true },
            });

            const statsMap = new Map();
            for (const g of grouped) {
                const raw = g._avg.RATING;
                const reviews = g._count._all;
                if (typeof raw === 'number' && !Number.isNaN(raw) && reviews > 0) {
                    statsMap.set(g.ID_BOOK, {
                        avg: Math.round(raw * 10) / 10,
                        reviews,
                    });
                }
            }

            const scored = [...statsMap.entries()].map(([id, s]) => ({ id, ...s }));

            const sortByAvg = [...scored].sort((a, b) => b.avg - a.avg || b.reviews - a.reviews);
            const topRatedIds = sortByAvg.slice(0, limit).map((x) => x.id);

            const sortByReviews = [...scored].sort((a, b) => b.reviews - a.reviews || b.avg - a.avg);
            const popularIds = sortByReviews.slice(0, limit).map((x) => x.id);

            const summaryRows = await prisma.books.findMany({
                where: { LLM_SUMMARY: { not: null } },
                select: { ID: true, LLM_SUMMARY: true },
            });
            const hasSummary = new Set(
                summaryRows
                    .filter((r) => r.LLM_SUMMARY && String(r.LLM_SUMMARY).trim().length > 0)
                    .map((r) => r.ID)
            );

            const topSet = new Set(topRatedIds);
            const fromSummary = scored
                .filter((x) => hasSummary.has(x.id) && x.avg >= 4)
                .sort((a, b) => b.avg - a.avg || b.reviews - a.reviews)
                .map((x) => x.id);

            const recommendedIds = [];
            const seenRec = new Set();
            for (const id of fromSummary) {
                if (recommendedIds.length >= limit) break;
                if (seenRec.has(id)) continue;
                seenRec.add(id);
                recommendedIds.push(id);
            }
            const fillRec = scored
                .filter((x) => x.avg >= 4 && !seenRec.has(x.id) && !topSet.has(x.id))
                .sort((a, b) => b.reviews - a.reviews || b.avg - a.avg);
            for (const x of fillRec) {
                if (recommendedIds.length >= limit) break;
                seenRec.add(x.id);
                recommendedIds.push(x.id);
            }
            for (const x of sortByAvg) {
                if (recommendedIds.length >= limit) break;
                if (seenRec.has(x.id)) continue;
                seenRec.add(x.id);
                recommendedIds.push(x.id);
            }

            const newBooks = await prisma.books.findMany({
                orderBy: { DATA_ADD: 'desc' },
                take: limit,
                include: bookInclude,
            });

            const attachAvg = (books) =>
                books.map((b) => ({
                    ...b,
                    avgRating: statsMap.get(b.ID)?.avg ?? null,
                }));

            const fetchOrdered = async (ids) => {
                if (!ids.length) return [];
                const rows = await prisma.books.findMany({
                    where: { ID: { in: ids } },
                    include: bookInclude,
                });
                const byId = new Map(rows.map((r) => [r.ID, r]));
                return ids.map((id) => byId.get(id)).filter(Boolean);
            };

            const [topRated, recommended, popularByReviews] = await Promise.all([
                fetchOrdered(topRatedIds),
                fetchOrdered(recommendedIds.slice(0, limit)),
                fetchOrdered(popularIds),
            ]);

            return res.json({
                topRated: attachAvg(topRated),
                recommended: attachAvg(recommended),
                newArrivals: attachAvg(newBooks),
                popularByReviews: attachAvg(popularByReviews),
            });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    async getOne(req, res, next) {
        try {
            const { id } = req.params;
            const book = await prisma.books.findUnique({
                where: { ID: parseInt(id) },
                include: {
                    book_author: { include: { authors: true } },
                    book_genre: { include: { genre: true } },
                    book_tag: { include: { tag: true } },
                    feedback: { include: { users: { select: { USER_NAME: true } } } }
                }
            });
            if (!book) {
                return next(ApiError.notFound('Книга не найдена'));
            }
            const ratings = (book.feedback || []).map((f) => f.RATING).filter((r) => typeof r === 'number');
            const avgRating = ratings.length
                ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10
                : null;
            return res.json({ ...book, avgRating });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    /** PUT /books/:id — обновление книги и связей (ADMIN, multipart). */
    async update(req, res, next) {
        try {
            const id = Number(req.params.id);
            if (!Number.isSafeInteger(id) || id < 1) return next(ApiError.badRequest('Некорректный ID книги'));
            const existing = await prisma.books.findUnique({ where: { ID: id } });
            if (!existing) return next(ApiError.notFound('Книга не найдена'));
            return bookController.persist(req, res, next, existing);
        } catch (e) { return next(e); }
    }

    /** GET /books/:id/read — поток файла для онлайн-чтения (только авторизованный пользователь). */
    async readInline(req, res, next) {
        try {
            const bookId = parseInt(req.params.id, 10);
            if (!bookId) return next(ApiError.badRequest('Некорректный ID книги'));

            const book = await prisma.books.findUnique({ where: { ID: bookId } });
            if (!book || !book.BOOK_FILE) {
                return next(ApiError.notFound('Файл книги не найден'));
            }
            const filePath = resolveBookFilePath(book.BOOK_FILE);
            if (!filePath) return next(ApiError.notFound('Файл книги не найден на сервере'));

            const ext = path.extname(book.BOOK_FILE).toLowerCase();
            if (!MIME_BY_EXT[ext]) {
                return next(ApiError.badRequest('Неподдерживаемый формат файла'));
            }
            res.setHeader('Content-Type', MIME_BY_EXT[ext]);
            res.setHeader('Content-Disposition', 'inline');
            res.sendFile(filePath, { cacheControl: false }, (error) => {
                if (error && !res.headersSent && !res.destroyed) {
                    next(new ApiError(error.status || 500, 'Ошибка чтения файла'));
                }
            });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    /** GET /books/:id/download — скачивание только для авторизованных пользователей. */
    async downloadFile(req, res, next) {
        try {
            const bookId = parseInt(req.params.id, 10);
            if (!bookId) return next(ApiError.badRequest('Некорректный ID книги'));

            const book = await prisma.books.findUnique({ where: { ID: bookId } });
            if (!book || !book.BOOK_FILE) {
                return next(ApiError.notFound('Файл книги не найден'));
            }
            const filePath = resolveBookFilePath(book.BOOK_FILE);
            if (!filePath) return next(ApiError.notFound('Файл книги не найден на сервере'));

            const ext = path.extname(book.BOOK_FILE).toLowerCase();
            const requested = req.query.format;
            if (requested !== undefined && (typeof requested !== 'string' || !Object.hasOwn(MIME_BY_EXT, `.${requested.toLowerCase()}`))) {
                return next(ApiError.badRequest('Выберите EPUB, FB2 или PDF.'));
            }
            const target = requested ? requested.toLowerCase() : ext.slice(1);
            const converted = target === ext.slice(1) ? null : await convertBook(filePath, target);
            if (res.destroyed) {
                if (converted) await converted.cleanup();
                return;
            }
            const rawName = (book.BOOK_NAME || 'book').replace(/[<>:"/\\|?*]/g, '_').trim().slice(0, 120) || 'book';
            const downloadName = `${rawName}.${target}`;

            res.download(converted?.output || filePath, downloadName, (err) => {
                if (converted) void converted.cleanup();
                if (err && !res.headersSent) next(ApiError.internal(err.message));
            });
        } catch (e) {
            next(e instanceof ApiError ? e : ApiError.internal('Не удалось скачать книгу.'));
        }
    }

    async delete(req, res, next) {
        try {
            const { id } = req.params;
            const bookId = parseInt(id, 10);
            if (!bookId) {
                return next(ApiError.badRequest('Некорректный ID книги'));
            }

            const existing = await prisma.books.findUnique({ where: { ID: bookId } });
            if (!existing) {
                return next(ApiError.notFound('Книга не найдена'));
            }

            await prisma.books.delete({ where: { ID: bookId } });
            await removeUnusedFile(existing.BOOK_FILE);
            await removeUnusedFile(existing.COVER_FILE);
            return res.json({ message: 'Книга удалена', id: bookId });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }
}
const bookController = new BookController();
module.exports = bookController;
