import { HolidayRecord, ProjectRecord, TemplateRecord } from '../types/studio';

const DB_NAME = 'cetakstudio_offline_v1';
const DB_VERSION = 1;

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('templates')) {
        db.createObjectStore('templates', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('projects')) {
        db.createObjectStore('projects', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('holidays')) {
        db.createObjectStore('holidays', { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openOfflineDb();
    return await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result || []) as T[]);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function putToStore<T>(storeName: string, item: T): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Silent fallback when IndexedDB unavailable (e.g. strict privacy iframe)
  }
}

async function deleteFromStore(storeName: string, id: string): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

export const offlineStore = {
  getTemplates: () => getAllFromStore<TemplateRecord>('templates'),
  saveTemplate: (tpl: TemplateRecord) => putToStore('templates', tpl),
  deleteTemplate: (id: string) => deleteFromStore('templates', id),
  getProjects: () => getAllFromStore<ProjectRecord>('projects'),
  saveProject: (prj: ProjectRecord) => putToStore('projects', prj),
  deleteProject: (id: string) => deleteFromStore('projects', id),
  getHolidays: () => getAllFromStore<HolidayRecord>('holidays'),
  saveHoliday: (h: HolidayRecord) => putToStore('holidays', h),
  deleteHoliday: (id: string) => deleteFromStore('holidays', id),
};
