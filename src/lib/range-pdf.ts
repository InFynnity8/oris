import { Directory, File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { rangeReportHtml, type RangeReportInput } from '@/lib/range-report';

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/**
 * Renders the range report to an A4 PDF, saves it with a readable name
 * ("Oris vocal range - Fynn.pdf") and opens the share sheet, where it can be sent
 * to WhatsApp, saved to Files or Drive, or printed.
 */
export async function shareRangeReportPdf(input: RangeReportInput): Promise<void> {
  const html = rangeReportHtml(input);
  const { uri, base64 } = await Print.printToFileAsync({ html, width: 595, height: 842, base64: true });

  let shareUri = uri;
  if (base64) {
    try {
      const dir = new Directory(Paths.cache, 'reports');
      if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
      const who = (input.name ?? '').replace(/[^\p{L}\p{N} _-]/gu, '').trim();
      const file = new File(dir, `Oris vocal range${who ? ` - ${who}` : ''}.pdf`);
      file.create({ intermediates: true, overwrite: true });
      file.write(base64ToBytes(base64));
      shareUri = file.uri;
    } catch {
      // Keep the printer's own file name if the copy fails.
    }
  }

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(shareUri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Share your vocal range report' });
  } else {
    await Print.printAsync({ uri: shareUri });
  }
}
