export const BACKUP_FORMAT = 'self-marketing-backup';
export const BACKUP_FORMAT_VERSION = 1;

const APP_PREFIX = 'self-marketing-';
const KNOWN_DATABASES = ['self-marketing-configuration', 'self-marketing-files'];
const CREDENTIAL_KEY = /(?:api|access|refresh|private)[_-]?(?:key|token)|(?:password|passwd|secret|credential|authorization|token)/i;
const CREDENTIAL_VALUE = /\b(?:sk-(?:proj-)?[A-Za-z0-9_-]{24,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|Bearer\s+[A-Za-z0-9._~+/-]{24,}|(?:api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|password|authorization)\s*[:=]\s*["']?[A-Za-z0-9._~+/-]{8,})\b/i;

type Encoded = null | boolean | number | string | { $type: string; [key: string]: unknown };
type StoreRecord = { key: Encoded; value: Encoded };
type StoreDump = {
  name: string;
  keyPath: string | string[] | null;
  autoIncrement: boolean;
  indexes: Array<{ name: string; keyPath: string | string[]; unique: boolean; multiEntry: boolean }>;
  records: StoreRecord[];
};
type DatabaseDump = { name: string; version: number; stores: StoreDump[] };
export type BackupDocument = {
  format: typeof BACKUP_FORMAT;
  formatVersion: number;
  backupDate: string;
  applicationDataVersion: string;
  origin: string;
  omittedCredentialFields: number;
  localStorage: Array<{ key: string; value: string }>;
  databases: DatabaseDump[];
};

type Counts = { omitted: number; blobs: number; blobBytes: number };
type DecodedStore = StoreDump & { decodedRecords: Array<{ key: IDBValidKey; value: unknown }> };
type DecodedDatabase = Omit<DatabaseDump, 'stores'> & { stores: DecodedStore[] };
type DecodedBackup = Omit<BackupDocument, 'databases'> & { databases: DecodedDatabase[] };

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasSecret(value: string) {
  return CREDENTIAL_VALUE.test(value);
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length)));
  }
  return btoa(binary);
}

