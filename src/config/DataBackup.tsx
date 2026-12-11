import { useRef, useState } from 'react';
import { Database, Download, ShieldCheck, Upload } from 'lucide-react';
import { backupSummary, createBackup, downloadBackup, restoreBackup, validateBackup, type BackupDocument } from '../backup';

const dateFormat = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
const byteFormat = new Intl.NumberFormat('de-DE');

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${byteFormat.format(bytes)} Byte`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toLocaleString('de-DE', { maximumFractionDigits: 1 })} KB`;
  return `${(bytes / (1024 * 1024)).toLocaleString('de-DE', { maximumFractionDigits: 1 })} MB`;
}

function backupFilename(date: string) {
  return `self-marketing-backup-${date.slice(0, 10)}.json`;
}

export function DataBackup() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [backup, setBackup] = useState<BackupDocument>();
  const [filename, setFilename] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function exportData() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const current = await createBackup();
      downloadBackup(current, backupFilename(current.backupDate));
      const summary = backupSummary(current);
      setNotice(`Backup erstellt: ${summary.localStorageKeys} localStorage-Einträge, ${summary.records} IndexedDB-Datensätze und ${summary.blobs} Binärdateien (${formatBytes(summary.blobBytes)}).`);
      if (summary.omittedCredentialFields) setNotice(currentNotice => `${currentNotice} ${summary.omittedCredentialFields} als Zugangsdaten erkannte Felder wurden ausgelassen.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Das Backup konnte nicht erstellt werden.');
    } finally { setBusy(false); }
  }

  async function readBackup(file?: File) {
    setBackup(undefined);
    setFilename('');
    setError('');
    setNotice('');
    if (!file) return;
    setBusy(true);
    try {
      const validated = await validateBackup(await file.text());
      setBackup(validated);
      setFilename(file.name);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Die Backup-Datei konnte nicht validiert werden.');
    } finally { setBusy(false); }
  }

  async function restore() {
    if (!backup) return;
    const summary = backupSummary(backup);
    const confirmed = window.confirm(
      `Die bestehende Anwendungssicherung wird durch „${filename}“ ersetzt.\n\n` +
      `${summary.localStorageKeys} localStorage-Einträge, ${summary.databases} IndexedDB-Datenbanken, ${summary.stores} Stores, ` +
      `${summary.records} Datensätze und ${summary.blobs} Binärdateien (${formatBytes(summary.blobBytes)}).\n\n` +
      'Vor dem Überschreiben wird der aktuelle Datenbestand als Sicherheitsbackup heruntergeladen. Möchtest du fortfahren?',
    );
    if (!confirmed) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const safetyName = await restoreBackup(backup);
      setNotice(`Wiederherstellung abgeschlossen. Der vorherige Datenstand wurde als „${safetyName}“ gesichert. Die Anwendung wird aktualisiert.`);
      window.setTimeout(() => window.location.reload(), 900);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Die Wiederherstellung ist fehlgeschlagen.');
    } finally { setBusy(false); }
  }

  const summary = backup && backupSummary(backup);
  return <section className="card config-panel data-backup" aria-labelledby="backup-title">
    <div className="backup-heading">
      <div><h2 id="backup-title">Datensicherung</h2><p className="config-muted">Sichert lokale Anwendungsdaten und Dateianhänge in einer portablen Datei. Zugangsdatenfelder werden ausgelassen; bei einem erkannten Key-Muster wird der Export gestoppt.</p></div>
      <Database size={19} aria-hidden="true" />
    </div>
    <div className="config-actions">
      <button type="button" className="primary" disabled={busy} onClick={() => void exportData()}><Download size={15} /> Vollständiges Backup erstellen</button>
      <button type="button" className="secondary" disabled={busy} onClick={() => fileInput.current?.click()}><Upload size={15} /> Backup-Datei prüfen</button>
      <input ref={fileInput} className="backup-file-input" type="file" accept=".json,application/json" aria-label="Backup-Datei auswählen" disabled={busy} onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        void readBackup(file);
      }} />
    </div>
    <p className="config-muted">Die Sicherung umfasst alle `self-marketing-*` localStorage-Einträge und IndexedDB-Datenbanken dieses App-Origins. Die Datei enthält Inhalte und Anhänge; bewahre sie lokal an einem geschützten Ort auf und halte sie aus Git heraus.</p>
    {busy && <p role="status" className="config-muted">Daten werden verarbeitet …</p>}
    {error && <p role="alert" className="error">{error}</p>}
    {notice && <p role="status" className="notice">{notice}</p>}
    {backup && summary && <section className="backup-preview" aria-labelledby="backup-preview-title">
      <div className="backup-heading"><h3 id="backup-preview-title">Geprüfter Datenbestand</h3><ShieldCheck size={17} aria-hidden="true" /></div>
      <p><strong>{filename}</strong></p>
      <p className="config-muted">Backup vom {dateFormat.format(new Date(backup.backupDate))} · Format v{backup.formatVersion} · {backup.applicationDataVersion}</p>
      <ul className="backup-summary">
        <li>{summary.localStorageKeys} localStorage-Einträge</li>
        <li>{summary.databases} IndexedDB-Datenbanken · {summary.stores} Stores · {summary.records} Datensätze</li>
        <li>{summary.blobs} Binärdateien · {formatBytes(summary.blobBytes)}</li>
        {summary.omittedCredentialFields > 0 && <li>{summary.omittedCredentialFields} erkannte Zugangsdatenfelder ausgelassen</li>}
      </ul>
      <p className="config-muted"><strong>localStorage:</strong> {backup.localStorage.map(entry => entry.key).join(', ') || 'keine Einträge'}</p>
      {backup.databases.map(database => <p className="config-muted" key={database.name}><strong>{database.name}</strong>: {database.stores.map(store => `${store.name} (${store.records.length})`).join(', ') || 'keine Stores'}</p>)}
      <p className="backup-warning">Die Wiederherstellung ersetzt die vorhandenen Anwendungsdaten. Vorher wird automatisch ein Sicherheitsbackup heruntergeladen; bei einem Fehler versucht die Anwendung, den bisherigen Stand zurückzuspielen.</p>
      <div className="config-actions"><button type="button" className="primary" disabled={busy} onClick={() => void restore()}>Datenbestand wiederherstellen</button><button type="button" className="secondary" disabled={busy} onClick={() => { setBackup(undefined); setFilename(''); setError(''); }}>Abbrechen</button></div>
    </section>}
  </section>;
}
