/**
 * Convenience local development MongoDB launcher (using mongodb-memory-server with persistent storage
 * under apps/server/.data/mongo) for developers who do not have a local `mongod` service installed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

async function main() {
  const dbPath = path.resolve(process.cwd(), '.data/mongo');
  fs.mkdirSync(dbPath, { recursive: true });
  const server = await MongoMemoryServer.create({
    binary: { version: '7.0.14' },
    instance: {
      port: 27017,
      dbName: 'gaushala_dev',
      dbPath,
      storageEngine: 'wiredTiger',
    },
  });
  console.log(`Local dev MongoDB running at: ${server.getUri()}gaushala_dev`);
  console.log('Press Ctrl+C to stop.');
  const stop = async () => {
    await server.stop();
    process.exit(0);
  };
  process.on('SIGINT', () => void stop());
  process.on('SIGTERM', () => void stop());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
