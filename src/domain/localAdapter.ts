import type { AnyDomainRecord, DomainManifest, DomainSnapshot, LegacyApplicationData, LegacyPayload, RecordKind } from './model';
import { DOMAIN_SCHEMA_VERSION } from './model';
import { migrateLegacyData } from './migration';
import type { DomainRepositories, RecordFor, Repository } from './repositories';

const DOMAIN_DATABASE = 'self-marketing-domain';
const DOMAIN_DATABASE_VERSION = 1;
const APP_STORAGE_PREFIX = 'self-marketing-';

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB-Anfrage fehlgeschlagen.'));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB-Transaktion abgebrochen.'));
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB-Transaktion fehlgeschlagen.'));
  });
}

function openDatabase(name: string, storeName: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(storeName)) request.result.createObjectStore(storeName);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error(`Datenbank ${name} konnte nicht geöffnet werden.`));
    request.onblocked = () => reject(new Error(`Datenbank ${name} ist durch einen anderen Tab blockiert.`));
  });
}

function openDomainDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DOMAIN_DATABASE, DOMAIN_DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains('records')) database.createObjectStore('records');
      if (!database.objectStoreNames.contains('legacy')) database.createObjectStore('legacy');
      if (!database.objectStoreNames.contains('metadata')) database.createObjectStore('metadata');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Die lokale Domänendatenbank konnte nicht geöffnet werden.'));
    request.onblocked = () => reject(new Error('Die lokale Domänendatenbank ist durch einen anderen Tab blockiert.'));
  });
}

function recordKey(record: Pick<AnyDomainRecord, 'kind' | 'id'>) { return `${record.kind}:${record.id}`; }

async function readConfiguration(): Promise<unknown> {
  const db = await openDatabase('self-marketing-configuration', 'configuration');
  try {
    return await requestResult(db.transaction('configuration').objectStore('configuration').get('workspace'));
  } finally { db.close(); }
}

async function readFileMetadata(): Promise<LegacyApplicationData['files']> {
  const db = await openDatabase('self-marketing-files', 'files');
  try {
    return await new Promise((resolve, reject) => {
      const entries: LegacyApplicationData['files'] = [];
      const transaction = db.transaction('files');
      const cursorRequest = transaction.objectStore('files').openCursor();
      cursorRequest.onsuccess = () => {
        const cursor = cursorRequest.result;
        if (!cursor) { resolve(entries); return; }
        const value = cursor.value;
        const file = value instanceof Blob ? value as File : undefined;
        entries.push({
          id: String(cursor.primaryKey), ...(file?.name ? { name: file.name } : {}), ...(file?.type ? { type: file.type } : {}),
          ...(file && 'lastModified' in file ? { lastModified: file.lastModified } : {}),
        });
        cursor.continue();
      };
      cursorRequest.onerror = () => reject(cursorRequest.error ?? new Error('Dateimetadaten konnten nicht gelesen werden.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Lesen der Dateimetadaten wurde abgebrochen.'));
    });
  } finally { db.close(); }
}

export class LocalPersistenceAdapter {
  readonly repositories: DomainRepositories;

  constructor() {
    this.repositories = {
      ideas: this.repository('idea'), masterContents: this.repository('master-content'),
      contentArtifacts: this.repository('content-artifact'), publications: this.repository('publication'),
      sources: this.repository('source'), assets: this.repository('asset'),
      conversations: this.repository('conversation'), messages: this.repository('message'),
      brandProfiles: this.repository('brand-profile'), agentProfiles: this.repository('agent-profile'),
      topics: this.repository('topic'),
    };
  }

