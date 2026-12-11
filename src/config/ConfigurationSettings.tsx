import { useRef, useState } from 'react';
import { Download, History, Upload } from 'lucide-react';
import { trackAgentVersions } from './agents';
import { ModelFields } from './AgentFields';
import { AgentToolsEditor } from './AgentToolsEditor';
import type { ModelSettings, ToolSettings } from './agentModel';
import { BrandFoundation } from './BrandFoundation';
import { ReferenceLibrary } from './ReferenceLibrary';
import { newProfileVersion, newVersion, upsert, type Configuration, type ConfigurationBundle } from './model';
import { download, updateBundle } from './repository';
import { parseBundle } from './validation';
import { copyProfile, exportProfile, restoreProfile, trackProfileVersions } from './profiles';

const tabs = ['Brand Foundation', 'Reference Library', 'Versionen & JSON'] as const;
const dateFormat = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'medium' });

interface VersionProps {
  bundle: ConfigurationBundle;
  onRules: (rules: string) => Promise<boolean>;
  onModel: (settings: ModelSettings) => Promise<boolean>;
  onTools: (settings: ToolSettings) => Promise<boolean>;
  onCatalog: (channels: string[], contentFormats: string[]) => Promise<boolean>;
  onCheckpoint: (label: string) => Promise<boolean>;
  onRestore: (id: string) => Promise<boolean>;
  onImport: (bundle: ConfigurationBundle) => Promise<boolean>;
}

function Versions({ bundle, onRules, onModel, onTools, onCatalog, onCheckpoint, onRestore, onImport }: VersionProps) {
  const [globalModel, setGlobalModel] = useState<ModelSettings>();
  const [globalTools, setGlobalTools] = useState<ToolSettings>();
  const [rules, setRules] = useState<string>();
  const [label, setLabel] = useState('');
  const [channels, setChannels] = useState<string>();
  const [formats, setFormats] = useState<string>();
  const [imported, setImported] = useState<{ name: string; bundle: ConfigurationBundle }>();
  const [readError, setReadError] = useState('');
  const [reading, setReading] = useState(false);
  const versions = [...bundle.versions].sort((a, b) => b.date.localeCompare(a.date));
  const names = (input: string) => [...new Set(input.split('\n').map(line => line.trim()).filter(Boolean))];

  return <section className="card config-panel" aria-labelledby="versions-title">
    <h2 id="versions-title">Versionen & JSON</h2>
    <form className="config-form" onSubmit={async event => {
      event.preventDefault();
      if (rules !== undefined && await onRules(rules)) setRules(undefined);
    }}>
      <label className="config-control">Übergreifende Projektregeln<textarea rows={4} value={rules ?? bundle.current.projectRules} onChange={event => setRules(event.target.value)} /></label>
      <button className="primary" type="submit" disabled={rules === undefined || rules === bundle.current.projectRules}>Projektregeln speichern</button>
    </form>
    <details className="config-profile-history">
      <summary>Globale Tools & Integrationen</summary>
      <form className="config-form" onSubmit={async event => {
        event.preventDefault();
        if (globalTools && await onTools(globalTools)) setGlobalTools(undefined);
      }}>
        <AgentToolsEditor value={globalTools ?? bundle.current.toolDefaults} onChange={setGlobalTools} />
        <button className="primary" type="submit" disabled={!globalTools}>Toolstandards speichern</button>
      </form>
    </details>
    <form className="config-form config-divider" onSubmit={async event => {
      event.preventDefault();
      if (await onCatalog(channels === undefined ? bundle.current.channels : names(channels),
        formats === undefined ? bundle.current.contentFormats : names(formats))) {
        setChannels(undefined);
        setFormats(undefined);
      }
    }}>
      <h3>Kanäle und Content-Formate</h3>
      <div className="config-fields">
        <label>Kanäle<textarea rows={3} value={channels ?? bundle.current.channels.join('\n')} onChange={event => setChannels(event.target.value)} /><small>Ein Kanal pro Zeile</small></label>
        <label>Content-Formate<textarea rows={4} value={formats ?? bundle.current.contentFormats.join('\n')} onChange={event => setFormats(event.target.value)} /><small>Ein Format pro Zeile</small></label>
      </div>
      <button className="primary" type="submit" disabled={channels === undefined && formats === undefined}>Kanäle und Formate speichern</button>
    </form>
    <form className="config-form config-divider" onSubmit={async event => {
      event.preventDefault();
      if (globalModel && await onModel(globalModel)) setGlobalModel(undefined);
    }}>
      <h3>Globale Modelleinstellungen</h3>
      <ModelFields value={globalModel ?? bundle.current.modelDefaults} onChange={setGlobalModel} />
      <button className="primary" type="submit" disabled={!globalModel}>Modellstandards speichern</button>
    </form>
    <section className="config-stack config-divider" aria-labelledby="json-title">
      <h3 id="json-title">JSON-Import und -Export</h3>
      <div className="config-actions">
        <button type="button" className="secondary" onClick={() => download(
          new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' }),
          `self-marketing-konfiguration-${new Date().toISOString().slice(0, 10)}.json`,
        )}><Download size={15} /> JSON exportieren</button>
        <label className="secondary config-upload"><Upload size={15} /> JSON auswählen<input type="file" accept=".json,application/json" aria-label="JSON auswählen" disabled={reading} onChange={async event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          setReading(true);
          setImported(undefined);
          setReadError('');
          try { setImported({ name: file.name, bundle: parseBundle(JSON.parse(await file.text())) }); }
          catch (error) { setReadError(error instanceof SyntaxError ? 'Die Datei enthält kein gültiges JSON.' : error instanceof Error ? error.message : 'Die Datei konnte nicht gelesen werden.'); }
          finally { setReading(false); }
        }} /></label>
      </div>
      {readError && <p className="error" role="alert">{readError}</p>}
      {imported && <div className="config-item config-stack">
        <p><strong>{imported.name}</strong> · {imported.bundle.current.profiles.length} Profile, {imported.bundle.current.agents.length} Agenten, {imported.bundle.current.references.length} Referenzen</p>
        <p className="config-muted">Der Import übernimmt den aktiven Konfigurationsstand aus der Datei. Deine bisherigen Stände bleiben in der Versionshistorie verfügbar.</p>
        <div className="config-actions"><button className="primary" type="button" onClick={async () => {
          if (await onImport(imported.bundle)) setImported(undefined);
        }}>Import übernehmen</button><button type="button" className="secondary" onClick={() => setImported(undefined)}>Abbrechen</button></div>
      </div>}
    </section>
    <section className="config-stack config-divider" aria-labelledby="history-title">
      <h3 id="history-title">Versionshistorie</h3>
      <p className="config-muted">Gespeicherte Änderungen erhalten automatisch einen Versionsstand. Eine Wiederherstellung erzeugt einen neuen Stand.</p>
      <form className="config-actions" onSubmit={async event => {
        event.preventDefault();
        if (label.trim() && await onCheckpoint(label.trim())) setLabel('');
      }}>
        <label className="config-control">Versionsname<input required value={label} onChange={event => setLabel(event.target.value)} /></label>
        <button className="secondary" type="submit" disabled={!label.trim()}><History size={15} /> Version markieren</button>
      </form>
      <ul className="config-list">{versions.map(version => <li key={version.id}>
        <div><h3>{version.label}</h3><time dateTime={version.date}>{dateFormat.format(new Date(version.date))}</time></div>
        <button type="button" className="secondary" onClick={() => {
          if (window.confirm(`Version „${version.label}“ wiederherstellen?`)) void onRestore(version.id);
        }}>Wiederherstellen</button>
      </li>)}</ul>
    </section>
  </section>;
}

