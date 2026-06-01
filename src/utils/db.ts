/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StickerPack, StickerItem } from '../types';

const DB_NAME = 'WhatsAppStickerMakerDB';
const DB_VERSION = 1;

let dbInstance: IDBDatabase | null = null;

function getDB(): Promise<IDBDatabase> {
  if (dbInstance) return Promise.resolve(dbInstance);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = request.result;
      if (!db.objectStoreNames.contains('packs')) {
        db.createObjectStore('packs', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('stickers')) {
        db.createObjectStore('stickers', { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

export async function savePack(pack: StickerPack): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('packs', 'readwrite');
    const store = tx.objectStore('packs');
    // Store pack metadata without listing all bloated base64 arrays inside the pack item,
    // or we can store the list of sticker IDs inside the pack item metadata.
    const request = store.put({
      id: pack.id,
      name: pack.name,
      author: pack.author,
      createdAt: pack.createdAt,
    });

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getPacks(): Promise<StickerPack[]> {
  const db = await getDB();
  const packsMeta: any[] = await new Promise((resolve, reject) => {
    const tx = db.transaction('packs', 'readonly');
    const store = tx.objectStore('packs');
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });

  const allStickers = await getAllStickers();

  // Map stickers back to their respective packs
  return packsMeta.map(pack => ({
    ...pack,
    stickers: allStickers.filter(sticker => sticker.packId === pack.id)
  }));
}

export async function deletePack(packId: string): Promise<void> {
  const db = await getDB();
  // Delete pack metadata
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('packs', 'readwrite');
    const store = tx.objectStore('packs');
    const request = store.delete(packId);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });

  // Delete all stickers in that pack
  const stickers = await getAllStickers();
  const packStickers = stickers.filter(s => s.packId === packId);
  for (const s of packStickers) {
    await deleteSticker(s.id);
  }
}

export async function saveSticker(sticker: StickerItem): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('stickers', 'readwrite');
    const store = tx.objectStore('stickers');
    const request = store.put(sticker);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteSticker(stickerId: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('stickers', 'readwrite');
    const store = tx.objectStore('stickers');
    const request = store.delete(stickerId);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getAllStickers(): Promise<StickerItem[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('stickers', 'readonly');
    const store = tx.objectStore('stickers');
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}
