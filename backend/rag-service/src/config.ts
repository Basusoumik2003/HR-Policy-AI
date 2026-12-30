import 'dotenv/config';
import { z } from 'zod';

export const config = z.object({
  RAG_PORT: z.coerce.number().int().positive().default(4002), DATABASE_URL: z.string().min(1), DATABASE_SSL: z.enum(['true', 'false']).default('false'),
  JWT_ACCESS_SECRET: z.string().min(32), OBJECT_STORAGE_PROVIDER: z.enum(['s3', 'local']).default('s3'), STORAGE_DIR: z.string().default('./storage'),
  AWS_REGION: z.string().default('ap-south-1'), AWS_S3_BUCKET: z.string().min(1), AWS_S3_PREFIX: z.string().default('policies/'), AWS_ACCESS_KEY_ID: z.string().default(''), AWS_SECRET_ACCESS_KEY: z.string().default(''), AWS_ENDPOINT: z.string().url().optional().or(z.literal('')),
  QDRANT_URL: z.string().url(), QDRANT_API_KEY: z.string().default(''), QDRANT_COLLECTION: z.string().default('hr_policy_chunks_v1'), EMBEDDING_PROVIDER: z.enum(['mock', 'http']).default('mock'), EMBEDDING_API_URL: z.string().url(), EMBEDDING_API_KEY: z.string().default(''), EMBEDDING_MODEL: z.string().default('embedding-model'), EMBEDDING_DIMENSION: z.coerce.number().int().positive().default(384), LLM_API_URL: z.string().url(), LLM_API_KEY: z.string().default(''), LLM_MODEL: z.string().default('chat-model'), RAG_CORS_ORIGIN: z.string().default('http://localhost:3000'),
}).parse(process.env);
