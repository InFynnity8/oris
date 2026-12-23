/**
 * Web version of the range report export (replaces src/lib/range-pdf.ts in the web build).
 * Opens the same A4 report and the browser's print dialog, where "Save as PDF" (or
 * Share → Save to Files on iPhone) produces the PDF.
 */
import { rangeReportHtml, type RangeReportInput } from '@/lib/range-report';

const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function titleFor(input: RangeReportInput) {
  const who = (input.name ?? '').replace(/[^\p{L}\p{N} _-]/gu, '').trim();
  return `Oris vocal range${who ? ` - ${who}` : ''}`;
}

function withTitle(html: string, title: string) {
  // The document title becomes the suggested PDF file name.
  const safe = title.replace(/[<&>]/g, '');
  return /<title>/i.test(html) ? html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safe}</title>`) : html.replace(/<head>/i, `<head><title>${safe}</title>`);
}

function printInFrame(html: string, title: string): Promise<void> {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;';
    frame.srcdoc = html;
    frame.onload = () => {
      const w = frame.contentWindow;
      const prev = document.title;
      document.title = title;
      setTimeout(() => {
        try {
          w?.focus();
          w?.print();
        } finally {
          document.title = prev;
          setTimeout(() => frame.remove(), 60_000);
          resolve();
        }
      }, 250);
    };
    document.body.appendChild(frame);
  });
}

export async function shareRangeReportPdf(input: RangeReportInput): Promise<void> {
  const title = titleFor(input);
  const html = withTitle(rangeReportHtml(input), title);

  // iPhone/iPad print an iframe reliably, including from the installed app.
  if (isIOS()) return printInFrame(html, title);

  const w = window.open('', '_blank');
  if (!w) return printInFrame(html, title);
  w.document.open();
  w.document.write(html);
  w.document.close();
  const go = () => {
    // Close the report tab once the print / Save as PDF dialog is dismissed.
    w.addEventListener('afterprint', () => setTimeout(() => w.close(), 300));
    w.focus();
    w.print();
  };
  if (w.document.readyState === 'complete') setTimeout(go, 250);
  else w.addEventListener('load', () => setTimeout(go, 250));
}
