# HR Policy RAG service

Phase 1 RAG service: background ingestion worker, Qdrant indexing, and a cited-policy query API. Document upload and publishing are owned by `backend/document-service`.

## Setup

1. Apply `migrations/003_rag.sql` after the authentication and RBAC migrations.
2. Copy `.env.example` to `.env`.
3. Install dependencies with `npm install`.
4. Start the service with `npm run dev`.

The service listens on port `4002` by default.

## Flow

`POST /api/v1/documents` accepts PDF, DOCX, and TXT files from HR admins. The API stores metadata and creates a `QUEUED` PostgreSQL job. The worker extracts text, creates chunks, generates embeddings, and writes points to Qdrant. Documents remain unavailable to employees until an admin calls the publish endpoint.

`POST /api/v1/rag/query` retrieves only `PUBLISHED` chunks and sends the retrieved context to the configured LLM endpoint. Set `EMBEDDING_PROVIDER=http` and provide an OpenAI-compatible embedding endpoint for real embeddings. The default `mock` provider is only for local pipeline testing.

## Endpoints

- `GET /health`
- `POST /api/v1/documents` — admin upload
- `GET /api/v1/documents/:id/status`
- `POST /api/v1/documents/:id/publish` — admin publication gate
- `POST /api/v1/rag/query` — authenticated employee/admin query
