import fs from 'node:fs';
import path from 'node:path';
import { SEED_PORTFOLIO, type SeedPortfolioData } from '../src/data/seedData.js';

export interface LocalStoreData extends SeedPortfolioData {
  messages: Array<{ id: number; name: string; email: string; topic: string; message: string; isRead: boolean; createdAt: string }>;
  revisions: Array<{ id: number; snapshotJson: unknown; note: string; createdAt: string }>;
}

const STORE_PATH = path.join(process.cwd(), 'data', 'local-db.json');

export function readLocalStore(): LocalStoreData {
  if (!fs.existsSync(STORE_PATH)) {
    const initial: LocalStoreData = { ...structuredClone(SEED_PORTFOLIO), messages: [], revisions: [] };
    writeLocalStore(initial);
    return initial;
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as LocalStoreData;
}

export function writeLocalStore(data: LocalStoreData): void {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}
