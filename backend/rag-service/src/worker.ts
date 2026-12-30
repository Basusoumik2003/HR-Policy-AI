import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chunkPages } from './chunker.js';
import { config } from './config.js';
import { embedMany } from './embeddings.js';
import { extractDocument } from './extractor.js';
import { claimJob, completeJob, failJob, getDocument } from './repository.js';
import { ensureCollection, upsertPoints } from './qdrant.js';

let running = false;
export async function processNextJob() {
  if (running) return; running = true;
  try {
    const job = await claimJob(); if (!job) return;
    try {
      const document = await getDocument(job.document_id); if (!document) throw new Error('Document not found');
      const chunks = chunkPages(await extractDocument(document)); const vectors = await embedMany(chunks.map((chunk) => chunk.content)); await ensureCollection();
      const indexed = chunks.map((chunk, index) => ({ ...chunk, pointId: `${document.id}:${index}`, vector: vectors[index] }));
      await upsertPoints(indexed.map((chunk) => ({ id: chunk.pointId, vector: chunk.vector, payload: { document_id: document.id, document_name: document.name, document_version: document.version, chunk_id: chunk.pointId, page_number: chunk.pageNumber, section: chunk.section, category: document.category, access_scope: document.access_scope, status: 'INDEXED', content: chunk.content } }))); await completeJob(job.id, document.id, indexed);
    } catch (error) { await failJob(job.id, job.document_id, error instanceof Error ? error.message : String(error)); }
  } finally { running = false; }
}
export async function startWorker() { await mkdir(path.resolve(config.STORAGE_DIR), { recursive: true }); setInterval(() => void processNextJob(), 3000); void processNextJob(); }
