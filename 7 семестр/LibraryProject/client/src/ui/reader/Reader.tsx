import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Settings,
  Moon,
  Sun,
  Coffee,
  Minus,
  Plus,
} from 'lucide-react';
import type { Book } from '../../types/book';
import { motion, AnimatePresence } from 'motion/react';
import ePub from 'epubjs';
import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { gunzipSync, unzipSync } from 'fflate';
import { getApiBase } from '../../utils/apiBase';
import { fetchBookmarkForBook } from '../../http/bookmarkAPI';
import ScrollingPdf from './ScrollingPdf';

/** Файл копируется в public/ скриптом `scripts/copy-pdf-worker.mjs` (до dev/build). */
pdfjsLib.GlobalWorkerOptions.workerSrc = `${import.meta.env.BASE_URL}pdf.worker.min.mjs`;

type ReaderProps = {
  book: Book;
  bookId?: number;
  fileUrl: string;
  fileFormat?: string;
  onBack: () => void;
};

type Theme = 'light' | 'sepia' | 'dark';
type ReadingMode = 'pages' | 'scroll';
const preferencesKey = 'library.reader.preferences';

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(preferencesKey) || '{}');
    const theme: Theme = saved.theme === 'dark' || saved.theme === 'sepia' ? saved.theme : 'light';
    const mode: ReadingMode = saved.mode === 'scroll' ? 'scroll' : 'pages';
    const fontSize = Number.isFinite(saved.fontSize) ? Math.min(32, Math.max(14, saved.fontSize)) : 18;
    return { theme, mode, fontSize };
  } catch {
    return { theme: 'light' as const, mode: 'pages' as const, fontSize: 18 };
  }
}

function applyEpubStyle(rendition: ReturnType<ReturnType<typeof ePub>['renderTo']>, theme: Theme, fontSize: number) {
  const colors = {
    light: { background: '#fdfaf6', color: '#1c1917' },
    sepia: { background: '#f4ecd8', color: '#493b2c' },
    dark: { background: '#1c1917', color: '#e7e5e4' },
  }[theme];
  rendition.themes.default({ body: colors });
  rendition.themes.override('color', colors.color, true);
  rendition.themes.fontSize(`${fontSize}px`);
}

function extensionFromUrl(url: string) {
  const clean = url.split('?')[0];
  const m = clean.match(/\.([^.]+)$/i);
  return (m?.[1] || '').toLowerCase();
}

