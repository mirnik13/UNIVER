/**
 * Копирует pdf.worker в public/ под фиксированным именем.
 * Иначе Vite кладёт worker в /assets/*.mjs — при 404 SPA (try_files → index.html)
 * браузер получает HTML вместо JS и падает с "Failed to fetch dynamically imported module".
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.join(__dirname, '..');
const src = path.join(clientRoot, 'node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.mjs');
const dest = path.join(clientRoot, 'public', 'pdf.worker.min.mjs');

if (!fs.existsSync(src)) {
  console.error('[copy-pdf-worker] Не найден:', src);
  process.exit(1);
}
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.copyFileSync(src, dest);
console.log('[copy-pdf-worker] →', path.relative(clientRoot, dest));
