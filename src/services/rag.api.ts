import { getAccessToken } from './auth.api';
import type { SupportedLanguage } from '../types';

const RAG_API_URL = (import.meta.env.VITE_RAG_API_URL || 'http://localhost:4002').replace(/\/$/, '');
const DOCUMENT_API_URL = (import.meta.env.VITE_DOCUMENT_API_URL || 'http://localhost:4003').replace(/\/$/, '');

async function requestTo<T>(baseUrl: string, path: string, init: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: { message?: string } } | null;
    throw new Error(body?.error?.message || 'RAG service request failed.');
  }
  return response.json() as Promise<T>;
}

async function request<T>(path: string, init: RequestInit = {}) {
  return requestTo<T>(RAG_API_URL, path, init);
}

export interface RagUploadResponse {
  document: { id: string; name: string; status: string; version: string };
}

export interface RagQueryResponse {
  answer: string;
  confidence: number;
  needsHumanReview: boolean;
  sources: Array<{
    documentId: string;
    documentName?: string;
    documentVersion: string;
    page: number;
    section: string;
  }>;
}

export const ragApi = {
  uploadDocument(file: File, metadata: { name: string; version: string; category: string; accessScope: string }) {
    const body = new FormData();
    body.append('file', file);
    Object.entries(metadata).forEach(([key, value]) => body.append(key, value));
    return requestTo<RagUploadResponse>(DOCUMENT_API_URL, '/api/v1/documents', { method: 'POST', body });
  },

  publishDocument(id: string) {
    return requestTo<{ id: string; status: string }>(DOCUMENT_API_URL, `/api/v1/documents/${id}/publish`, { method: 'POST' });
  },

  queryPolicy(question: string, language: SupportedLanguage) {
    return request<RagQueryResponse>('/api/v1/rag/query', {
      method: 'POST',
      body: JSON.stringify({ question, language }),
    });
  },
};
