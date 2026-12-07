import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Extract readable text from a PDF file using the locally bundled PDF.js worker,
 * preserving line breaks between rows for downstream resume parsing.
 */
export const extractTextFromPdf = async (file) => {
  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data });

  try {
    const pdf = await loadingTask.promise;
    const pages = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const lines = [];
      let currentLine = [];
      let lastY = null;

      for (const item of textContent.items) {
        if (!("str" in item)) continue;
        const text = item.str;
        const y = Array.isArray(item.transform) ? item.transform[5] : null;

        if (
          lastY !== null &&
          y !== null &&
          Math.abs(y - lastY) > 2 &&
          currentLine.length > 0
        ) {
          lines.push(currentLine.join(" ").replace(/\s+/g, " ").trim());
          currentLine = [];
        }

        if (text) currentLine.push(text);
        if (item.hasEOL && currentLine.length > 0) {
          lines.push(currentLine.join(" ").replace(/\s+/g, " ").trim());
          currentLine = [];
          lastY = null;
          continue;
        }
        if (y !== null) lastY = y;
      }

      if (currentLine.length > 0) {
        lines.push(currentLine.join(" ").replace(/\s+/g, " ").trim());
      }

      pages.push(lines.filter(Boolean).join("\n"));
    }

    return pages.filter(Boolean).join("\n\n");
  } finally {
    await loadingTask.destroy();
  }
};
