const fs = require('node:fs/promises');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { gunzip } = require('node:zlib');
const cheerio = require('cheerio');
const yauzl = require('yauzl');

const run = promisify(execFile);
const decompress = promisify(gunzip);
const staticDir = path.resolve(__dirname, '../static');
const maxFileSize = 50 * 1024 * 1024;
const maxEntrySize = 2 * 1024 * 1024;

function clean(text) {
    return text.replace(/\0/g, '').replace(/\s+/gu, ' ').trim();
}

function samplePositions(count) {
    return [...new Set([0, Math.floor((count - 1) / 2), count - 1])];
}

function sampleText(text, limit) {
    if (text.length <= limit) return text;
    const size = Math.floor((limit - 6) / 3);
    return samplePositions(text.length - size + 1)
        .map((start) => text.slice(start, start + size)).join(' … ');
}

function elements($, name) {
    return $('*').filter((_, node) => node.name.split(':').at(-1) === name);
}

async function entryBuffer(zip, entry, maxSize) {
    if (!entry || entry.uncompressedSize > maxSize) return Buffer.alloc(0);
    const stream = await zip.openReadStreamPromise(entry);
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    return Buffer.concat(chunks);
}

async function epubExcerpt(filePath, limit) {
    const zip = await yauzl.openPromise(filePath, { autoClose: false });
    try {
        if (zip.entryCount > 4096) throw new Error('Слишком много файлов в EPUB');
        const entries = new Map();
        for await (const entry of zip.eachEntry()) entries.set(entry.fileName, entry);

        const read = (name) => entryBuffer(zip, entries.get(name), maxEntrySize);

        const container = cheerio.loadBuffer(await read('META-INF/container.xml'), { xml: true });
        const packagePath = elements(container, 'rootfile').first().attr('full-path');
        if (!packagePath) return '';
        const pkg = cheerio.loadBuffer(await read(packagePath), { xml: true });
        const documents = new Map();
        elements(pkg, 'item').each((_, node) => {
            const item = pkg(node);
            if (!/^(application\/xhtml\+xml|text\/html)$/.test(item.attr('media-type') || '')) return;
            if ((item.attr('properties') || '').split(/\s+/).includes('nav')) return;
            const href = item.attr('href');
            if (!href || /^(?:\/|[\w+.-]+:)/.test(href)) return;
            const entryName = path.posix.join(path.posix.dirname(packagePath), decodeURIComponent(href.split(/[?#]/)[0]));
            documents.set(item.attr('id'), { entryName, xhtml: item.attr('media-type') === 'application/xhtml+xml' });
        });
        const spine = elements(pkg, 'itemref').toArray()
            .filter((node) => pkg(node).attr('linear') !== 'no')
            .map((node) => documents.get(pkg(node).attr('idref')))
            .filter(Boolean);
        if (!spine.length) return '';

        const sectionCount = Math.min(9, spine.length);
        const positions = Array.from({ length: sectionCount }, (_, index) => sectionCount === 1
            ? 0 : Math.round(index * (spine.length - 1) / (sectionCount - 1)));
        const sections = [];
        for (const index of positions) {
            const { entryName, xhtml } = spine[index];
            const $ = cheerio.loadBuffer(await read(entryName), { xml: xhtml, encoding: { defaultEncoding: 'UTF-8' } });
            $('script, style, nav, [hidden]').remove();
            $('p, div, section, li, br, h1, h2, h3, h4, h5, h6').after(' ');
            const text = clean(elements($, 'body').text());
            if (text) sections.push(text);
        }
        const substantial = sections.filter((text) => text.length >= 150);
        const selected = substantial.length ? substantial : sections;
        if (!selected.length) return '';
        const budget = Math.floor((limit - 2 * (selected.length - 1)) / selected.length);
        const samples = selected.map((text) => sampleText(text, budget));
        return samples.join('\n\n').slice(0, limit);
    } finally {
        zip.close();
    }
}

async function pdfExcerpt(filePath, limit) {
    const options = { timeout: 5000, maxBuffer: 512 * 1024, env: { ...process.env, LC_ALL: 'C' } };
    const { stdout: info } = await run('pdfinfo', [filePath], options);
    const pages = Number(info.match(/^Pages:\s+(\d+)/m)?.[1]);
    if (!pages) return '';

    const starts = [...new Set([1, Math.max(1, Math.floor((pages - 1) / 2)), Math.max(1, pages - 2)])];
    // Для коротких документов один проход покрывает все страницы без повторов.
    if (pages <= 9) starts.splice(0, starts.length, 1);
    const samples = [];
    for (const first of starts) {
        const last = pages <= 9 ? pages : Math.min(pages, first + 2);
        const { stdout } = await run('pdftotext', ['-f', String(first), '-l', String(last), '-enc', 'UTF-8', '-nopgbrk', filePath, '-'], options);
        const text = clean(stdout);
        if (text) samples.push(sampleText(text, Math.floor(limit / starts.length)));
    }
    return samples.join('\n\n').slice(0, limit);
}

async function fb2Excerpt(filePath, limit) {
    let buffer = await fs.readFile(filePath);
    if (buffer[0] === 80 && buffer[1] === 75) {
        const zip = await yauzl.openPromise(filePath, { autoClose: false });
        try {
            if (zip.entryCount > 4096) return '';
            for await (const entry of zip.eachEntry()) {
                if (!/\.fb2$/i.test(entry.fileName)) continue;
                buffer = await entryBuffer(zip, entry, maxFileSize);
                break;
            }
        } finally {
            zip.close();
        }
    } else if (buffer[0] === 31 && buffer[1] === 139) {
        buffer = await decompress(buffer, { maxOutputLength: maxFileSize });
    }
    const encoding = buffer.subarray(0, 200).toString('ascii').match(/encoding=["']([^"']+)/i)?.[1];
    const $ = cheerio.loadBuffer(buffer, { xml: true, encoding: { defaultEncoding: encoding || 'UTF-8' } });
    if (!elements($, 'FictionBook').length) return '';
    $('p, title, section, empty-line').after(' ');
    return sampleText(clean(elements($, 'body').text()), limit);
}

async function readBookExcerpt(fileName, limit) {
    if (!fileName || fileName !== path.basename(fileName)) return '';
    const extract = { '.epub': epubExcerpt, '.pdf': pdfExcerpt, '.fb2': fb2Excerpt }[path.extname(fileName).toLowerCase()];
    if (!extract) return '';
    const root = await fs.realpath(staticDir);
    const filePath = await fs.realpath(path.join(root, fileName));
    if (path.dirname(filePath) !== root) return '';
    const stat = await fs.stat(filePath);
    if (!stat.isFile() || stat.size > maxFileSize) return '';
    return extract(filePath, limit);
}

module.exports = { readBookExcerpt, epubExcerpt, pdfExcerpt };