function base64ToBytes(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function digest(bytes: Uint8Array) {
  if (!globalThis.crypto?.subtle) return undefined;
  const hash = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes).buffer);
  return [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function shouldOmit(key: string, counts: Counts) {
  if (!CREDENTIAL_KEY.test(key)) return false;
  counts.omitted += 1;
  return true;
}

async function encode(value: unknown, counts: Counts, ancestors = new Set<object>()): Promise<Encoded> {
  if (value === null || typeof value === 'boolean' || typeof value === 'number') return value;
  if (typeof value === 'string') {
    if (hasSecret(value)) throw new Error('Ein Wert ähnelt einem API-Key oder Zugriffstoken. Die Sicherung wurde zum Schutz nicht erstellt.');
    return value;
  }
  if (typeof value === 'undefined') return { $type: 'undefined' };
  if (typeof value === 'bigint') return { $type: 'bigint', value: value.toString() };
  if (typeof value === 'function' || typeof value === 'symbol') throw new Error('Ein Datensatz enthält einen nicht sicher exportierbaren Wert.');
  if (value instanceof Date) return { $type: 'date', value: value.toISOString() };
  if (value instanceof Blob) {
    const bytes = new Uint8Array(await value.arrayBuffer());
    if (value instanceof File && /(?:^|[._-])(?:credentials?|secrets?|tokens?|\.env)(?:$|[._-])/i.test(value.name)) {
      throw new Error('Eine Anlage sieht anhand ihres Dateinamens nach einer Zugangsdaten-Datei aus. Die Sicherung wurde zum Schutz nicht erstellt.');
    }
    if (hasSecret(new TextDecoder('latin1').decode(bytes))) throw new Error('Eine Anlage enthält einen Wert, der wie ein Zugangsdatenfeld oder Zugriffstoken aussieht. Die Sicherung wurde zum Schutz nicht erstellt.');
    counts.blobs += 1;
    counts.blobBytes += bytes.byteLength;
    const node: Record<string, unknown> = {
      $type: value instanceof File ? 'file' : 'blob',
      mimeType: value.type,
      size: value.size,
      base64: bytesToBase64(bytes),
    };
    const hash = await digest(bytes);
    if (hash) node.sha256 = hash;
    if (value instanceof File) {
      node.name = value.name;
      node.lastModified = value.lastModified;
    }
    return node as Encoded;
  }
  if (value instanceof ArrayBuffer) {
    const bytes = new Uint8Array(value);
    return { $type: 'arraybuffer', base64: bytesToBase64(bytes) };
  }
  if (ArrayBuffer.isView(value)) {
    const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    return { $type: value instanceof DataView ? 'dataview' : 'typedarray', name: value.constructor.name, base64: bytesToBase64(bytes) };
  }
  if (typeof value === 'object') {
    if (ancestors.has(value)) throw new Error('Ein Datensatz enthält einen zyklischen Verweis und kann nicht sicher exportiert werden.');
    const next = new Set(ancestors);
    next.add(value);
    if (Array.isArray(value)) return { $type: 'array', value: await Promise.all(value.map(item => encode(item, counts, next))) };
    if (value instanceof Map) {
      const entries: unknown[] = [];
      for (const [key, item] of value.entries()) entries.push([await encode(key, counts, next), await encode(item, counts, next)]);
      return { $type: 'map', value: entries };
    }
    if (value instanceof Set) return { $type: 'set', value: await Promise.all([...value].map(item => encode(item, counts, next))) };
    if (value instanceof Number || value instanceof String || value instanceof Boolean) return { $type: 'boxed', name: value.constructor.name, value: value.valueOf() };
    const entries: Array<[string, Encoded]> = [];
    for (const [key, item] of Object.entries(value)) {
      if (shouldOmit(key, counts)) continue;
      entries.push([key, await encode(item, counts, next)]);
    }
    return { $type: 'object', value: entries };
  }
  throw new Error('Ein Datensatz konnte nicht exportiert werden.');
}

async function decode(value: unknown): Promise<unknown> {
  if (value === null || typeof value === 'boolean' || typeof value === 'number') return value;
  if (typeof value === 'string') {
    if (hasSecret(value)) throw new Error('Die Backup-Datei enthält einen Wert, der wie ein Zugriffstoken aussieht.');
    return value;
  }
  if (!isObject(value) || typeof value.$type !== 'string') throw new Error('Die Backup-Datei enthält einen ungültigen Datenwert.');
  switch (value.$type) {
    case 'undefined': return undefined;
    case 'bigint':
      if (typeof value.value !== 'string') throw new Error('Ungültiger BigInt-Wert.');
      return BigInt(value.value);
    case 'date': {
      if (typeof value.value !== 'string' || Number.isNaN(Date.parse(value.value))) throw new Error('Ungültiges Datum im Backup.');
      return new Date(value.value);
    }
    case 'blob':
    case 'file': {
      if (typeof value.base64 !== 'string' || typeof value.mimeType !== 'string' || typeof value.size !== 'number') throw new Error('Ungültige Binärdatei im Backup.');
      const bytes = base64ToBytes(value.base64);
      if (bytes.byteLength !== value.size) throw new Error('Die Größe einer Binärdatei stimmt nicht mit dem Backup-Manifest überein.');
      if (typeof value.sha256 === 'string' && await digest(bytes) !== value.sha256) throw new Error('Die Prüfsumme einer Binärdatei stimmt nicht.');
      const blob = new Blob([bytes], { type: value.mimeType });
      if (value.$type === 'file') {
        if (typeof value.name !== 'string' || typeof value.lastModified !== 'number') throw new Error('Ungültige Dateimetadaten im Backup.');
        return new File([blob], value.name, { type: value.mimeType, lastModified: value.lastModified });
      }
      return blob;
    }
    case 'arraybuffer': {
      if (typeof value.base64 !== 'string') throw new Error('Ungültiger ArrayBuffer im Backup.');
      return base64ToBytes(value.base64).buffer;
    }
    case 'typedarray':
    case 'dataview': {
      if (typeof value.base64 !== 'string' || typeof value.name !== 'string') throw new Error('Ungültiger TypedArray im Backup.');
      const bytes = base64ToBytes(value.base64);
      if (value.$type === 'dataview') return new DataView(bytes.buffer);
      const constructors: Record<string, new (buffer: ArrayBuffer) => ArrayBufferView> = {
        Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array,
        ...(typeof BigInt64Array !== 'undefined' ? { BigInt64Array } : {}),
        ...(typeof BigUint64Array !== 'undefined' ? { BigUint64Array } : {}),
      };
      const Constructor = constructors[value.name];
      if (!Constructor) throw new Error('Nicht unterstützter TypedArray im Backup.');
      return new Constructor(bytes.buffer);
    }
    case 'array':
      if (!Array.isArray(value.value)) throw new Error('Ungültige Liste im Backup.');
      return Promise.all(value.value.map(decode));
    case 'object': {
      if (!Array.isArray(value.value)) throw new Error('Ungültiger Datensatz im Backup.');
      const result: Record<string, unknown> = {};
      for (const entry of value.value) {
        if (!Array.isArray(entry) || typeof entry[0] !== 'string') throw new Error('Ungültiger Objektschlüssel im Backup.');
        if (CREDENTIAL_KEY.test(entry[0])) throw new Error('Die Backup-Datei enthält ein als Zugangsdatenfeld erkanntes Feld.');
        Object.defineProperty(result, entry[0], { value: await decode(entry[1]), enumerable: true, configurable: true, writable: true });
      }
      return result;
    }
    case 'map': {
      if (!Array.isArray(value.value)) throw new Error('Ungültige Map im Backup.');
      const result = new Map();
      for (const entry of value.value) {
        if (!Array.isArray(entry) || entry.length !== 2) throw new Error('Ungültiger Map-Eintrag im Backup.');
        result.set(await decode(entry[0]), await decode(entry[1]));
      }
      return result;
    }
    case 'set':
      if (!Array.isArray(value.value)) throw new Error('Ungültige Set-Liste im Backup.');
      return new Set(await Promise.all(value.value.map(decode)));
    case 'boxed': {
      if (typeof value.value !== 'string' && typeof value.value !== 'number' && typeof value.value !== 'boolean') throw new Error('Ungültiger primitiver Objektwert im Backup.');
      if (value.name === 'Number') return new Number(value.value);
      if (value.name === 'String') return new String(value.value);
      if (value.name === 'Boolean') return new Boolean(value.value);
      throw new Error('Unbekannter primitiver Objektwert im Backup.');
    }
    default: throw new Error('Die Backup-Datei enthält einen nicht unterstützten Datentyp.');
  }
}

function currentAppDatabaseNames(): Promise<string[]> {
  const factory = indexedDB as IDBFactory & { databases?: () => Promise<Array<{ name?: string }>> };
  if (factory.databases) return factory.databases().then(items => items.map(item => item.name).filter((name): name is string => Boolean(name?.startsWith(APP_PREFIX))));
  return Promise.resolve(KNOWN_DATABASES);
}

function openExistingDatabase(name: string): Promise<IDBDatabase | undefined> {
  return new Promise((resolve, reject) => {
    let created = false;
    const request = indexedDB.open(name);
    request.onupgradeneeded = event => {
      if ((event as IDBVersionChangeEvent).oldVersion === 0) {
        created = true;
        request.transaction?.abort();
      }
    };
    request.onsuccess = () => {
      if (created) {
        request.result.close();
        void deleteDatabase(name).then(() => resolve(undefined), reject);
      } else resolve(request.result);
    };
    request.onerror = () => created ? resolve(undefined) : reject(request.error ?? new Error(`Datenbank ${name} konnte nicht geöffnet werden.`));
  });
}

function deleteDatabase(name: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error(`Datenbank ${name} konnte nicht entfernt werden.`));
    request.onblocked = () => reject(new Error(`Datenbank ${name} ist noch geöffnet. Schließe weitere App-Tabs und versuche es erneut.`));
  });
}

