import {DEFAULT_CONFIG} from './presets';
import {DeviceSlotMeta, PanelConfig, SavedDesign} from '../types/panel';

const CONFIG_STORAGE_KEY = 'lzshade_config_v1';
const SAVED_DESIGNS_KEY = 'lzshade_saved_designs_v1';
const SLOTS_META_KEY = 'lzshade_slots_meta_v1';

const DB_NAME = 'lzshade_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'blobs';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveMediaBlob(assetId: string, blob: Blob): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, assetId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // IndexedDB unavailable in private browsing modes; keep in-memory URL fallback
  }
}

export async function getMediaBlob(assetId: string): Promise<Blob | null> {
  try {
    const db = await openDb();
    const blob = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(assetId);
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return blob;
  } catch {
    return null;
  }
}

export async function deleteMediaBlob(assetId: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(assetId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore storage cleanup errors
  }
}

export function loadConfig(): PanelConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return cloneDefaultConfig();
    const parsed = JSON.parse(raw) as Partial<PanelConfig>;
    return {
      ...cloneDefaultConfig(),
      ...parsed,
      background: {
        ...DEFAULT_CONFIG.background,
        ...(parsed.background || {}),
        videoMutedForced: true,
      },
      tiles:
        Array.isArray(parsed.tiles) && parsed.tiles.length > 0
          ? parsed.tiles
          : cloneDefaultConfig().tiles,
    };
  } catch {
    return cloneDefaultConfig();
  }
}

export function saveConfig(config: PanelConfig): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore quota errors
  }
}

export function loadSavedDesigns(): SavedDesign[] {
  try {
    const raw = localStorage.getItem(SAVED_DESIGNS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedDesigns(designs: SavedDesign[]): void {
  try {
    localStorage.setItem(SAVED_DESIGNS_KEY, JSON.stringify(designs));
  } catch {
    // Ignore quota errors
  }
}

export function loadSlotsMeta(): Record<string, DeviceSlotMeta> {
  try {
    const raw = localStorage.getItem(SLOTS_META_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, DeviceSlotMeta>;
  } catch {
    return {};
  }
}

export function persistSlotsMeta(meta: Record<string, DeviceSlotMeta>): void {
  try {
    localStorage.setItem(SLOTS_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore quota errors
  }
}

export function cloneDefaultConfig(): PanelConfig {
  return {
    ...DEFAULT_CONFIG,
    background: {...DEFAULT_CONFIG.background},
    tiles: DEFAULT_CONFIG.tiles.map((t) => ({...t})),
  };
}
