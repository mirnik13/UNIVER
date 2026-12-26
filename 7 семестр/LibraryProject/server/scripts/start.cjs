const { spawnSync } = require('child_process');
const path = require('path');
require('dotenv').config();
const prisma = require('../db');

(async () => {
    // Уникальный индекс добавляется без удаления существующих закладок.
    const tables = await prisma.$queryRaw`SHOW TABLES LIKE 'user_bookmarks'`;
    if (tables.length) {
        const duplicate = await prisma.$queryRaw`SELECT USERID, BOOKID FROM user_bookmarks GROUP BY USERID, BOOKID HAVING COUNT(*) > 1 LIMIT 1`;
        if (duplicate.length) throw new Error('В старой базе есть повторные закладки. Сначала объедините их после резервного копирования; данные автоматически не удаляются.');
        const indexes = await prisma.$queryRaw`SHOW INDEX FROM user_bookmarks WHERE Key_name = 'user_bookmarks_USERID_BOOKID_key'`;
        if (!indexes.length) await prisma.$executeRawUnsafe('ALTER TABLE user_bookmarks ADD UNIQUE INDEX user_bookmarks_USERID_BOOKID_key (USERID, BOOKID)');
    }
    await prisma.$disconnect();
    const result = spawnSync(process.execPath, [require.resolve('prisma/build/index.js'), 'db', 'push', '--skip-generate'], { stdio: 'inherit', cwd: path.resolve(__dirname, '..') });
    if (result.status !== 0) throw new Error('Схема базы не обновлена. Сервер не запущен.');
    await require('./seed-books.cjs')();
    require('../app');
})().catch(async e => { console.error(e.message); await prisma.$disconnect(); process.exit(1); });
