const ApiError = require('../error/ApiError');
const { PrismaClient } = require('@prisma/client');
const { messageForUniqueCreateOrUpdate } = require('../utils/handlePrismaUnique');
const prisma = new PrismaClient();

class AuthorController {
    async create(req, res, next) {
        try {
            const trimmed = String(req.body?.name ?? '').trim();
            if (!trimmed) return next(ApiError.badRequest('Введите имя автора'));
            const exists = await prisma.authors.findFirst({ where: { AUTHOR_NAME: trimmed } });
            if (exists) return next(ApiError.badRequest('Автор с таким именем уже существует'));
            const author = await prisma.authors.create({ data: { AUTHOR_NAME: trimmed } });
            return res.json(author);
        } catch (e) {
            next(ApiError.badRequest(messageForUniqueCreateOrUpdate(e, 'Автор')));
        }
    }

    async getAll(req, res, next) {
        try {
            const authors = await prisma.authors.findMany({ orderBy: { AUTHOR_NAME: 'asc' } });
            return res.json(authors);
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
            if (!trimmed) return next(ApiError.badRequest('Имя автора не может быть пустым'));
            const dup = await prisma.authors.findFirst({
                where: { AUTHOR_NAME: trimmed, ID: { not: id } },
            });
            if (dup) return next(ApiError.badRequest('Автор с таким именем уже существует'));
            const author = await prisma.authors.update({
                where: { ID: id },
                data: { AUTHOR_NAME: trimmed },
            });
            return res.json(author);
        } catch (e) {
            next(ApiError.badRequest(messageForUniqueCreateOrUpdate(e, 'Автор')));
        }
    }

    async delete(req, res, next) {
        try {
            const id = parseInt(req.params.id, 10);
            if (!id) return next(ApiError.badRequest('Некорректный ID'));
            await prisma.authors.delete({ where: { ID: id } });
            return res.json({ message: 'Автор удалён', id });
        } catch (e) {
            next(ApiError.badRequest(e.message));
        }
    }
}

module.exports = new AuthorController();
