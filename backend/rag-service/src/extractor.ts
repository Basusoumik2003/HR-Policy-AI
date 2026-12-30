import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import type { ExtractedPage } from './chunker.js';
import type { PolicyDocument } from './repository.js';
import { readDocumentFile } from './repository.js';

export async function extractDocument(document: PolicyDocument): Promise<ExtractedPage[]> {
  const file = await readDocumentFile(document);
  if (document.mime_type === 'application/pdf' || document.file_name.toLowerCase().endsWith('.pdf')) { const parser = new PDFParse({ data: file }); try { const result = await parser.getText(); return result.pages.map((page) => ({ pageNumber: page.num, text: page.text })); } finally { await parser.destroy(); } }
  if (document.mime_type.includes('word') || document.file_name.toLowerCase().endsWith('.docx')) { const result = await mammoth.extractRawText({ buffer: file }); return [{ pageNumber: 1, text: result.value }]; }
  return [{ pageNumber: 1, text: file.toString('utf8') }];
}
