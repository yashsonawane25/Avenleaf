import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { TocChapter } from '@/types/domain';

function toPdfSafeText(input: string): string {
  return input
    .replaceAll('\u2014', '-')
    .replaceAll('\u2013', '-')
    .replaceAll('\u00B7', '|')
    .replaceAll('\u20B9', 'INR ')
    .replace(/[^\x20-\x7E\n]/g, ' ');
}

function wrapLine(text: string, maxChars: number): string[] {
  const words = toPdfSafeText(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export interface WatermarkPdfOptions {
  existingPdfBytes: Uint8Array | null;
  bookTitle: string;
  subtitle?: string | null;
  authorName: string;
  shortDescription: string;
  fullDescription: string;
  excerptMarkdown?: string | null;
  tableOfContents: TocChapter[];
  recipientEmail: string;
  licenseCode: string;
  orderReference?: string | null;
}

export async function generateWatermarkedPdf(options: WatermarkPdfOptions): Promise<Uint8Array> {
  let pdfDoc: PDFDocument;

  if (options.existingPdfBytes && options.existingPdfBytes.byteLength > 0) {
    pdfDoc = await PDFDocument.load(options.existingPdfBytes);
  } else {
    pdfDoc = await PDFDocument.create();
    const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Cover / Title Page
    const coverPage = pdfDoc.addPage([595.28, 841.89]);
    coverPage.drawRectangle({
      x: 0,
      y: 0,
      width: 595.28,
      height: 841.89,
      color: rgb(0.957, 0.945, 0.918),
    });
    coverPage.drawText('AVENLEAF DIGITAL PRESS', {
      x: 56,
      y: 770,
      size: 10,
      font: bold,
      color: rgb(0.043, 0.239, 0.145),
    });

    let y = 690;
    for (const line of wrapLine(options.bookTitle, 32)) {
      coverPage.drawText(line, { x: 56, y, size: 26, font: bold, color: rgb(0.078, 0.078, 0.078) });
      y -= 34;
    }
    if (options.subtitle) {
      for (const line of wrapLine(options.subtitle, 54)) {
        coverPage.drawText(line, {
          x: 56,
          y,
          size: 13,
          font: regular,
          color: rgb(0.36, 0.34, 0.32),
        });
        y -= 20;
      }
    }
    coverPage.drawText(toPdfSafeText(`By ${options.authorName}`), {
      x: 56,
      y: y - 14,
      size: 12,
      font: bold,
      color: rgb(0.043, 0.239, 0.145),
    });

    let bodyY = y - 64;
    for (const line of wrapLine(options.fullDescription, 76)) {
      if (bodyY < 90) break;
      coverPage.drawText(line, {
        x: 56,
        y: bodyY,
        size: 11,
        font: regular,
        color: rgb(0.15, 0.15, 0.15),
      });
      bodyY -= 17;
    }

    // Table of Contents + Reading Excerpt Page
    const tocPage = pdfDoc.addPage([595.28, 841.89]);
    tocPage.drawRectangle({
      x: 0,
      y: 0,
      width: 595.28,
      height: 841.89,
      color: rgb(0.957, 0.945, 0.918),
    });
    tocPage.drawText('TABLE OF CONTENTS & READING EXCERPT', {
      x: 56,
      y: 770,
      size: 11,
      font: bold,
      color: rgb(0.043, 0.239, 0.145),
    });

    let tocY = 730;
    for (const item of options.tableOfContents) {
      tocPage.drawText(toPdfSafeText(`${item.chapter} (pp. ${item.pages})`), {
        x: 56,
        y: tocY,
        size: 11,
        font: regular,
        color: rgb(0.08, 0.08, 0.08),
      });
      tocY -= 22;
    }

    tocY -= 18;
    const sampleParagraphs = (options.excerptMarkdown ?? options.shortDescription)
      .replace(/^#+\s*/gm, '')
      .split(/\n+/)
      .filter(Boolean);

    for (const para of sampleParagraphs) {
      for (const line of wrapLine(para, 76)) {
        if (tocY < 90) break;
        tocPage.drawText(line, {
          x: 56,
          y: tocY,
          size: 10.5,
          font: regular,
          color: rgb(0.14, 0.14, 0.14),
        });
        tocY -= 16;
      }
      tocY -= 6;
    }
  }

  const stampFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const stampText = toPdfSafeText(
    `Licensed to ${options.recipientEmail} | License ${options.licenseCode}${
      options.orderReference ? ` | Ref ${options.orderReference}` : ''
    } | AVENLEAF`,
  );

  for (const page of pdfDoc.getPages()) {
    const { width } = page.getSize();
    page.drawText(stampText, {
      x: 42,
      y: 22,
      size: 7.5,
      font: stampFont,
      color: rgb(0.36, 0.34, 0.32),
      opacity: 0.72,
      maxWidth: Math.max(200, width - 84),
    });
  }

  pdfDoc.setTitle(toPdfSafeText(options.bookTitle));
  pdfDoc.setAuthor(toPdfSafeText(options.authorName));
  pdfDoc.setSubject(toPdfSafeText(`Personal Edition Licensed to ${options.recipientEmail}`));
  pdfDoc.setProducer('AVENLEAF Digital Press Watermarking Engine');

  return pdfDoc.save();
}
