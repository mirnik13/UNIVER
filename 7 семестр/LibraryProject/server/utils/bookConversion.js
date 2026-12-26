const fs = require('node:fs/promises');
const { createReadStream, createWriteStream } = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { pipeline } = require('node:stream/promises');
const { createGunzip } = require('node:zlib');
const ApiError = require('../error/ApiError');

const convert = promisify(execFile);
let active = 0;

async function convertBook(source, format) {
    if (active >= 2) throw new ApiError(503, 'Конвертер занят. Попробуйте скачать книгу чуть позже.');
    active++;
    let folder;
    try {
        folder = await fs.mkdtemp(path.join(os.tmpdir(), 'library-book-'));
        const workerIdentity = process.getuid?.() === 0 ? { uid: 65534, gid: 65534 } : {};
        if (workerIdentity.uid !== undefined) await fs.chown(folder, workerIdentity.uid, workerIdentity.gid);
        const output = path.join(folder, `book.${format}`);
        let input = source;
        if (path.extname(source).toLowerCase() === '.fb2') {
            const file = await fs.open(source);
            const signature = Buffer.alloc(2);
            try { await file.read(signature); } finally { await file.close(); }
            if (signature[0] === 80 && signature[1] === 75) {
                input = path.join(folder, 'source.fbz');
                await fs.copyFile(source, input);
            } else if (signature[0] === 31 && signature[1] === 139) {
                input = path.join(folder, 'source.fb2');
                await pipeline(createReadStream(source), createGunzip(), limitUnpacked, createWriteStream(input));
            }
        }
        await convert('ebook-convert', [input, output], {
            cwd: folder,
            timeout: 45000,
            maxBuffer: 512 * 1024,
            ...workerIdentity,
            env: {
                PATH: process.env.PATH, HOME: folder, TMPDIR: folder, LANG: 'C.UTF-8',
                QT_QPA_PLATFORM: 'offscreen', QTWEBENGINE_DISABLE_SANDBOX: '1',
            },
        });
        const { size } = await fs.stat(output);
        if (!size || size > 100 * 1024 * 1024) throw new Error('Invalid conversion size');
        return { output, cleanup: () => removeTemp(folder) };
    } catch (error) {
        if (folder) await removeTemp(folder);
        if (error.code === 'ENOENT') throw new ApiError(503, 'Конвертер недоступен. Проверьте запуск серверного контейнера.');
        throw new ApiError(422, 'Не удалось преобразовать книгу в этот формат. Можно скачать исходный файл.');
    } finally {
        active--;
    }
}

async function* limitUnpacked(chunks) {
    let size = 0;
    for await (const chunk of chunks) {
        size += chunk.length;
        if (size > 50 * 1024 * 1024) throw new Error('FB2 is too large');
        yield chunk;
    }
}

async function removeTemp(folder) {
    await fs.rm(folder, { recursive: true, force: true }).catch(() => {});
}

module.exports = convertBook;
