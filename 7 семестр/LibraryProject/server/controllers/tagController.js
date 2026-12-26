const ApiError = require('../error/ApiError');
const { PrismaClient } = require('@prisma/client');
const { messageForUniqueCreateOrUpdate } = require('../utils/handlePrismaUnique');
const prisma = new PrismaClient();

class TagController {
    async create(req, res, next) {
        try {
            const trimmed = String(req.body?.name ?? '').trim();
            if (!trimmed) return next(ApiError.badRequest('Введите название тега'));
            const exists = await prisma.tag.findFirst({ where: { TAG_NAME: trimmed } });
            if (exists) return next(ApiError.badRequest('Тег с таким названием уже существует'));
            const tag = await prisma.tag.create({ data: { TAG_NAME: trimmed } });
            return res.json(tag);
        } catch (e) {
            next(ApiError.badRequest(messageForUniqueCreateOrUpdate(e, 'Тег')));
        }
    }

    async getAll(req, res, next) {
        try {
            const tags = await prisma.tag.findMany({ orderBy: { TAG_NAME: 'asc' } });
            return res.json(tags);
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
            if (!trimmed) return next(ApiError.badRequest('Название тега не может быть пустым'));
            const dup = await prisma.tag.findFirst({
                where: { TAG_NAME: trimmed, ID: { not: id } },
            });
            if (dup) return next(ApiError.badRequest('Тег с таким названием уже существует'));
            const tag = await prisma.tag.update({
                where: { ID: id },
                data: { TAG_NAME: trimmed },
            });
            return res.json(tag);
        } catch (e) {
            next(ApiError.badRequest(messageForUniqueCreateOrUpdate(e, 'Тег')));
        }
    }

    async delete(req, res, next) {
        try {
            const id = parseInt(req.params.id, 10);
            if (!id) return next(ApiError.badRequest('Некорректный ID'));
            await prisma.tag.delete({ where: { ID: id } });
            return res.json({ message: 'Тег удалён', id });
        } catch (e) {
            next(ApiError.badRequest(e.message));
        }
    }
}

module.exports = new TagController();
