import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

type ScrollRoot = { readonly current: HTMLDivElement | null };

function LazyPage({ pdf, index, root }: { pdf: PDFDocumentProxy; index: number; root: ScrollRoot }) {
  const shell = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [width, setWidth] = useState(0);
  const [ratio, setRatio] = useState(1.414);
  const [error, setError] = useState(false);

  useEffect(() => {
    const node = shell.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      root: root.current, rootMargin: '320px 0px',
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [root]);

  useLayoutEffect(() => {
    const node = shell.current;
    if (!visible || !node) return;
    setWidth(node.clientWidth);
    const observer = new ResizeObserver(() => setWidth(node.clientWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    const node = canvas.current;
    if (!visible || !width || !node) return;
    const context = node.getContext('2d');
    if (!context) return;
    let active = true;
    let task: RenderTask | undefined;
    setError(false);
    pdf.getPage(index + 1).then(async (page) => {
      if (!active) return;
      const base = page.getViewport({ scale: 1 });
      setRatio(base.height / base.width);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: width * dpr / base.width });
      node.width = viewport.width;
      node.height = viewport.height;
      task = page.render({ canvasContext: context, viewport });
      await task.promise;
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; task?.cancel(); node.width = 0; node.height = 0; };
  }, [pdf, index, visible, width]);

  return (
    <div ref={shell} className="relative mb-3 bg-white shadow-sm" style={{ aspectRatio: 1 / ratio }}>
      {visible && <canvas ref={canvas} aria-label={`Страница ${index + 1}`} className="absolute inset-0 w-full h-full" />}
      {error && <p role="alert" className="relative p-4 text-red-700">Не удалось отобразить страницу {index + 1}.</p>}
    </div>
  );
}

export default function ScrollingPdf({ pdf, page, onPageChange, tone }: {
  pdf: PDFDocumentProxy; page: number; onPageChange: (page: number) => void; tone: string;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const initialPage = useRef(page);
  useLayoutEffect(() => {
    const scroll = viewport.current;
    const target = scroll?.children[initialPage.current] as HTMLElement | undefined;
    if (scroll && target) scroll.scrollTop = target.offsetTop;
  }, []);

  return (
    <div ref={viewport} tabIndex={0} aria-label="Прокрутка PDF" className={`relative h-[calc(100dvh-7rem)] overflow-y-auto rounded-xl ${tone}`}
      onScroll={(event) => {
        const scroll = event.currentTarget;
        const line = scroll.scrollTop + Math.min(scroll.clientHeight / 4, 140);
        let low = 0;
        let high = scroll.children.length - 1;
        while (low < high) {
          const middle = Math.ceil((low + high) / 2);
          if ((scroll.children[middle] as HTMLElement).offsetTop <= line) low = middle;
          else high = middle - 1;
        }
        onPageChange(low);
      }}>
      {Array.from({ length: pdf.numPages }, (_, index) => <LazyPage key={index} pdf={pdf} index={index} root={viewport} />)}
    </div>
  );
}
