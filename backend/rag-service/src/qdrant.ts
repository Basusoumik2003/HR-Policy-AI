import { config } from './config.js';

const headers = () => ({ 'Content-Type': 'application/json', ...(config.QDRANT_API_KEY ? { 'api-key': config.QDRANT_API_KEY } : {}) });
const endpoint = (path: string) => `${config.QDRANT_URL.replace(/\/$/, '')}${path}`;

export async function ensureCollection() {
  const response = await fetch(endpoint(`/collections/${config.QDRANT_COLLECTION}`), { headers: headers() });
  if (response.ok) return;
  const created = await fetch(endpoint(`/collections/${config.QDRANT_COLLECTION}`), { method: 'PUT', headers: headers(), body: JSON.stringify({ vectors: { size: config.EMBEDDING_DIMENSION, distance: 'Cosine' } }) });
  if (!created.ok) throw new Error(`Could not create Qdrant collection: ${created.status}`);
  for (const [field_name, field_schema] of [['status', 'keyword'], ['document_id', 'keyword'], ['category', 'keyword'], ['team_ids', 'keyword']]) await fetch(endpoint(`/collections/${config.QDRANT_COLLECTION}/index`), { method: 'PUT', headers: headers(), body: JSON.stringify({ field_name, field_schema }) });
}

export async function upsertPoints(points: Array<{ id: string; vector: number[]; payload: Record<string, unknown> }>) { const response = await fetch(endpoint(`/collections/${config.QDRANT_COLLECTION}/points?wait=true`), { method: 'PUT', headers: headers(), body: JSON.stringify({ points }) }); if (!response.ok) throw new Error(`Qdrant upsert failed: ${response.status}`); }

export async function setDocumentStatus(documentId: string, status: string) { const response = await fetch(endpoint(`/collections/${config.QDRANT_COLLECTION}/points/payload?wait=true`), { method: 'POST', headers: headers(), body: JSON.stringify({ payload: { status }, filter: { must: [{ key: 'document_id', match: { value: documentId } }] } }) }); if (!response.ok) throw new Error(`Qdrant payload update failed: ${response.status}`); }

export async function search(vector: number[], filter: Record<string, unknown>, limit = 6) { const response = await fetch(endpoint(`/collections/${config.QDRANT_COLLECTION}/points/query`), { method: 'POST', headers: headers(), body: JSON.stringify({ query: vector, filter, limit, with_payload: true }) }); if (!response.ok) throw new Error(`Qdrant query failed: ${response.status}`); const body = await response.json() as { result?: { points?: Array<{ id: string; score: number; payload: Record<string, unknown> }> } }; return body.result?.points || []; }
