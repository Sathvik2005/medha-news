import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export async function readJson<T = any>(filename: string, defaultValue: T): Promise<T> {
  ensureDataDir();
  const file = path.join(DATA_DIR, filename);
  try {
    if (!fs.existsSync(file)) return defaultValue;
    const txt = await fs.promises.readFile(file, 'utf-8');
    return JSON.parse(txt) as T;
  } catch (e) {
    return defaultValue;
  }
}

export async function writeJson(filename: string, obj: any) {
  ensureDataDir();
  const file = path.join(DATA_DIR, filename);
  await fs.promises.writeFile(file, JSON.stringify(obj, null, 2), 'utf-8');
}
