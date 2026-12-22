import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { pageText } from './pageText.js';

GlobalWorkerOptions.workerSrc = worker;

export async function openPdf(file) {
  const task = getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try {
    return { document: await task.promise, close: () => task.destroy() };
  } catch (error) {
    await task.destroy();
    throw error;
  }
}

export async function readPages(pdf, start, end) {
  const pages = [];
  for (let page = start; page <= end; page++) {
    const sheet = await pdf.getPage(page);
    try {
      const { items } = await sheet.getTextContent();
      pages.push({ page, text: pageText(items) });
    } finally {
      sheet.cleanup();
    }
  }
  return pages;
}
