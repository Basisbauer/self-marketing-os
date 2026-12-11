import { useState } from 'react';
import { Copy, Download, History, Upload } from 'lucide-react';
import type { BrandProfile, ProfileBundle, ProfileVersion } from './model';
import { download } from './repository';
import { parseProfileBundle } from './validation';

interface Props {
  profile?: BrandProfile;
  versions: ProfileVersion[];
  onDuplicate: (profile: BrandProfile) => Promise<string | undefined>;
  onImport: (bundle: ProfileBundle) => Promise<string | undefined>;
  onExport: (profile: BrandProfile) => ProfileBundle;
  onRestore: (id: string) => Promise<boolean>;
  onCheckpoint: (id: string, label: string) => Promise<boolean>;
  showImport?: boolean;
  showDuplicate?: boolean;
}

export function ProfileManagement({ profile, versions, onDuplicate, onImport, onExport, onRestore, onCheckpoint, showImport = true, showDuplicate = true }: Props) {
  const [label, setLabel] = useState('');
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const [allVersions, setAllVersions] = useState(false);
  const profileVersions = profile && !allVersions ? versions.filter(version => version.profile.id === profile.id) : versions;
  return <section className="config-stack config-divider" aria-label="Profilverwaltung">
    <div className="config-actions">
      {showImport && <label className="secondary config-upload"><Upload size={15} /> Profil importieren
        <input type="file" accept=".json,application/json" aria-label="Profil importieren" disabled={reading} onChange={async event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          setError('');
          setReading(true);
          try { await onImport(parseProfileBundle(JSON.parse(await file.text()))); }
          catch (error) { setError(error instanceof SyntaxError ? 'Die Profildatei enthält kein gültiges JSON.' : error instanceof Error ? error.message : 'Die Profildatei konnte nicht gelesen werden.'); }
          finally { setReading(false); }
        }} />
      </label>}
      {profile && <>
        {showDuplicate && <button type="button" className="secondary" onClick={() => void onDuplicate(profile)}><Copy size={15} /> Profil duplizieren</button>}
        <button type="button" className="secondary" onClick={() => download(
          new Blob([JSON.stringify(onExport(profile), null, 2)], { type: 'application/json' }), 'self-marketing-brand-profile.json',
        )}><Download size={15} /> Profil exportieren</button>
      </>}
    </div>
    {error && <p className="error" role="alert">{error}</p>}
    <details className="config-profile-history">
      <summary>Profilversionen</summary>
      {profile && <label className="config-inline-check"><input type="checkbox" checked={allVersions} onChange={event => setAllVersions(event.target.checked)} /> Versionen aller Profile anzeigen</label>}
      {profile && <form className="config-actions" onSubmit={async event => {
        event.preventDefault();
        if (label.trim() && await onCheckpoint(profile.id, label.trim())) setLabel('');
      }}>
        <label className="config-control">Name der Profilversion<input value={label} onChange={event => setLabel(event.target.value)} /></label>
        <button className="secondary" type="submit" disabled={!label.trim()}><History size={15} /> Profilversion markieren</button>
      </form>}
      <ul className="config-list">{[...profileVersions].reverse().map(version => <li key={version.id}>
        <div><h3>{version.label}</h3><p>{version.profile.name} · <time dateTime={version.date}>{new Date(version.date).toLocaleString('de-DE')}</time></p></div>
        <button type="button" className="secondary" onClick={() => {
          if (window.confirm(`Profilversion „${version.label}“ wiederherstellen?`)) void onRestore(version.id);
        }}>Profilversion wiederherstellen</button>
      </li>)}</ul>
    </details>
  </section>;
}
