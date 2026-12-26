const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const ApiError = require('../error/ApiError');
const staticDir = path.resolve(__dirname, '../static');
function parseIds(raw, label) {
    if (raw === undefined) return undefined;
    let values;
    try { values = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { throw ApiError.badRequest(`Некорректный список: ${label}`); }
    if (!Array.isArray(values) || values.length > 100 || values.some(x => !Number.isSafeInteger(x) || x < 1)) throw ApiError.badRequest(`Некорректный список: ${label}`);
    return [...new Set(values)];
}
function validateUpload(file, cover = false) {
    if (!file) return null;
    if (Array.isArray(file) || !Buffer.isBuffer(file.data) || !file.size) throw ApiError.badRequest('Выберите один непустой файл');
    const ext = path.extname(file.name).toLowerCase(), b = file.data;
    const zip = b[0] === 80 && b[1] === 75 && b[2] === 3 && b[3] === 4;
    const jpg = b[0] === 255 && b[1] === 216 && b[2] === 255;
    const png = b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const webp = b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP';
    const head = b.subarray(0, 65536).toString('utf8').replace(/\0/g, '');
    const valid = cover
        ? ((['.jpg','.jpeg'].includes(ext) && jpg) || (ext === '.png' && png) || (ext === '.webp' && webp))
        : ((ext === '.pdf' && b.toString('ascii', 0, 5) === '%PDF-') || (ext === '.epub' && zip) || (ext === '.fb2' && (/<FictionBook\b/i.test(head) || zip || (b[0] === 31 && b[1] === 139))));
    if (!valid) throw ApiError.badRequest(cover ? 'Обложка: JPG, PNG или WebP с корректным содержимым' : 'Книга: EPUB, FB2 или PDF с корректным содержимым');
    return ext === '.jpeg' ? '.jpg' : ext;
}
async function saveUpload(file, ext) {
    if (!file) return null;
    await fs.mkdir(staticDir, { recursive: true });
    const name = randomUUID() + ext;
    await file.mv(path.join(staticDir, name));
    return name;
}
async function removeFile(name) {
    if (!name || path.basename(name) !== name) return;
    try { await fs.unlink(path.join(staticDir, name)); } catch (e) { if (e.code !== 'ENOENT') console.error('Не удалось удалить файл:', name, e.message); }
}
async function removeUnusedFile(name) {
    if (!name) return;
    const db = require('../db');
    try {
        const count = await db.books.count({ where: { OR: [{ BOOK_FILE: name }, { COVER_FILE: name }] } });
        if (!count) await removeFile(name);
    } catch (e) { console.error('Файл оставлен для последующей очистки:', name, e.message); }
}
module.exports = { parseIds, validateUpload, saveUpload, removeFile, removeUnusedFile };
