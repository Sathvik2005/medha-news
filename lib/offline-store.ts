"use client";

import { openDB } from 'idb';
import type { Article } from './medha-library';

const DB_NAME = 'medha-offline-v1';
const STORE = 'articles';

async function getDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    },
  });
}

export async function saveArticleOffline(article: Article) {
  const db = await getDB();
  await db.put(STORE, { ...article, savedAt: Date.now() });
}

export async function getArticleOffline(id: string) {
  const db = await getDB();
  return db.get(STORE, id);
}

export async function listOfflineArticles() {
  const db = await getDB();
  return db.getAll(STORE);
}

export async function removeOfflineArticle(id: string) {
  const db = await getDB();
  return db.delete(STORE, id);
}
