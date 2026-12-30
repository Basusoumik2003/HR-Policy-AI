# Document Service

Owns HR policy document upload, metadata, version/status checks, and publish approval.

## Run

```powershell
copy .env.example .env
npm install
npm run dev
```

The service listens on port `4003` by default. It uses the same PostgreSQL database and JWT access secret as the authentication and RAG services.

Endpoints:

- `POST /api/v1/documents` — admin upload; creates a PostgreSQL ingestion job
- `GET /api/v1/documents/:id/status` — authenticated status lookup
- `POST /api/v1/documents/:id/publish` — admin publish after indexing
