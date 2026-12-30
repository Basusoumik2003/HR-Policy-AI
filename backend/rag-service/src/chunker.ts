export interface ExtractedPage { pageNumber: number; text: string; }
export interface TextChunk { content: string; pageNumber: number; section: string; }

export function chunkPages(pages: ExtractedPage[], maxCharacters = 3200, overlap = 400): TextChunk[] {
  const chunks: TextChunk[] = [];
  for (const page of pages) {
    const text = page.text.replace(/\s+/g, ' ').trim(); if (!text) continue;
    let start = 0;
    while (start < text.length) {
      const end = Math.min(start + maxCharacters, text.length); const content = text.slice(start, end).trim();
      if (content) chunks.push({ content, pageNumber: page.pageNumber, section: `Page ${page.pageNumber}` });
      if (end === text.length) break; start = Math.max(end - overlap, start + 1);
    }
  }
  return chunks;
}