function toAbsoluteUrl(url: string) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${window.location.origin}${path}`;
}

/** Читаем только текстовые секции FB2, без служебных полей и base64 изображений. */
function stripFb2Xml(raw: string) {
  const xml = new DOMParser().parseFromString(raw, 'application/xml');
  if (xml.querySelector('parsererror') || xml.documentElement.localName !== 'FictionBook') throw new Error('Файл FB2 повреждён или имеет неверный формат XML');
  const bodies = Array.from(xml.getElementsByTagNameNS('*', 'body'));
  if (!bodies.length) throw new Error('В FB2 отсутствует текст книги');
  return bodies.map(body => {
    const paragraphs = Array.from(body.getElementsByTagNameNS('*', '*')).filter(el => ['p', 'v', 'subtitle'].includes(el.localName));
    return paragraphs.length ? paragraphs.map(p => p.textContent?.trim() || '').filter(Boolean).join('\n\n') : body.textContent || '';
  }).join('\n\n');
}

/** Первые байты как Latin-1, чтобы не испортить cp1251 при поиске encoding= в заголовке XML. */
function bytesHeadAsLatin1(bytes: Uint8Array, maxLen: number): string {
  const n = Math.min(maxLen, bytes.length);
  let s = '';
  for (let i = 0; i < n; i++) s += String.fromCharCode(bytes[i]);
  return s;
}

function stripLeadingUtf8Bom(bytes: Uint8Array): number {
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return 3;
  return 0;
}

function parseXmlDeclaredEncoding(bytes: Uint8Array, start: number): string | null {
  const tail = bytes.subarray(start);
  const head = bytesHeadAsLatin1(tail, 4096);
  const m = head.match(/<\?xml\b[^>]*?\bencoding\s*=\s*(["'])([^"']*)\1/i);
  if (m?.[2]?.trim()) return m[2].trim();
  const loose = head.match(/\bencoding\s*=\s*["']?\s*([\w.+\-]+)/i);
  if (loose?.[1]?.trim()) return loose[1].trim();
  return null;
}

/** Имена из FB2 → метки TextDecoder (WHATWG). */
function normalizeXmlEncodingLabel(raw: string): string {
  const x = raw.replace(/^\s+|\s+$/g, '').toLowerCase();
  const map: Record<string, string> = {
    utf8: 'utf-8',
    'utf-8': 'utf-8',
    'windows-1251': 'windows-1251',
    'win-1251': 'windows-1251',
    cp1251: 'windows-1251',
    'cp-1251': 'windows-1251',
    'x-cp1251': 'windows-1251',
    'ibm866': 'ibm866',
    cp866: 'ibm866',
    'koi8-r': 'koi8-r',
    koi8_r: 'koi8-r',
    'iso-8859-5': 'iso-8859-5',
    'iso8859-5': 'iso-8859-5',
    'iso-8859-1': 'iso-8859-1',
    latin1: 'iso-8859-1',
    'windows-1252': 'windows-1252',
  };
  return map[x] || x;
}

/**
 * FB2 — XML; в файле часто указано encoding="windows-1251". fetch().text() всегда трактует как UTF-8 → «кракозябры».
 */
function decodeFb2ArrayBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 255 && bytes[1] === 254) return new TextDecoder('utf-16le').decode(buffer);
  if (bytes[0] === 254 && bytes[1] === 255) return new TextDecoder('utf-16be').decode(buffer);
  const bomOff = stripLeadingUtf8Bom(bytes);
  const declared = parseXmlDeclaredEncoding(bytes, bomOff);

  const slice = buffer.byteLength > bomOff ? buffer.slice(bomOff) : buffer;

  if (declared) {
    const label = normalizeXmlEncodingLabel(declared);
    try {
      return new TextDecoder(label, { fatal: false }).decode(slice);
    } catch {
      /* неизвестная метка — ниже эвристика */
    }
  }

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(slice);
  } catch {
    for (const fb of ['windows-1251', 'koi8-r', 'ibm866', 'iso-8859-5']) {
      try {
        return new TextDecoder(fb, { fatal: false }).decode(slice);
      } catch {
        /* next */
      }
    }
    return new TextDecoder('utf-8', { fatal: false }).decode(slice);
  }
}

/** Сигнатура локального заголовка ZIP (часто «.fb2» с каталогов — архив с XML внутри). */
function isZipMagic(u8: Uint8Array): boolean {
  return u8.length >= 4 && u8[0] === 0x50 && u8[1] === 0x4b && u8[2] === 0x03 && u8[3] === 0x04;
}

function isGzipMagic(u8: Uint8Array): boolean {
  return u8.length >= 2 && u8[0] === 0x1f && u8[1] === 0x8b;
}

function hasFictionBookRoot(u8: Uint8Array): boolean {
  const head = bytesHeadAsLatin1(u8, Math.min(16384, u8.length)).toLowerCase();
  return /<fictionbook\b/i.test(head);
}

/** Многие «.fb2» с каталогов — это ZIP с одним FictionBook внутри. */
function extractFb2PayloadFromZip(buffer: ArrayBuffer): Uint8Array {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(new Uint8Array(buffer));
  } catch {
    throw new Error('Не удалось открыть ZIP. Файл повреждён или зашифрован.');
  }
  const names = Object.keys(files).filter((n) => n.length > 0 && !n.endsWith('/'));
  if (names.length === 0) throw new Error('Архив пустой.');

  const byFb2 = names.filter((n) => /\.fb2$/i.test(n));
  if (byFb2.length) {
    byFb2.sort((a, b) => files[b].byteLength - files[a].byteLength);
    return files[byFb2[0]];
  }

  const withFiction = names.filter((n) => hasFictionBookRoot(files[n]));
  if (withFiction.length === 1) return files[withFiction[0]];
  if (withFiction.length > 1) {
    withFiction.sort((a, b) => files[b].byteLength - files[a].byteLength);
    return files[withFiction[0]];
  }

  if (names.length === 1 && files[names[0]].byteLength > 400) return files[names[0]];

  throw new Error(
    'Внутри ZIP не найден файл .fb2 и не распознан корень FictionBook. Добавьте в архив один .fb2.',
  );
}

/** ZIP-«fb2», gzip .fb2.gz или сырой XML. */
function unwrapFb2Binary(buffer: ArrayBuffer): ArrayBuffer {
  const u8 = new Uint8Array(buffer);
  if (isGzipMagic(u8)) {
    try {
      const out = gunzipSync(u8);
      return out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
    } catch {
      throw new Error('Не удалось распаковать gzip.');
    }
  }
  if (isZipMagic(u8)) {
    const inner = extractFb2PayloadFromZip(buffer);
    return inner.buffer.slice(inner.byteOffset, inner.byteOffset + inner.byteLength);
  }
  return buffer;
}

function readAuthHeaders(): Record<string, string> | null {
  const token = localStorage.getItem('token');
  if (!token) return null;
  return { Authorization: `Bearer ${token}` };
}

function parseEpubCfi(marks: string | null): string | null {
  if (!marks) return null;
  try {
    const o = JSON.parse(marks) as { t?: string; cfi?: string };
    if (o?.t === 'epub' && typeof o.cfi === 'string' && o.cfi.length > 0) return o.cfi;
  } catch {
    /* ignore */
  }
  return null;
}

function parseFb2Anchor(marks: string | null): number | null {
  try {
    const saved = JSON.parse(marks || '{}');
    return saved?.t === 'fb2' && Number.isInteger(saved.paragraph) && saved.paragraph >= 0 ? saved.paragraph : null;
  } catch { return null; }
}

function paragraphAt(inner: HTMLDivElement, offset: number) {
  let low = 0;
  let high = Math.max(0, inner.children.length - 1);
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if ((inner.children[mid] as HTMLElement).offsetTop <= offset + 12) low = mid;
    else high = mid - 1;
  }
  return low;
}

/** Номер страницы с 0; поддержка старых закладок только с прокруткой (y) — с 1-й страницы. */
function parsePagedMark(marks: string | null, type: 'fb2' | 'pdf'): number | null {
  if (!marks) return null;
  try {
    const o = JSON.parse(marks) as { t?: string; page?: number; y?: number };
    if (o?.t !== type) return null;
    if (typeof o.page === 'number' && o.page >= 0 && Number.isFinite(o.page)) return Math.floor(o.page);
    if (typeof o.y === 'number') return 0;
  } catch {
    /* ignore */
  }
  return null;
}

function useDebouncedProgressSave(bookId: number | undefined, delayMs: number) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<string | null>(null);
  const writesRef = useRef<Promise<void>>(Promise.resolve());

  const write = useCallback((payload: string) => {
    if (bookId == null) return;
    writesRef.current = writesRef.current.then(async () => {
      await fetch(`${getApiBase().replace(/\/$/, '')}/bookmarks/progress`, {
        method: 'PATCH', headers: { ...readAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, marks: payload }), keepalive: true,
        signal: AbortSignal.timeout(2500),
      });
    }).catch(() => {});
  }, [bookId]);

  const schedule = useCallback(
    (marksJson: string) => {
      if (bookId == null) return;
      pendingRef.current = marksJson;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        const payload = pendingRef.current;
        pendingRef.current = null;
        if (payload) write(payload);
      }, delayMs);
    },
    [bookId, delayMs, write],
  );

  const flush = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const payload = pendingRef.current;
    pendingRef.current = null;
    if (payload) write(payload);
    return writesRef.current;
  }, [write]);

  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => { window.removeEventListener('pagehide', flush); flush(); };
  }, [flush]);

  return { schedule, flush };
}

export default function Reader({ book, bookId, fileUrl, fileFormat, onBack }: ReaderProps) {
  const [fontSize, setFontSize] = useState(() => readPreferences().fontSize);
  const [theme, setTheme] = useState<Theme>(() => readPreferences().theme);
  const [mode, setMode] = useState<ReadingMode>(() => readPreferences().mode);
  const styleRef = useRef({ theme, fontSize });
  styleRef.current = { theme, fontSize };
  const [showSettings, setShowSettings] = useState(false);
  const [closing, setClosing] = useState(false);
  const [fb2Text, setFb2Text] = useState<string | null>(null);
  const [epubBuffer, setEpubBuffer] = useState<ArrayBuffer | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pdfPageIndex, setPdfPageIndex] = useState(0);
  const [pdfNumPages, setPdfNumPages] = useState(0);
  const [pdfResizeTick, setPdfResizeTick] = useState(0);
  const [fb2ResizeTick, setFb2ResizeTick] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [resumeReady, setResumeReady] = useState(() => bookId == null);
  const [savedMarks, setSavedMarks] = useState<string | null>(null);
  const epubHostRef = useRef<HTMLDivElement>(null);
  const epubCfiRef = useRef<string | null>(null);
  const renditionRef = useRef<ReturnType<ReturnType<typeof ePub>['renderTo']> | null>(null);
  const fb2ViewportRef = useRef<HTMLDivElement>(null);
  const fb2InnerRef = useRef<HTMLDivElement>(null);
  const fb2SavedAppliedRef = useRef(false);
  const fb2AnchorRef = useRef<number | null>(null);
  const fb2ModeRef = useRef(mode);
  const [fb2PageIndex, setFb2PageIndex] = useState(0);
  const [fb2PageCount, setFb2PageCount] = useState(1);
  const [fb2ViewportHeight, setFb2ViewportHeight] = useState(0);
  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const pdfWrapRef = useRef<HTMLDivElement>(null);
  const { schedule: scheduleProgressSave, flush: flushProgressSave } = useDebouncedProgressSave(
    bookId,
    650,
  );

  const ext = (
    fileFormat?.replace(/^\./, '').toLowerCase().trim() ||
    (fileUrl ? extensionFromUrl(fileUrl) : '')
  ).toLowerCase();
  const absUrl = fileUrl ? toAbsoluteUrl(fileUrl) : '';

  const fb2Paras = useMemo(() => {
    if (!fb2Text) return [];
    return fb2Text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  }, [fb2Text]);

  const fb2Paragraphs = useMemo(() => fb2Paras.map((para, i) => (
    <p key={i} className="mb-6">
      {para}
    </p>
  )), [fb2Paras]);

  useEffect(() => {
    if (bookId == null) {
      setResumeReady(true);
      setSavedMarks(null);
      return undefined;
    }
    setResumeReady(false);
    let cancelled = false;
    fetchBookmarkForBook(bookId)
      .then((row: { MARKS?: string | null } | null) => {
        if (!cancelled) {
          setSavedMarks(row?.MARKS ?? null);
          setResumeReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSavedMarks(null);
          setResumeReady(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [bookId]);

  useEffect(() => {
    fb2SavedAppliedRef.current = false;
    setFb2PageIndex(0);
    setFb2PageCount(1);
  }, [fb2Text]);

  useEffect(() => {
    try { localStorage.setItem(preferencesKey, JSON.stringify({ theme, mode, fontSize })); } catch { /* Хранилище недоступно. */ }
    if (renditionRef.current) applyEpubStyle(renditionRef.current, theme, fontSize);
  }, [theme, mode, fontSize]);

  useEffect(() => {
    if (!resumeReady || ext === 'pdf') return;
    setLoadError(null);
    setFb2Text(null);
    setEpubBuffer(null);
    epubCfiRef.current = null;
    const headers = readAuthHeaders();
    if (!absUrl || !headers) {
      setLoadError('Войдите в аккаунт и убедитесь, что у книги есть файл.');
      return;
    }
    if (ext !== 'fb2' && ext !== 'epub') return;
    const request = new AbortController();
    fetch(absUrl, { headers, signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Не удалось загрузить файл книги');
        return response.arrayBuffer();
      })
      .then((buffer) => {
        if (request.signal.aborted) return;
        if (ext === 'epub') setEpubBuffer(buffer);
        else {
          const text = stripFb2Xml(decodeFb2ArrayBuffer(unwrapFb2Binary(buffer)));
          if (!text.trim()) throw new Error('В FB2 не найден текст');
          setFb2Text(text);
        }
      })
      .catch((error: unknown) => {
        if (!request.signal.aborted) setLoadError(error instanceof Error ? error.message : 'Ошибка загрузки книги');
      });
    return () => request.abort();
  }, [absUrl, ext, resumeReady]);

  useEffect(() => {
    const host = epubHostRef.current;
    if (ext !== 'epub' || !epubBuffer || !resumeReady || !host) return;
    setLoadError(null);
    const epubBook = ePub(epubBuffer);
    const rendition = epubBook.renderTo(host, {
      width: '100%',
      height: '75vh',
      spread: 'none',
      flow: mode === 'scroll' ? 'scrolled-continuous' : 'paginated',
      manager: mode === 'scroll' ? 'continuous' : 'default',
    });
    let active = true;
    renditionRef.current = rendition;
    applyEpubStyle(rendition, styleRef.current.theme, styleRef.current.fontSize);
    const relocated = (...args: unknown[]) => {
      if (!active) return;
      const location = args[0] as { start?: { cfi?: string } };
      if (!location?.start?.cfi) return;
      epubCfiRef.current = location.start.cfi;
      if (bookId != null) scheduleProgressSave(JSON.stringify({ t: 'epub', cfi: location.start.cfi }));
    };
    rendition.on('relocated', relocated);
    rendition.display(epubCfiRef.current || parseEpubCfi(savedMarks) || undefined)
      .catch(() => active ? rendition.display() : undefined)
      .catch(() => { if (active) setLoadError('Не удалось открыть EPUB'); });
    return () => {
      active = false;
      rendition.off('relocated', relocated);
      epubBook.destroy();
      renditionRef.current = null;
      host.replaceChildren();
    };
  }, [ext, epubBuffer, resumeReady, savedMarks, bookId, mode, scheduleProgressSave]);

  useEffect(() => {
    if (ext !== 'pdf' || !absUrl || !resumeReady) return;
    setLoadError(null);
    const headers = readAuthHeaders();
    if (!headers) { setLoadError('Войдите в аккаунт, чтобы читать PDF.'); return; }
    let active = true;
    const task = pdfjsLib.getDocument({
      url: absUrl, httpHeaders: headers, disableStream: true, disableAutoFetch: true, verbosity: 0,
    });
    task.promise.then((pdf) => {
      if (!active) return;
      const saved = parsePagedMark(savedMarks, 'pdf') ?? 0;
      setPdfDoc(pdf);
      setPdfNumPages(pdf.numPages);
      setPdfPageIndex(Math.min(saved, Math.max(0, pdf.numPages - 1)));
    }).catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : 'Не удалось открыть PDF');
    });
    return () => {
      active = false;
      void task.destroy().catch(() => {});
      setPdfDoc(null);
      setPdfNumPages(0);
    };
  }, [ext, absUrl, resumeReady, savedMarks]);

  useLayoutEffect(() => {
    if (ext !== 'fb2' || fb2Paras.length === 0) return;
    const vp = fb2ViewportRef.current;
    const inner = fb2InnerRef.current;
    if (!vp || !inner) return;
    const H = vp.clientHeight;
    if (H < 48) {
      const id = window.setTimeout(() => setFb2ResizeTick((t) => t + 1), 120);
      return () => clearTimeout(id);
    }
    setFb2ViewportHeight(H);
    const total = inner.scrollHeight;
    const count = Math.max(1, Math.ceil(total / H));
    setFb2PageCount(count);
    const firstLayout = !fb2SavedAppliedRef.current;
    if (firstLayout || fb2ModeRef.current !== mode) {
      fb2ModeRef.current = mode;
      fb2SavedAppliedRef.current = true;
      const anchor = firstLayout ? parseFb2Anchor(savedMarks) : fb2AnchorRef.current;
      const paragraph = anchor == null ? null : inner.children[anchor] as HTMLElement | undefined;
      const previous = firstLayout ? (parsePagedMark(savedMarks, 'fb2') ?? 0) : fb2PageIndex;
      const offset = paragraph?.offsetTop ?? Math.min(previous, count - 1) * H;
      if (mode === 'scroll') vp.scrollTop = offset;
      setFb2PageIndex(Math.min(Math.floor(offset / H), count - 1));
    } else {
      setFb2PageIndex((p) => Math.min(p, count - 1));
    }
  }, [ext, fb2Paras, fontSize, theme, savedMarks, fb2Text, fb2ResizeTick, mode, fb2PageIndex]);

  useEffect(() => {
    if (ext !== 'fb2' || !fb2Paras.length) return undefined;
    const vp = fb2ViewportRef.current;
    const inner = fb2InnerRef.current;
    if (!vp) return undefined;
    const ro = new ResizeObserver(() => setFb2ResizeTick((t) => t + 1));
    ro.observe(vp);
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [ext, fb2Paras.length, fb2Text]);

  useEffect(() => {
    if (ext !== 'fb2' || !fb2Paras.length) return undefined;
    if (typeof document === 'undefined' || !document.fonts?.ready) return undefined;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setFb2ResizeTick((t) => t + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [ext, fb2Paras.length, fb2Text]);

  useEffect(() => {
    const onResize = () => {
      setPdfResizeTick((x) => x + 1);
      setFb2ResizeTick((x) => x + 1);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (ext !== 'pdf' || !pdfDoc || mode !== 'pages') return undefined;
    let cancelled = false;
    let rendering: { cancel: () => void } | undefined;
    const pageNum = pdfPageIndex + 1;
    (async () => {
      try {
        const page = await pdfDoc.getPage(pageNum);
        if (cancelled) return;
        const canvas = pdfCanvasRef.current;
        const wrap = pdfWrapRef.current;
        if (!canvas || !wrap) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const baseVp = page.getViewport({ scale: 1 });
        const cssW = Math.max(wrap.clientWidth || 0, 280);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const scale = (cssW / baseVp.width) * dpr;
        const viewport = page.getViewport({ scale });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = `${viewport.width / dpr}px`;
        canvas.style.height = `${viewport.height / dpr}px`;
        const task = page.render({ canvasContext: ctx, viewport });
        rendering = task;
        await task.promise;
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
      rendering?.cancel();
    };
  }, [ext, pdfDoc, pdfPageIndex, pdfResizeTick, mode]);

  useEffect(() => {
    if (bookId == null || !resumeReady) return;
    if (ext === 'fb2' && fb2Text && mode === 'pages' && fb2ViewportHeight > 0 && fb2InnerRef.current) {
      const paragraph = paragraphAt(fb2InnerRef.current, fb2PageIndex * fb2ViewportHeight);
      fb2AnchorRef.current = paragraph;
      scheduleProgressSave(JSON.stringify({ t: 'fb2', page: fb2PageIndex, paragraph }));
    }
    if (ext === 'pdf' && pdfDoc && pdfNumPages > 0) scheduleProgressSave(JSON.stringify({ t: 'pdf', page: pdfPageIndex }));
  }, [bookId, ext, resumeReady, fb2Text, fb2PageIndex, fb2ViewportHeight, mode, pdfDoc, pdfNumPages, pdfPageIndex, scheduleProgressSave]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (mode !== 'pages' || showSettings || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, select, textarea, [contenteditable]')) return;
      if (ext === 'fb2' && fb2PageCount > 0) {
        e.preventDefault();
        if (e.key === 'ArrowLeft') setFb2PageIndex((p) => Math.max(0, p - 1));
        else setFb2PageIndex((p) => Math.min(fb2PageCount - 1, p + 1));
      }
      if (ext === 'pdf' && pdfNumPages > 0) {
        e.preventDefault();
        if (e.key === 'ArrowLeft') setPdfPageIndex((p) => Math.max(0, p - 1));
        else setPdfPageIndex((p) => Math.min(pdfNumPages - 1, p + 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ext, fb2PageCount, pdfNumPages, mode, showSettings]);

  const scrollMode = mode === 'scroll';
  const pdfTone = theme === 'dark' ? 'invert-[0.88] hue-rotate-180' : theme === 'sepia' ? 'sepia-[0.35]' : '';
  const getThemeColors = () => {
    switch (theme) {
      case 'sepia':
        return 'bg-sepia-bg text-sepia-text';
      case 'dark':
        return 'bg-stone-900 text-stone-300';
      default:
        return 'bg-[#fdfaf6] text-stone-900';
    }
  };

  const epubNext = () => {
    try {
      renditionRef.current?.next();
    } catch (_) {
      /* ignore */
    }
  };
  const epubPrev = () => {
    try {
      renditionRef.current?.prev();
    } catch (_) {
      /* ignore */
    }
  };

  const handleBack = async () => {
    if (closing) return;
    setClosing(true);
    if (ext === 'fb2' && fb2Text && fb2InnerRef.current) {
      const offset = scrollMode ? (fb2ViewportRef.current?.scrollTop ?? 0) : fb2PageIndex * fb2ViewportHeight;
      const paragraph = paragraphAt(fb2InnerRef.current, offset);
      scheduleProgressSave(JSON.stringify({ t: 'fb2', page: fb2PageIndex, paragraph }));
    }
    if (ext === 'pdf' && pdfDoc) scheduleProgressSave(JSON.stringify({ t: 'pdf', page: pdfPageIndex }));
    await flushProgressSave();
    onBack();
  };

  const waitingResume = bookId != null && !resumeReady;

  return (
    <div className={`min-h-screen transition-colors duration-500 font-serif ${getThemeColors()}`}>
      <header
        className={`fixed top-0 left-0 right-0 h-16 flex items-center px-6 z-50 border-b transition-colors duration-500 ${
          theme === 'dark'
            ? 'bg-stone-900/80 border-stone-800'
            : theme === 'sepia'
              ? 'bg-sepia-bg/80 border-sepia-text/10'
              : 'bg-[#fdfaf6]/80 border-stone-200'
        } backdrop-blur-md`}
      >
        <div className="flex items-center gap-4 w-full max-w-5xl mx-auto">
          <button
            type="button"
            onClick={handleBack}
            disabled={closing}
            aria-label="Закрыть читалку"
            className="p-2 hover:bg-black/5 rounded-full transition-colors border-0 cursor-pointer bg-transparent"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 text-center font-sans">
            <h1 className="text-sm font-bold truncate max-w-[200px] sm:max-w-xs mx-auto">{book.title}</h1>
            <p className="text-[10px] text-stone-500 uppercase tracking-wider mt-0.5">
              {ext === 'pdf' ? 'PDF' : ext === 'epub' ? 'EPUB' : ext === 'fb2' ? 'FB2' : ext || 'файл'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            aria-label="Настройки чтения"
            className={`p-2 rounded-full transition-colors border-0 cursor-pointer ${
              showSettings ? 'bg-primary-600 text-white' : 'hover:bg-black/5 bg-transparent'
            }`}
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      <main className="pt-20 pb-28 px-4 sm:px-6 max-w-5xl mx-auto min-h-screen">
        {waitingResume ? (
          <p className="text-center text-stone-500 mt-16 font-sans text-sm">Загрузка позиции чтения…</p>
        ) : loadError ? (
          <p className="text-center text-red-700 mt-16 font-sans text-sm">{loadError}</p>
        ) : ext === 'pdf' && pdfDoc && scrollMode ? (
          <ScrollingPdf pdf={pdfDoc} page={pdfPageIndex} onPageChange={setPdfPageIndex} tone={pdfTone} />
        ) : ext === 'pdf' && pdfDoc ? (
          <div
            ref={pdfWrapRef}
            className={`w-full rounded-xl border border-stone-200 bg-white overflow-hidden shadow-sm flex justify-center py-4 ${pdfTone}`}
          >
            <canvas ref={pdfCanvasRef} className="max-w-full h-auto" />
          </div>
        ) : ext === 'pdf' ? (
          <p className="text-center text-stone-500 mt-16 font-sans">Загрузка PDF…</p>
        ) : ext === 'epub' ? (
          <div ref={epubHostRef} className="w-full rounded-xl border border-stone-200 overflow-hidden shadow-sm">
            {!epubBuffer && <p className="p-6 text-center font-sans">Загрузка EPUB…</p>}
          </div>
        ) : ext === 'fb2' && fb2Paras.length > 0 ? (
          <div
            ref={fb2ViewportRef}
            tabIndex={scrollMode ? 0 : undefined}
            aria-label={scrollMode ? 'Прокрутка FB2' : undefined}
            onScroll={(event) => {
              if (!scrollMode) return;
              const node = event.currentTarget;
              const page = Math.floor(node.scrollTop / Math.max(node.clientHeight, 1));
              if (fb2InnerRef.current) {
                const paragraph = paragraphAt(fb2InnerRef.current, node.scrollTop);
                fb2AnchorRef.current = paragraph;
                scheduleProgressSave(JSON.stringify({ t: 'fb2', page, paragraph }));
              }
              setFb2PageIndex(page);
            }}
            className={`relative z-0 w-full max-w-3xl mx-auto rounded-xl border border-stone-200 shadow-sm h-[calc(100dvh-10.5rem)] touch-pan-y ${scrollMode ? 'overflow-y-auto' : 'overflow-hidden'}`}
          >
            <div
              ref={fb2InnerRef}
              style={{
                fontSize: `${fontSize}px`,
                lineHeight: 1.8,
                padding: '1rem 1.25rem 2rem',
                transform: scrollMode ? undefined : `translate3d(0, -${fb2ViewportHeight > 0 ? fb2PageIndex * fb2ViewportHeight : 0}px, 0)`,
                transition: scrollMode ? undefined : 'transform 0.2s ease-in-out',
              }}
              className="selection:bg-primary-200/30 selection:text-primary-900"
            >
              {fb2Paragraphs}
            </div>
          </div>
        ) : ext === 'fb2' ? (
          <p className="text-center text-stone-500 mt-16 font-sans">Загрузка текста…</p>
        ) : (
          <p className="text-center text-stone-600 mt-16 font-sans text-sm">
            Встроенный просмотр для формата «{ext || 'неизвестно'}» не настроен. Используйте ссылку «Скачать» на странице книги.
          </p>
        )}
      </main>

      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-20 right-4 sm:right-12 p-5 rounded-2xl shadow-2xl border z-50 w-64 max-h-[calc(100dvh-10rem)] overflow-y-auto ${
              theme === 'dark'
                ? 'bg-stone-800 border-stone-700 text-white'
                : 'bg-white border-stone-100 text-stone-900'
            }`}
          >
            <div className="space-y-6">
              <label className="block text-sm font-semibold">Режим чтения
                <select value={mode} onChange={(event) => setMode(event.target.value === 'scroll' ? 'scroll' : 'pages')} className="mt-2 block w-full rounded-lg border border-stone-300 bg-white p-2 text-stone-900">
                  <option value="pages">Перелистывание</option>
                  <option value="scroll">Непрерывная прокрутка</option>
                </select>
              </label>
              {ext !== 'pdf' && <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-stone-400">Размер шрифта</p>
                <div className="flex items-center justify-between bg-black/5 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setFontSize(Math.max(14, fontSize - 2))}
                    className="p-2 hover:bg-white rounded-lg transition-all active:scale-95 shadow-sm border-0 cursor-pointer bg-transparent"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="font-sans font-bold">{fontSize}px</span>
                  <button
                    type="button"
                    onClick={() => setFontSize(Math.min(32, fontSize + 2))}
                    className="p-2 hover:bg-white rounded-lg transition-all active:scale-95 shadow-sm border-0 cursor-pointer bg-transparent"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>}

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-stone-400">Тема</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    aria-pressed={theme === 'light'}
                    className={`flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all cursor-pointer ${
                      theme === 'light' ? 'border-primary-600 bg-accent-50' : 'border-transparent bg-stone-50'
                    }`}
                  >
                    <Sun size={18} className="text-amber-500" />
                    <span className="text-[10px] font-bold">Светлая</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('sepia')}
                    aria-pressed={theme === 'sepia'}
                    className={`flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all cursor-pointer ${
                      theme === 'sepia' ? 'border-primary-600 bg-sepia-bg' : 'border-transparent bg-sepia-bg/50'
                    }`}
                  >
                    <Coffee size={18} className="text-sepia-text" />
                    <span className="text-[10px] font-bold">Сепия</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    aria-pressed={theme === 'dark'}
                    className={`flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all cursor-pointer ${
                      theme === 'dark' ? 'border-primary-600 bg-stone-700' : 'border-transparent bg-stone-700/50'
                    }`}
                  >
                    <Moon size={18} className="text-primary-400" />
                    <span className="text-[10px] font-bold">Темная</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`fixed bottom-0 left-0 right-0 z-[100] flex h-16 items-center justify-center px-6 border-t transition-colors duration-500 pointer-events-auto ${
          theme === 'dark'
            ? 'bg-stone-900/80 border-stone-800'
            : theme === 'sepia'
              ? 'bg-sepia-bg/80 border-sepia-text/10'
              : 'bg-[#fdfaf6]/80 border-stone-200'
        } backdrop-blur-md font-sans`}
      >
        {scrollMode ? (
          <span className="text-sm font-medium">{ext === 'pdf' && pdfNumPages > 0 ? `Страница ${pdfPageIndex + 1} из ${pdfNumPages}` : 'Непрерывная прокрутка'}</span>
        ) : ext === 'epub' ? (
          <div className="flex items-center gap-6 max-w-md w-full justify-center">
            <button
              type="button"
              onClick={epubPrev}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-black/5 border-0 cursor-pointer bg-transparent font-bold"
            >
              <ChevronLeft size={20} />
              Назад
            </button>
            <button
              type="button"
              onClick={epubNext}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-black/5 border-0 cursor-pointer bg-transparent font-bold"
            >
              Вперёд
              <ChevronRight size={20} />
            </button>
          </div>
        ) : ext === 'fb2' && fb2Paras.length > 0 ? (
          <div className="flex items-center gap-4 max-w-lg w-full justify-center flex-wrap">
            <button
              type="button"
              onClick={() => setFb2PageIndex((p) => Math.max(0, p - 1))}
              disabled={fb2PageIndex <= 0}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-black/5 border-0 cursor-pointer bg-transparent font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={20} />
              Стр. назад
            </button>
            <span className="text-sm font-medium tabular-nums min-w-[8rem] text-center">
              {fb2PageIndex + 1} / {fb2PageCount}
            </span>
            <button
              type="button"
              onClick={() => setFb2PageIndex((p) => Math.min(fb2PageCount - 1, p + 1))}
              disabled={fb2PageIndex >= fb2PageCount - 1}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-black/5 border-0 cursor-pointer bg-transparent font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Стр. вперёд
              <ChevronRight size={20} />
            </button>
          </div>
        ) : ext === 'pdf' && pdfDoc && pdfNumPages > 0 ? (
          <div className="flex items-center gap-4 max-w-lg w-full justify-center flex-wrap">
            <button
              type="button"
              onClick={() => setPdfPageIndex((p) => Math.max(0, p - 1))}
              disabled={pdfPageIndex <= 0}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-black/5 border-0 cursor-pointer bg-transparent font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={20} />
              Стр. назад
            </button>
            <span className="text-sm font-medium tabular-nums min-w-[8rem] text-center">
              {pdfPageIndex + 1} / {pdfNumPages}
            </span>
            <button
              type="button"
              onClick={() => setPdfPageIndex((p) => Math.min(pdfNumPages - 1, p + 1))}
              disabled={pdfPageIndex >= pdfNumPages - 1}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-black/5 border-0 cursor-pointer bg-transparent font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Стр. вперёд
              <ChevronRight size={20} />
            </button>
          </div>
        ) : (
          <span className="text-xs text-stone-500 text-center">
            FB2 и PDF — постранично · ← → на клавиатуре · EPUB — экраны главы
          </span>
        )}
      </div>
    </div>
  );
}
