import express from 'express';
import { z } from 'zod';
import { config } from './config.js';
import { requireAuth, type AuthenticatedRequest } from './auth.js';
import { embedMany } from './embeddings.js';
import { search } from './qdrant.js';

const querySchema = z.object({ question: z.string().trim().min(3).max(2000), language: z.string().default('English') });

export const app = express();
app.disable('x-powered-by'); app.use(express.json({ limit: '64kb' }));
app.use((req, res, next) => { res.setHeader('Access-Control-Allow-Origin', config.RAG_CORS_ORIGIN); res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); if (req.method === 'OPTIONS') return res.sendStatus(204); return next(); });
app.get('/health', (_req, res) => res.json({ service: 'rag', status: 'ok', timestamp: new Date().toISOString() }));

app.post('/api/v1/rag/query', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = querySchema.parse(req.body); const [vector] = await embedMany([input.question]); const points = await search(vector, { must: [{ key: 'status', match: { value: 'PUBLISHED' } }] }, 8);
    const sources = points.map((point) => ({ score: point.score, documentId: point.payload.document_id, documentName: point.payload.document_name, documentVersion: point.payload.document_version, page: point.payload.page_number, section: point.payload.section, content: point.payload.content }));
    if (!sources.length) return res.json({ answer: 'I could not find an approved policy clause for this question.', confidence: 0, sources: [], needsHumanReview: true });
    const context = sources.map((source, index) => `[${index + 1}] ${source.content}`).join('\n\n');
    const llmResponse = config.LLM_API_KEY ? await fetch(config.LLM_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.LLM_API_KEY}` }, body: JSON.stringify({ model: config.LLM_MODEL, temperature: 0.1, messages: [{ role: 'system', content: 'Answer only from the supplied HR policy context. Never invent policy. Cite source numbers like [1]. If context is insufficient, say so.' }, { role: 'user', content: `Language: ${input.language}\nContext:\n${context}\n\nQuestion: ${input.question}` }] }) }).then((response) => response.ok ? response.json() as Promise<{ choices?: Array<{ message?: { content?: string } }> }> : null) : null;
    const answer = llmResponse?.choices?.[0]?.message?.content || sources[0].content;
    return res.json({ answer, confidence: Math.max(0, Math.min(1, sources[0].score || 0)), sources: sources.map(({ content: _content, ...source }) => source), needsHumanReview: !llmResponse });
  } catch (error) { return next(error); }
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => { if (error instanceof z.ZodError) return res.status(422).json({ error: { code: 'VALIDATION_ERROR', message: 'Request data is invalid', details: error.flatten().fieldErrors } }); console.error(error); return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'RAG request failed' } }); });
