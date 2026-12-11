import { initialBundle, type ConfigurationBundle, type ReferenceFile } from './model';
import { parseBundle } from './validation';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('self-marketing-configuration', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('configuration');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function updateBundle(update: (bundle: ConfigurationBundle) => ConfigurationBundle = bundle => bundle) {
  const db = await openDatabase();
  try {
    return await new Promise<ConfigurationBundle>((resolve, reject) => {
      const transaction = db.transaction('configuration', 'readwrite');
      const store = transaction.objectStore('configuration');
      const request = store.get('workspace');
      let result: ConfigurationBundle;
      let error: unknown;
      request.onsuccess = () => {
        try {
          const existing = request.result as ConfigurationBundle | undefined;
          const normalized = existing && existing.schemaVersion !== 5 ? parseBundle(existing) : existing;
          result = update(normalized ?? initialBundle());
          if (result !== existing) store.put(result, 'workspace');
        } catch (caught) {
          error = caught;
          transaction.abort();
        }
      };
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(error ?? transaction.error);
    });
  } finally { db.close(); }
}

export function encodeReference(file: File): Promise<ReferenceFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const uri = reader.result as string;
      resolve({ name: file.name, type: file.type, base64: uri.slice(uri.indexOf(',') + 1) });
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadReference(file: ReferenceFile) {
  const bytes = Uint8Array.from(atob(file.base64), character => character.charCodeAt(0));
  download(new Blob([bytes], { type: file.type }), file.name);
}
