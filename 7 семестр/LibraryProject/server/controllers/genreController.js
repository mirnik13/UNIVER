const ApiError = require('../error/ApiError');
const { PrismaClient } = require('@prisma/client');
const { messageForUniqueCreateOrUpdate } = require('../utils/handlePrismaUnique');
const prisma = new PrismaClient();

class GenreController {
    async create(req, res, next) {
        try {
            const trimmed = String(req.body?.name ?? '').trim();
            if (!trimmed) return next(ApiError.badRequest('Введите название жанра'));
            const exists = await prisma.genre.findFirst({ where: { GENRE_NAME: trimmed } });
            if (exists) return next(ApiError.badRequest('Жанр с таким названием уже существует'));
            const genre = await prisma.genre.create({ data: { GENRE_NAME: trimmed } });
            return res.json(genre);
        } catch (e) {
            next(ApiError.badRequest(messageForUniqueCreateOrUpdate(e, 'Жанр')));
        }
    }

    async getAll(req, res, next) {
        try {
            const genres = await prisma.genre.findMany({ orderBy: { GENRE_NAME: 'asc' } });
            return res.json(genres);
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    async update(req, res, next) {
        try {
            const id = parseInt(req.params.id, 10);
            const { name } = req.body;
            if (!id || !name) return next(ApiError.badRequest('Некорректные данные'));
            const trimmed = String(name).trim();
            if (!trimmed) return next(ApiError.badRequest('Название жанра не может быть пустым'));
            const dup = await prisma.genre.findFirst({
                where: { GENRE_NAME: trimmed, ID: { not: id } },
            });
            if (dup) return next(ApiError.badRequest('Жанр с таким названием уже существует'));
            const genre = await prisma.genre.update({
                where: { ID: id },
                data: { GENRE_NAME: trimmed },
            });
            return res.json(genre);
        } catch (e) {
            next(ApiError.badRequest(messageForUniqueCreateOrUpdate(e, 'Жанр')));
        }
    }

    async delete(req, res, next) {
        try {
            const id = parseInt(req.params.id, 10);
            if (!id) return next(ApiError.badRequest('Некорректный ID'));
            await prisma.genre.delete({ where: { ID: id } });
            return res.json({ message: 'Жанр удалён', id });
        } catch (e) {
            next(ApiError.badRequest(e.message));
        }
    }
}

module.exports = new GenreController();
