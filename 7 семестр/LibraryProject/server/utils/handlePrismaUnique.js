const { Prisma } = require('@prisma/client');

/**
 * Сообщение для клиента при нарушении уникальности или иной ошибке Prisma.
 * @param {unknown} e
 * @param {string} entityLabel — например «Тег», «Жанр», «Автор»
 */
function messageForUniqueCreateOrUpdate(e, entityLabel) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        return `${entityLabel} с таким названием уже существует`;
    }
    return e instanceof Error ? e.message : String(e);
}

module.exports = { messageForUniqueCreateOrUpdate };