async function exportDatabase(name: string, counts: Counts): Promise<DatabaseDump | undefined> {
  const db = await openExistingDatabase(name);
  if (!db) return undefined;
  try {
    const stores: StoreDump[] = [];
    for (const storeName of [...db.objectStoreNames]) {
      const rows = await new Promise<Array<{ key: IDBValidKey; value: unknown }>>((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const records: Array<{ key: IDBValidKey; value: unknown }> = [];
        const request = store.openCursor();
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) return;
          records.push({ key: cursor.primaryKey, value: cursor.value });
          cursor.continue();
        };
        transaction.oncomplete = () => resolve(records);
        transaction.onerror = () => reject(transaction.error ?? new Error(`Store ${storeName} konnte nicht gelesen werden.`));
        transaction.onabort = () => reject(transaction.error ?? new Error(`Lesen von ${storeName} wurde abgebrochen.`));
      });
      const schema = db.transaction(storeName, 'readonly').objectStore(storeName);
      const indexes = [...schema.indexNames].map(indexName => {
        const index = schema.index(indexName);
        return { name: index.name, keyPath: index.keyPath as string | string[], unique: index.unique, multiEntry: index.multiEntry };
      });
      const records: StoreRecord[] = [];
      for (const row of rows) records.push({ key: await encode(row.key, counts), value: await encode(row.value, counts) });
      stores.push({ name: storeName, keyPath: schema.keyPath as string | string[] | null, autoIncrement: schema.autoIncrement, indexes, records });
    }
    return { name: db.name, version: db.version, stores };
  } finally { db.close(); }
}