export function ConfigurationSettings({ topics, bundle, onUpdate, loadError }: {
  topics: string[]; bundle?: ConfigurationBundle; onUpdate: (bundle: ConfigurationBundle) => void; loadError: string;
}) {
  const [tab, setTab] = useState<typeof tabs[number]>('Brand Foundation');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [revision, setRevision] = useState(0);
  const pending = useRef(false);

  async function commit(change: (bundle: ConfigurationBundle) => ConfigurationBundle, message: string, resetEditors = false) {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await updateBundle(previous => trackAgentVersions(trackProfileVersions(change(previous), message), message));
      onUpdate(result);
      if (resetEditors) setRevision(current => current + 1);
      setNotice(message);
      return true;
    } catch (error) {
      setError(error instanceof Error && !(error instanceof DOMException) ? error.message : 'Die Änderung konnte lokal nicht gespeichert werden.');
      return false;
    } finally { pending.current = false; setBusy(false); }
  }

  function save(label: string, change: (config: Configuration) => Configuration) {
    return commit(previous => {
      const current = change(previous.current);
      return { ...previous, current, versions: [...previous.versions, newVersion(current, label)] };
    }, label);
  }

  function saveReference(item: Configuration['references'][number]) {
    return save('Referenz gespeichert', config => {
      const profile = config.profiles.find(profile => profile.id === item.profileId);
      if (!profile || (item.formatId && !profile.formats.some(format => format.id === item.formatId))) {
        throw new Error('Das ausgewählte Profil oder Format ist nicht mehr verfügbar.');
      }
      return { ...config, references: upsert(config.references, item) };
    });
  }

  function deleteReference(id: string) {
    return save('Referenz gelöscht', config => ({ ...config, references: config.references.filter(item => item.id !== id) }));
  }

  if (!bundle) return <p className={loadError ? 'error' : 'config-muted'} role={loadError ? 'alert' : 'status'}>{loadError || 'Konfiguration wird geladen …'}</p>;

  return <section className="config-settings" aria-label="Konfiguration">
    <nav className="config-tabs" aria-label="Konfigurationsbereiche">
      {tabs.map(name => <button key={name} type="button" className={tab === name ? 'config-tab active' : 'config-tab'}
        aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>)}
    </nav>
    {notice && <p className="notice config-status" role="status">{notice}</p>}
    {error && <p className="error" role="alert">{error}</p>}
    <fieldset className="config-editors" key={revision} disabled={busy} aria-label="Konfiguration bearbeiten">
      <div hidden={tab !== 'Brand Foundation'}>
        <BrandFoundation profiles={bundle.current.profiles} topics={topics} contentFormats={bundle.current.contentFormats}
          references={bundle.current.references} onSaveReference={saveReference} onDeleteReference={deleteReference}
          management={{
            versions: bundle.profileVersions,
            onExport: profile => exportProfile(bundle, profile),
            onDuplicate: async profile => {
              const id = crypto.randomUUID();
              const saved = await commit(previous => {
                const next = copyProfile(previous, exportProfile(previous, profile), id, `${profile.name} (Kopie)`, false);
                return { ...next, versions: [...next.versions, newVersion(next.current, 'Profil dupliziert')] };
              }, 'Profil dupliziert');
              return saved ? id : undefined;
            },
            onImport: async imported => {
              const id = crypto.randomUUID();
              const saved = await commit(previous => {
                const next = copyProfile(previous, imported, id, imported.profile.name, true);
                return { ...next, versions: [...next.versions, newVersion(next.current, 'Profil importiert')] };
              }, 'Profil importiert');
              return saved ? id : undefined;
            },
            onCheckpoint: (id, label) => commit(previous => {
              const profile = previous.current.profiles.find(item => item.id === id);
              if (!profile) throw new Error('Das Profil ist nicht mehr verfügbar.');
              const references = previous.current.references.filter(item => item.profileId === id);
              return { ...previous, profileVersions: [...previous.profileVersions, newProfileVersion(profile, references, label)] };
            }, 'Profilversion markiert'),
            onRestore: id => commit(previous => {
              const next = restoreProfile(previous, id);
              return { ...next, versions: [...next.versions, newVersion(next.current, 'Profilversion wiederhergestellt')] };
            }, 'Profilversion wiederhergestellt'),
          }}
          onSave={profile => save('Profil gespeichert', config => ({
            ...config,
            profiles: upsert(config.profiles, profile),
            references: config.references.map(item => item.profileId === profile.id && item.formatId
              && !profile.formats.some(format => format.id === item.formatId) ? { ...item, formatId: '' } : item),
          }))}
          onDelete={id => save('Profil gelöscht', config => ({
            ...config,
            profiles: config.profiles.filter(profile => profile.id !== id),
            references: config.references.filter(item => item.profileId !== id),
            agents: config.agents.map(agent => ({ ...agent, context: {
              ...agent.context,
              profileId: agent.context.profileId === id ? '' : agent.context.profileId,
              allowedProfiles: agent.context.allowedProfiles.filter(profileId => profileId !== id),
              relatedProfileIds: agent.context.relatedProfileIds.filter(profileId => profileId !== id),
              defaultProfileId: agent.context.defaultProfileId === id ? '' : agent.context.defaultProfileId,
            } })),
          }))} />
      </div>
      <div hidden={tab !== 'Reference Library'}>
        <ReferenceLibrary profiles={bundle.current.profiles} references={bundle.current.references} topics={topics}
          onSave={saveReference} onDelete={deleteReference} />
      </div>
      <div hidden={tab !== 'Versionen & JSON'}>
        <Versions bundle={bundle}
          onModel={modelDefaults => save('Globale Modelleinstellungen gespeichert', config => ({ ...config, modelDefaults }))}
          onTools={toolDefaults => save('Globale Toolstandards gespeichert', config => ({ ...config, toolDefaults }))}
          onRules={projectRules => save('Projektregeln gespeichert', config => ({ ...config, projectRules }))}
          onCatalog={(channels, contentFormats) => save('Kanäle und Formate gespeichert', config => ({ ...config, channels, contentFormats }))}
          onCheckpoint={label => commit(previous => ({
            ...previous, versions: [...previous.versions, newVersion(previous.current, label)],
          }), 'Version markiert')}
          onRestore={id => commit(previous => {
            const version = previous.versions.find(item => item.id === id);
            if (!version) throw new Error('Diese Version ist nicht verfügbar.');
            return { ...previous, current: version.snapshot, versions: [...previous.versions, newVersion(version.snapshot, `Wiederhergestellt: ${version.label}`)] };
          }, 'Version wiederhergestellt', true)}
          onImport={imported => commit(previous => {
            const knownIds = new Set(previous.versions.map(version => version.id));
            const newHistory = imported.versions.filter(version => !knownIds.has(version.id));
            const knownProfileIds = new Set(previous.profileVersions.map(version => version.id));
            const knownAgentIds = new Set(previous.agentVersions.map(version => version.id));
            return {
              ...imported, versions: [...previous.versions, ...newHistory, newVersion(imported.current, 'JSON-Import')],
              profileVersions: [...previous.profileVersions, ...imported.profileVersions.filter(version => !knownProfileIds.has(version.id))],
              agentVersions: [...previous.agentVersions, ...imported.agentVersions.filter(version => !knownAgentIds.has(version.id))],
            };
          }, 'Konfiguration importiert', true)} />
      </div>
    </fieldset>
  </section>;
}