  /** Reads the existing stores and atomically writes a repeatable, non-destructive domain projection. */
  async migrateLegacyData(now?: string): Promise<DomainManifest> {
    const localStorageData: Record<string, string> = {};
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key?.startsWith(APP_STORAGE_PREFIX)) {
        const value = localStorage.getItem(key);
        if (value !== null) localStorageData[key] = value;
      }
    }
    const [configuration, files] = await Promise.all([readConfiguration(), readFileMetadata()]);
    const snapshot = migrateLegacyData({ localStorage: localStorageData, configuration, files }, now);
    validateSnapshot(snapshot);
    const result = await this.writeSnapshotAtomically(snapshot);
    if (result.created) await this.verifySnapshot(snapshot);
    return result.manifest;
  }

  async getManifest(): Promise<DomainManifest | undefined> {
    const db = await openDomainDatabase();
    try { return await requestResult(db.transaction('metadata').objectStore('metadata').get('manifest')) as DomainManifest | undefined; }
    finally { db.close(); }
  }

  private repository<K extends RecordKind>(kind: K): Repository<RecordFor<K>> {
    return {
      get: async (id) => {
        const db = await openDomainDatabase();
        try { return await requestResult(db.transaction('records').objectStore('records').get(`${kind}:${id}`)) as RecordFor<K> | undefined; }
        finally { db.close(); }
      },
      list: async () => {
        const db = await openDomainDatabase();
        try {
          const records = await requestResult(db.transaction('records').objectStore('records').getAll()) as AnyDomainRecord[];
          return records.filter(record => record.kind === kind) as RecordFor<K>[];
        } finally { db.close(); }
      },
      save: async (record) => {
        if (record.kind !== kind || !record.id) throw new Error('Der Record passt nicht zu diesem Repository.');
        const db = await openDomainDatabase();
        try {
          const transaction = db.transaction('records', 'readwrite');
          transaction.objectStore('records').put(record, recordKey(record));
          await transactionDone(transaction);
        } finally { db.close(); }
      },
      remove: async (id) => {
        const db = await openDomainDatabase();
        try {
          const transaction = db.transaction('records', 'readwrite');
          transaction.objectStore('records').delete(`${kind}:${id}`);
          await transactionDone(transaction);
        } finally { db.close(); }
      },
    };
  }

  private async writeSnapshotAtomically(snapshot: DomainSnapshot): Promise<{ manifest: DomainManifest; created: boolean }> {
    const db = await openDomainDatabase();
    try {
      const transaction = db.transaction(['records', 'legacy', 'metadata'], 'readwrite');
      const records = transaction.objectStore('records');
      const legacy = transaction.objectStore('legacy');
      const metadata = transaction.objectStore('metadata');
      let result: { manifest: DomainManifest; created: boolean } | undefined;
      let conflict: Error | undefined;
      const currentRequest = metadata.get('manifest');
      currentRequest.onsuccess = () => {
        const existing = currentRequest.result as DomainManifest | undefined;
        if (existing) {
          if (existing.sourceFingerprint !== snapshot.manifest.sourceFingerprint) {
            conflict = new Error('Der lokale Quellbestand hat sich seit der Migration geändert. Die bestehende Domänenprojektion bleibt unverändert.');
            transaction.abort();
            return;
          }
          result = { manifest: existing, created: false };
          return;
        }
        records.clear(); legacy.clear(); metadata.clear();
        snapshot.records.forEach(record => records.put(record, recordKey(record)));
        snapshot.legacyPayloads.forEach(payload => legacy.put(payload, payload.id));
        metadata.put(snapshot.manifest, 'manifest');
        result = { manifest: snapshot.manifest, created: true };
      };
      try { await transactionDone(transaction); }
      catch (error) { throw conflict ?? error; }
      if (!result) throw new Error('Die lokale Migration wurde ohne Ergebnis beendet.');
      return result;
    } finally { db.close(); }
  }

  private async verifySnapshot(expected: DomainSnapshot) {
    const db = await openDomainDatabase();
    try {
      const transaction = db.transaction(['records', 'legacy', 'metadata']);
      const [records, legacyPayloads, manifest] = await Promise.all([
        requestResult(transaction.objectStore('records').getAll()) as Promise<AnyDomainRecord[]>,
        requestResult(transaction.objectStore('legacy').getAll()) as Promise<LegacyPayload[]>,
        requestResult(transaction.objectStore('metadata').get('manifest')) as Promise<DomainManifest | undefined>,
      ]);
      if (!manifest || manifest.sourceFingerprint !== expected.manifest.sourceFingerprint || legacyPayloads.length !== expected.legacyPayloads.length) {
        throw new Error('Die lokale Migration konnte nicht vollständig verifiziert werden. Quelldaten sind unverändert erhalten.');
      }
      const recordKeys = new Set(records.map(recordKey));
      const legacyIds = new Set(legacyPayloads.map(payload => payload.id));
      if (expected.records.some(record => !recordKeys.has(recordKey(record))) || expected.legacyPayloads.some(payload => !legacyIds.has(payload.id))) {
        throw new Error('IDs der migrierten Records oder Legacy-Payloads stimmen nicht überein. Quelldaten sind unverändert erhalten.');
      }
      const counts: Partial<Record<RecordKind, number>> = {};
      records.forEach(record => { counts[record.kind] = (counts[record.kind] ?? 0) + 1; });
      const kinds = new Set([...Object.keys(counts), ...Object.keys(expected.manifest.recordCounts)]) as Set<RecordKind>;
      if ([...kinds].some(kind => counts[kind] !== expected.manifest.recordCounts[kind])) {
        throw new Error('Die Anzahl migrierter Records stimmt nicht mit dem Prüfsnapshot überein. Quelldaten sind unverändert erhalten.');
      }
    } finally { db.close(); }
  }
}

function validateSnapshot(snapshot: DomainSnapshot) {
  if (snapshot.schemaVersion !== DOMAIN_SCHEMA_VERSION || snapshot.manifest.schemaVersion !== DOMAIN_SCHEMA_VERSION) {
    throw new Error('Nicht unterstützte Domänenschema-Version.');
  }
  const seen = new Set<string>();
  for (const record of snapshot.records) {
    const key = recordKey(record);
    if (!record.id || seen.has(key)) throw new Error(`Fehlende oder doppelte Record-ID: ${key}`);
    seen.add(key);
  }
}

export function legacyPayloadId(source: LegacyPayload['source'], key: string) { return `${source}:${key}`; }
