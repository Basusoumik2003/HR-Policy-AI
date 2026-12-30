import { createHash } from 'node:crypto';
import { config } from './config.js';

function mockEmbedding(text: string): number[] { const values: number[] = []; for (let i = 0; i < config.EMBEDDING_DIMENSION; i += 1) { const hash = createHash('sha256').update(`${text}:${i}`).digest(); values.push((hash[0] / 255) * 2 - 1); } return values; }

export async function embedMany(input: string[]): Promise<number[][]> {
  if (config.EMBEDDING_PROVIDER === 'mock') return input.map(mockEmbedding);
  const response = await fetch(config.EMBEDDING_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(config.EMBEDDING_API_KEY ? { Authorization: `Bearer ${config.EMBEDDING_API_KEY}` } : {}) }, body: JSON.stringify({ model: config.EMBEDDING_MODEL, input }) });
  if (!response.ok) throw new Error(`Embedding provider returned ${response.status}`);
  const body = await response.json() as { data: Array<{ embedding: number[]; index: number }> };
  return body.data.sort((a, b) => a.index - b.index).map((item) => item.embedding);
}