function parseLocalValue(value: string, counts: Counts) {
  try {
    const parsed: unknown = JSON.parse(value);
    return JSON.stringify(stripCredentials(parsed, counts));
  } catch (error) {
    if (error instanceof SyntaxError && !hasSecret(value)) return value;
    throw error;
  }
}

function stripCredentials(value: unknown, counts: Counts): unknown {
  if (Array.isArray(value)) return value.map(item => stripCredentials(item, counts));
  if (isObject(value)) {
    const safe: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) if (!shouldOmit(key, counts)) safe[key] = stripCredentials(item, counts);
    return safe;
  }
  if (typeof value === 'string' && hasSecret(value)) throw new Error('Ein Wert ähnelt einem API-Key oder Zugriffstoken. Die Sicherung wurde zum Schutz nicht erstellt.');
  return value;
}

export async function createBackup(): Promise<BackupDocument> {
  const counts: Counts = { omitted: 0, blobs: 0, blobBytes: 0 };
  const localStorageEntries: BackupDocument['localStorage'] = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key?.startsWith(APP_PREFIX) || shouldOmit(key, counts)) continue;
    const value = localStorage.getItem(key);
    if (value !== null) localStorageEntries.push({ key, value: parseLocalValue(value, counts) });
  }
  const databases: DatabaseDump[] = [];
  for (const name of await currentAppDatabaseNames()) {
    const exported = await exportDatabase(name, counts);
    if (exported) databases.push(exported);
  }
  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    backupDate: new Date().toISOString(),
    applicationDataVersion: 'workspace-v2; artifacts-v1; configuration-v5; IndexedDB-v1',
    origin: location.origin,
    omittedCredentialFields: counts.omitted,
    localStorage: localStorageEntries,
    databases,
  };
}

export function backupSummary(backup: BackupDocument) {
  let records = 0;
  let stores = 0;
  let blobs = 0;
  let blobBytes = 0;
  for (const database of backup.databases) for (const store of database.stores) {
    stores += 1;
    records += store.records.length;
    for (const row of store.records) {
      const count = countBlobs(row.value);
      blobs += count.count;
      blobBytes += count.bytes;
    }
  }
  return { localStorageKeys: backup.localStorage.length, databases: backup.databases.length, stores, records, blobs, blobBytes, omittedCredentialFields: backup.omittedCredentialFields };
}

function countBlobs(value: unknown): { count: number; bytes: number } {
  if (Array.isArray(value)) return value.reduce((sum, item) => { const next = countBlobs(item); return { count: sum.count + next.count, bytes: sum.bytes + next.bytes }; }, { count: 0, bytes: 0 });
  if (!isObject(value)) return { count: 0, bytes: 0 };
  if ((value.$type === 'blob' || value.$type === 'file') && typeof value.size === 'number') return { count: 1, bytes: value.size };
  return Object.values(value).reduce<{ count: number; bytes: number }>((sum, item) => { const next = countBlobs(item); return { count: sum.count + next.count, bytes: sum.bytes + next.bytes }; }, { count: 0, bytes: 0 });
}

