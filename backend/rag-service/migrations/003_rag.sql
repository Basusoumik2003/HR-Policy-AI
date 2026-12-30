CREATE TABLE IF NOT EXISTS policy_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(240) NOT NULL,
  file_name VARCHAR(240) NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type VARCHAR(120) NOT NULL,
  version VARCHAR(32) NOT NULL DEFAULT '1.0',
  category VARCHAR(100) NOT NULL,
  access_scope VARCHAR(64) NOT NULL DEFAULT 'All Employees',
  status VARCHAR(32) NOT NULL DEFAULT 'UPLOADED',
  uploaded_by UUID NOT NULL REFERENCES auth_users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT policy_documents_status_check CHECK (status IN ('UPLOADED', 'PROCESSING', 'INDEXED', 'PENDING_APPROVAL', 'PUBLISHED', 'REJECTED', 'FAILED'))
);

CREATE TABLE IF NOT EXISTS ingestion_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES policy_documents(id) ON DELETE CASCADE,
  status VARCHAR(24) NOT NULL DEFAULT 'QUEUED',
  attempts INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT ingestion_jobs_status_check CHECK (status IN ('QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED'))
);

CREATE TABLE IF NOT EXISTS document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES policy_documents(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  page_number INTEGER,
  section VARCHAR(240),
  content TEXT NOT NULL,
  content_hash VARCHAR(64) NOT NULL,
  qdrant_point_id VARCHAR(240) NOT NULL UNIQUE,
  embedding_model VARCHAR(160) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(document_id, chunk_index)
);

CREATE INDEX IF NOT EXISTS policy_documents_status_idx ON policy_documents(status);
CREATE INDEX IF NOT EXISTS ingestion_jobs_status_idx ON ingestion_jobs(status, created_at);
CREATE INDEX IF NOT EXISTS document_chunks_document_idx ON document_chunks(document_id);
