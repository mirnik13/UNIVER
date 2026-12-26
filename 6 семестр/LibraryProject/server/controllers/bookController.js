const uuid = require('uuid');
const fs = require('fs');
const path = require('path');
const ApiError = require('../error/ApiError');
const { PrismaClient, Prisma } = require('@prisma/client');
const prisma = new PrismaClient();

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
    async create(req, res, next) {
        try {
            const { name, series, description, chapters, release, authors, genres, tags } = req.body;
            const bookName = String(name ?? '').trim();
            if (!bookName) {
                return next(ApiError.badRequest('Укажите название книги'));
            }
            const dupId = await findDuplicateBookTitle(bookName, null);
            if (dupId != null) {
                return next(ApiError.badRequest('Книга с таким названием уже существует'));
            }

            let coverFileName = null;
            let bookFileName = null;

            // Обработка загрузки файлов
            if (req.files) {
                if (req.files.cover) {
                    const cover = req.files.cover;
                    coverFileName = uuid.v4() + ".jpg";
                    cover.mv(path.resolve(__dirname, '..', 'static', coverFileName));
                }
                if (req.files.bookFile) {
                    const book = req.files.bookFile;
                    const extension = book.name.split('.').pop(); // epub, pdf, fb2
                    bookFileName = uuid.v4() + "." + extension;
                    book.mv(path.resolve(__dirname, '..', 'static', bookFileName));
                }
            }

            // Создание книги
            const book = await prisma.books.create({
                data: {
                    BOOK_NAME: bookName,
                    BOOK_SERIES: series || null,
                    BOOK_DESCRIPTION: description || null,
                    CHAPTERS: chapters ? parseInt(chapters) : null,
                    DATA_RELEASE: release ? parseInt(release) : null,
                    COVER_FILE: coverFileName,
                    BOOK_FILE: bookFileName
                }
            });

            // Привязка авторов (ожидается JSON массив ID)
            if (authors) {
                const authorsArray = JSON.parse(authors);
                for (let authorId of authorsArray) {
                    await prisma.book_author.create({ data: { BOOKID: book.ID, AUTHORID: authorId } });
                }
            }
            // Привязка жанров
            if (genres) {
                const genresArray = JSON.parse(genres);
                for (let genreId of genresArray) {
                    await prisma.book_genre.create({ data: { BOOKID: book.ID, GENREID: genreId } });
                }
            }
            // Привязка тегов
            if (tags) {
                const tagsArray = JSON.parse(tags);
                for (let tagId of tagsArray) {
                    await prisma.book_tag.create({ data: { BOOKID: book.ID, TAGID: tagId } });
                }
            }

            return res.json(book);
        } catch (e) {
            next(ApiError.badRequest(e.message));
        }
    }

    async getAll(req, res, next) {
        try {
            let { limit, page } = req.query;
            page = page || 1;
            limit = limit || 9;
            let offset = page * limit - limit;

            const books = await prisma.books.findMany({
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
                return next(ApiError.badRequest('Книга не найдена'));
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
            const bookId = parseInt(req.params.id, 10);
            if (!bookId) return next(ApiError.badRequest('Некорректный ID книги'));

            const existing = await prisma.books.findUnique({ where: { ID: bookId } });
            if (!existing) return next(ApiError.badRequest('Книга не найдена'));

            const {
                name,
                series,
                description,
                chapters,
                release,
                authors,
                genres,
                tags,
            } = req.body;

            let coverFileName = existing.COVER_FILE;
            let bookFileName = existing.BOOK_FILE;

            let nextTitle = existing.BOOK_NAME;
            if (name !== undefined) {
                const trimmed = String(name).trim();
                if (!trimmed) {
                    return next(ApiError.badRequest('Название книги не может быть пустым'));
                }
                if (normalizeBookTitle(trimmed) !== normalizeBookTitle(existing.BOOK_NAME)) {
                    const dupId = await findDuplicateBookTitle(trimmed, bookId);
                    if (dupId != null) {
                        return next(ApiError.badRequest('Книга с таким названием уже существует'));
                    }
                }
                nextTitle = trimmed;
            }

            if (req.files) {
                if (req.files.cover) {
                    const cover = req.files.cover;
                    coverFileName = uuid.v4() + '.jpg';
                    cover.mv(path.resolve(__dirname, '..', 'static', coverFileName));
                }
                if (req.files.bookFile) {
                    const bf = req.files.bookFile;
                    const extension = bf.name.split('.').pop();
                    bookFileName = uuid.v4() + '.' + extension;
                    bf.mv(path.resolve(__dirname, '..', 'static', bookFileName));
                }
            }

            await prisma.books.update({
                where: { ID: bookId },
                data: {
                    BOOK_NAME: nextTitle,
                    BOOK_SERIES: series !== undefined ? series || null : existing.BOOK_SERIES,
                    BOOK_DESCRIPTION: description !== undefined ? description || null : existing.BOOK_DESCRIPTION,
                    CHAPTERS:
                        chapters !== undefined && chapters !== ''
                            ? parseInt(chapters, 10)
                            : existing.CHAPTERS,
                    DATA_RELEASE:
                        release !== undefined && release !== ''
                            ? parseInt(release, 10)
                            : existing.DATA_RELEASE,
                    COVER_FILE: coverFileName,
                    BOOK_FILE: bookFileName,
                },
            });

            if (authors !== undefined) {
                await prisma.book_author.deleteMany({ where: { BOOKID: bookId } });
                const authorsArray = JSON.parse(authors);
                for (const authorId of authorsArray) {
                    await prisma.book_author.create({
                        data: { BOOKID: bookId, AUTHORID: authorId },
                    });
                }
            }

            if (genres !== undefined) {
                await prisma.book_genre.deleteMany({ where: { BOOKID: bookId } });
                const genresArray = JSON.parse(genres);
                for (const genreId of genresArray) {
                    await prisma.book_genre.create({
                        data: { BOOKID: bookId, GENREID: genreId },
                    });
                }
            }

            if (tags !== undefined) {
                await prisma.book_tag.deleteMany({ where: { BOOKID: bookId } });
                const tagsArray = JSON.parse(tags);
                for (const tagId of tagsArray) {
                    await prisma.book_tag.create({
                        data: { BOOKID: bookId, TAGID: tagId },
                    });
                }
            }

            const updated = await prisma.books.findUnique({
                where: { ID: bookId },
                include: {
                    book_author: { include: { authors: true } },
                    book_genre: { include: { genre: true } },
                    book_tag: { include: { tag: true } },
                },
            });
            return res.json(updated);
        } catch (e) {
            next(ApiError.badRequest(e.message));
        }
    }

    /** GET /books/:id/read — поток файла для онлайн-чтения (только авторизованный пользователь). */
    async readInline(req, res, next) {
        try {
            const bookId = parseInt(req.params.id, 10);
            if (!bookId) return next(ApiError.badRequest('Некорректный ID книги'));

            const book = await prisma.books.findUnique({ where: { ID: bookId } });
            if (!book || !book.BOOK_FILE) {
                return next(ApiError.badRequest('Файл книги не найден'));
            }
            const filePath = resolveBookFilePath(book.BOOK_FILE);
            if (!filePath) return next(ApiError.badRequest('Файл книги не найден на сервере'));

            const ext = path.extname(book.BOOK_FILE).toLowerCase();
            if (!MIME_BY_EXT[ext]) {
                return next(ApiError.badRequest('Неподдерживаемый формат файла'));
            }
            res.setHeader('Content-Type', MIME_BY_EXT[ext]);
            res.setHeader('Content-Disposition', 'inline');
            fs.createReadStream(filePath).on('error', () => {
                if (!res.headersSent) next(ApiError.internal('Ошибка чтения файла'));
            }).pipe(res);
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
                return next(ApiError.badRequest('Файл книги не найден'));
            }
            const filePath = resolveBookFilePath(book.BOOK_FILE);
            if (!filePath) return next(ApiError.badRequest('Файл книги не найден на сервере'));

            const ext = path.extname(book.BOOK_FILE) || '';
            const rawName = (book.BOOK_NAME || 'book').replace(/[<>:"/\\|?*]/g, '_').trim().slice(0, 120) || 'book';
            const downloadName = `${rawName}${ext}`;

            res.download(filePath, downloadName, (err) => {
                if (err && !res.headersSent) next(ApiError.internal(err.message));
            });
        } catch (e) {
            next(ApiError.internal(e.message));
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
                return next(ApiError.badRequest('Книга не найдена'));
            }

            await prisma.books.delete({ where: { ID: bookId } });
            return res.json({ message: 'Книга удалена', id: bookId });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }
}
module.exports = new BookController();