function assertBackupShape(value: unknown): asserts value is BackupDocument {
  if (!isObject(value) || value.format !== BACKUP_FORMAT || value.formatVersion !== BACKUP_FORMAT_VERSION) throw new Error('Das Dateiformat wird nicht unterstützt.');
  if (typeof value.backupDate !== 'string' || Number.isNaN(Date.parse(value.backupDate)) || typeof value.applicationDataVersion !== 'string' || typeof value.origin !== 'string' || typeof value.omittedCredentialFields !== 'number' || value.omittedCredentialFields < 0) throw new Error('Backup-Metadaten fehlen oder sind ungültig.');
  if (!Array.isArray(value.localStorage) || !Array.isArray(value.databases)) throw new Error('Die Backup-Datei ist unvollständig.');
  const localKeys = new Set<string>();
  for (const entry of value.localStorage) {
    if (!isObject(entry) || typeof entry.key !== 'string' || !entry.key.startsWith(APP_PREFIX) || CREDENTIAL_KEY.test(entry.key) || typeof entry.value !== 'string' || localKeys.has(entry.key)) throw new Error('Die Backup-Datei enthält einen ungültigen localStorage-Eintrag.');
    try { assertNoCredentialData(JSON.parse(entry.value)); }
    catch (error) {
      if (error instanceof SyntaxError && !hasSecret(entry.value)) { /* Preserve non-JSON app values as strings. */ }
      else throw error;
    }
    localKeys.add(entry.key);
  }
  const databaseNames = new Set<string>();
  for (const database of value.databases) {
    if (!isObject(database) || typeof database.name !== 'string' || !database.name.startsWith(APP_PREFIX) || databaseNames.has(database.name) || typeof database.version !== 'number' || !Number.isInteger(database.version) || database.version < 1 || !Array.isArray(database.stores)) throw new Error('Die Backup-Datei enthält eine ungültige IndexedDB-Datenbank.');
    databaseNames.add(database.name);
    const storeNames = new Set<string>();
    for (const store of database.stores) {
      if (!isObject(store) || typeof store.name !== 'string' || storeNames.has(store.name) || !Array.isArray(store.records) || !Array.isArray(store.indexes) || typeof store.autoIncrement !== 'boolean') throw new Error('Die Backup-Datei enthält einen ungültigen IndexedDB-Store.');
      if (!(store.keyPath === null || typeof store.keyPath === 'string' || (Array.isArray(store.keyPath) && store.keyPath.length > 0 && store.keyPath.every(key => typeof key === 'string')))) throw new Error('Die Backup-Datei enthält einen ungültigen Store-Schlüsselpfad.');
      storeNames.add(store.name);
      for (const index of store.indexes) if (!isObject(index) || typeof index.name !== 'string' || typeof index.unique !== 'boolean' || typeof index.multiEntry !== 'boolean' || !(typeof index.keyPath === 'string' || (Array.isArray(index.keyPath) && index.keyPath.length > 0 && index.keyPath.every(key => typeof key === 'string')))) throw new Error('Die Backup-Datei enthält einen ungültigen Index.');
      for (const record of store.records) if (!isObject(record) || record.key === undefined || !('value' in record)) throw new Error('Die Backup-Datei enthält einen ungültigen Datensatz.');
    }
  }
}

function assertNoCredentialData(value: unknown): void {
  if (typeof value === 'string') {
    if (hasSecret(value)) throw new Error('Die Backup-Datei enthält einen Wert, der wie ein Zugriffstoken aussieht.');
    return;
  }
  if (Array.isArray(value)) { value.forEach(assertNoCredentialData); return; }
  if (isObject(value)) for (const [key, item] of Object.entries(value)) {
    if (CREDENTIAL_KEY.test(key)) throw new Error('Die Backup-Datei enthält ein als Zugangsdatenfeld erkanntes Feld.');
    assertNoCredentialData(item);
  }
}

async function decodeBackup(backup: BackupDocument): Promise<DecodedBackup> {
  const databases: DecodedDatabase[] = [];
  for (const database of backup.databases) {
    const stores: DecodedStore[] = [];
    for (const store of database.stores) {
      const decodedRecords = [];
      for (const record of store.records) {
        const key = await decode(record.key);
        const value = await decode(record.value);
        if (!isValidIDBKey(key)) throw new Error(`Ein Schlüssel im Store ${store.name} ist ungültig.`);
        if (store.keyPath !== null && !hasKeyPath(value, store.keyPath)) throw new Error(`Ein Datensatz im Store ${store.name} besitzt keinen passenden Schlüsselpfad.`);
        decodedRecords.push({ key, value });
      }
      stores.push({ ...store, decodedRecords });
    }
    databases.push({ name: database.name, version: database.version, stores });
  }
  return { ...backup, databases };
}

