import { app } from './app.js';
import { config } from './config.js';
import { pool } from './db.js';

const server = app.listen(config.AUTH_PORT, () => console.log(`Authentication service listening on port ${config.AUTH_PORT}`));

async function shutdown(signal: string) {
  console.log(`${signal} received; shutting down authentication service`);
  server.close(async () => { await pool.end(); process.exit(0); });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
