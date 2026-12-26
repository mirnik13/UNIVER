const fs = require('fs/promises');
const path = require('path');
const prisma = require('../db');
module.exports = async function seedBooks() {
    const dir = process.env.BOOKS_DIR;
    if (!dir) return;
    const manifest = JSON.parse(await fs.readFile(path.join(dir, 'demo-manifest.json'), 'utf8'));
    const staticDir = path.resolve(__dirname, '../static');
    await fs.mkdir(staticDir, { recursive: true });
    for (const entry of manifest) {
        if (await prisma.books.findFirst({ where: { BOOK_NAME: entry.title } })) continue;
        if (path.basename(entry.file) !== entry.file || path.basename(entry.cover) !== entry.cover) throw new Error('Некорректный путь в каталоге книг');
        const fileName = 'demo-' + entry.file, coverName = 'demo-' + entry.cover;
        await fs.copyFile(path.join(dir, entry.file), path.join(staticDir, fileName));
        await fs.copyFile(path.join(dir, entry.cover), path.join(staticDir, coverName));
        await prisma.$transaction(async tx => {
            const author = await tx.authors.upsert({ where: { AUTHOR_NAME: entry.author }, update: {}, create: { AUTHOR_NAME: entry.author } });
            const genreName = entry.genre || 'Учебные издания';
            const genre = await tx.genre.upsert({ where: { GENRE_NAME: genreName }, update: {}, create: { GENRE_NAME: genreName } });
            await tx.books.create({ data: { BOOK_NAME: entry.title, BOOK_DESCRIPTION: entry.description, BOOK_FILE: fileName, COVER_FILE: coverName, book_author: { create: { AUTHORID: author.ID } }, book_genre: { create: { GENREID: genre.ID } } } });
        });
    }
};
