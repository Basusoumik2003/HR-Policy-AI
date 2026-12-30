import { app } from './app.js';
import { config } from './config.js';
import { pool } from './db.js';
import { startWorker } from './worker.js';

const server = app.listen(config.RAG_PORT, () => console.log(`RAG service listening on port ${config.RAG_PORT}`));
void startWorker();
async function shutdown(signal: string) { console.log(`${signal} received; shutting down RAG service`); server.close(async () => { await pool.end(); process.exit(0); }); }
process.on('SIGINT', () => void shutdown('SIGINT')); process.on('SIGTERM', () => void shutdown('SIGTERM'));