function isValidIDBKey(value: unknown): value is IDBValidKey {
  if (typeof value === 'string') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (value instanceof Date) return !Number.isNaN(value.getTime());
  if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) return true;
  if (Array.isArray(value)) return value.length > 0 && value.every(isValidIDBKey);
  return false;
}

function hasKeyPath(value: unknown, keyPath: string | string[]) {
  if (Array.isArray(keyPath)) return true;
  if (!isObject(value)) return false;
  return keyPath.split('.').every(part => {
    if (!isObject(value)) return false;
    value = value[part];
    return value !== undefined;
  });
}

export async function validateBackup(text: string): Promise<BackupDocument> {
  let parsed: unknown;
  try { parsed = JSON.parse(text); }
  catch { throw new Error('Die Datei enthält kein gültiges JSON.'); }
  assertBackupShape(parsed);
  await decodeBackup(parsed);
  return parsed;
}

async function writeDatabase(database: DecodedDatabase) {
  await deleteDatabase(database.name);
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(database.name, database.version);
    request.onupgradeneeded = () => {
      for (const store of database.stores) {
        const options: IDBObjectStoreParameters = { autoIncrement: store.autoIncrement };
        if (store.keyPath !== null) options.keyPath = store.keyPath;
        const objectStore = request.result.createObjectStore(store.name, options);
        for (const index of store.indexes) objectStore.createIndex(index.name, index.keyPath, { unique: index.unique, multiEntry: index.multiEntry });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error(`Datenbank ${database.name} konnte nicht angelegt werden.`));
  });
  try {
    if (!database.stores.length) return;
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(database.stores.map(store => store.name), 'readwrite');
      for (const storeDump of database.stores) {
        const store = transaction.objectStore(storeDump.name);
        for (const record of storeDump.decodedRecords) {
          if (store.keyPath === null) store.put(record.value, record.key);
          else store.put(record.value);
        }
      }
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error(`Datenbank ${database.name} konnte nicht wiederhergestellt werden.`));
      transaction.onabort = () => reject(transaction.error ?? new Error(`Wiederherstellung von ${database.name} wurde abgebrochen.`));
    });
  } finally { db.close(); }
}

async function applyBackup(backup: DecodedBackup) {
  const existingNames = await currentAppDatabaseNames();
  const incomingNames = new Set(backup.databases.map(database => database.name));
  for (const database of backup.databases) await writeDatabase(database);
  for (const name of existingNames) if (!incomingNames.has(name)) await deleteDatabase(name);
  const keysToRemove: string[] = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith(APP_PREFIX) && !CREDENTIAL_KEY.test(key)) keysToRemove.push(key);
  }
  for (const key of keysToRemove) localStorage.removeItem(key);
  for (const entry of backup.localStorage) localStorage.setItem(entry.key, entry.value);
}

export function downloadBackup(backup: BackupDocument, filename: string) {
  const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function restoreBackup(backup: BackupDocument) {
  const incoming = await decodeBackup(backup);
  const safetyCopy = await createBackup();
  const restoreStamp = new Date().toISOString().replaceAll(':', '-').slice(0, 19);
  const safetyName = `self-marketing-vor-wiederherstellung-${restoreStamp}.json`;
  downloadBackup(safetyCopy, safetyName);
  try {
    await applyBackup(incoming);
  } catch (error) {
    try { await applyBackup(await decodeBackup(safetyCopy)); }
    catch (rollbackError) {
      throw new Error(`Import fehlgeschlagen und die automatische Rücksicherung konnte nicht abgeschlossen werden. Das zuvor heruntergeladene Sicherheitsbackup „${safetyName}“ enthält den Ausgangsstand. ${rollbackError instanceof Error ? rollbackError.message : ''}`);
    }
    throw new Error(`Import fehlgeschlagen. Der vorherige Datenstand wurde automatisch wiederhergestellt. Sicherheitsbackup: ${safetyName}. ${error instanceof Error ? error.message : ''}`);
  }
  return safetyName;
}
