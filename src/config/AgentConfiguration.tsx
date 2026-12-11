import { useEffect, useId, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { AgentContextEditor } from './AgentContextEditor';
import { CheckField, ModelFields, optionsFor } from './AgentFields';
import { AgentToolsEditor } from './AgentToolsEditor';
import { agentIconComponents } from './agentIcons';
import {
  agentIcons, agentStatuses, effectiveModel, effectiveTools, type AgentConfiguration as Agent, type AgentVersion,
} from './agentModel';
import type { Configuration } from './model';

const sections = ['Allgemein', 'Anweisungen', 'Kontext & Wissenszugriff', 'Erweitert'] as const;

interface Props {
  config: Configuration;
  initial: Agent;
  versions: AgentVersion[];
  onSave: (agent: Agent) => Promise<Agent>;
  onRestore: (id: string) => Promise<Agent>;
  onExport: () => void;
  onClose: () => void;
}

export function AgentProfile({ config, initial, versions, onSave, onRestore, onExport, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const formId = useId();
  const [agent, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [tab, setTab] = useState<typeof sections[number]>('Allgemein');
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const dirty = JSON.stringify(agent) !== JSON.stringify(saved);
  const existing = config.agents.some(item => item.id === agent.id);
  const history = versions.filter(version => version.agent.id === agent.id).sort((a, b) => b.number - a.number);
  const Icon = agentIconComponents[saved.icon];
  useEffect(() => { dialog.current?.showModal(); }, []);

  function update(patch: Partial<Agent>) {
    setDraft(current => ({ ...current, ...patch }));
    setMessage('');
  }

  function close() {
    if (!busy && (!dirty || window.confirm('Ungespeicherte Änderungen am Agent-Profil verwerfen?'))) onClose();
  }

  async function commit(action: () => Promise<Agent>, confirmation: string) {
    if (busy) return;
    setMessage('');
    setError('');
    setBusy(true);
    try {
      const updated = await action();
      setSaved(updated);
      setDraft(updated);
      setMessage(confirmation);
    } catch (error) {
      setError(error instanceof Error && !(error instanceof DOMException) ? error.message : 'Das Agent-Profil konnte nicht gespeichert werden.');
    } finally { setBusy(false); }
  }

  return <dialog ref={dialog} className="card agent-profile-dialog" aria-labelledby="agent-title" onCancel={event => {
    event.preventDefault();
    close();
  }}>
    <header className="agent-profile-header">
      <div><h2 id="agent-title">Agent-Profil</h2><p className="agent-profile-name"><Icon size={15} />{saved.name || 'Neuer Agent'}</p></div>
      <button className="icon" type="button" aria-label="Agent-Profil schließen" title="Schließen" onClick={close} disabled={busy}><X size={19} /></button>
    </header>
    <div className="agent-profile-body">
      <nav className="config-tabs" aria-label="Agentenkonfigurationsbereiche">
        {sections.map(section => <button key={section} type="button" className={tab === section && !preview ? 'config-tab active' : 'config-tab'}
          disabled={busy} aria-pressed={tab === section && !preview} onClick={() => { setTab(section); setPreview(false); }}>{section}</button>)}
      </nav>
      {message && <p className="notice config-status" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {preview ? <section className="agent-profile-section" aria-label="Gespeicherte Agentenkonfiguration">
        <h3>Gespeicherte Agentenkonfiguration · Version {history[0]?.number ?? '–'}</h3>
        <p className="config-muted">Die Vorschau zeigt die zuletzt gespeicherte Konfiguration und die aktuell wirksamen Modellvorgaben.</p>
        <pre className="agent-preview-json">{JSON.stringify({ name: saved.name, description: saved.description, icon: saved.icon, status: saved.status,
          instructions: saved.instructions, context: saved.context, model: effectiveModel(saved, config.modelDefaults), tools: effectiveTools(saved, config.toolDefaults) }, null, 2)}</pre>
      </section> : <form id={formId} className="config-form" onSubmit={event => {
        event.preventDefault();
        if (agent.name.trim()) void commit(() => onSave({ ...agent, name: agent.name.trim() }), 'Agent-Profil gespeichert.');
        else { setTab('Allgemein'); setError('Gib einen Agentennamen ein.'); }
      }}>
        <fieldset className="agent-profile-section" disabled={busy}>
          <h3>{tab}</h3>
          {tab === 'Allgemein' && <>
            <div className="config-fields">
              <label>Agentenname<input required value={agent.name} onChange={event => update({ name: event.target.value })} /></label>
              <label>Beschreibung<textarea value={agent.description} onChange={event => update({ description: event.target.value })} /></label>
              <label>Icon<select value={agent.icon} onChange={event => update({ icon: event.target.value as Agent['icon'] })}>
                {optionsFor(agentIcons).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select></label>
              <label>Status<select value={agent.status} onChange={event => update({ status: event.target.value as Agent['status'] })}>
                {optionsFor(agentStatuses).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select></label>
            </div>
            {!!history.length && <details className="config-profile-history"><summary>Versionshistorie · Version {history[0].number}</summary>
              <ul className="config-list">{history.map((version, index) => <li key={version.id}>
                <span>Version {version.number} · {version.label}<small>{new Date(version.date).toLocaleString('de-DE')}</small></span>
                {index > 0 && <button className="secondary" type="button" onClick={() => {
                  if (window.confirm(`Version ${version.number} für diesen Agenten wiederherstellen?`)) {
                    void commit(() => onRestore(version.id), 'Agentenversion wiederhergestellt.');
                  }
                }}>Wiederherstellen</button>}
              </li>)}</ul>
            </details>}
          </>}
          {tab === 'Anweisungen' && <label className="agent-instructions-editor">Agent Instructions
            <textarea spellCheck={false} rows={16} value={agent.instructions} onChange={event => update({ instructions: event.target.value })} />
          </label>}
          {tab === 'Kontext & Wissenszugriff' && <AgentContextEditor value={agent.context} config={config} onChange={context => update({ context })} />}
          {tab === 'Erweitert' && <>
            <details className="config-profile-history">
              <summary>Modell</summary>
              <div className="config-fields config-checks"><CheckField label="Globale Modelleinstellungen übernehmen" checked={agent.model.inheritGlobal}
                onChange={inheritGlobal => update({ model: { ...agent.model, inheritGlobal } })} /></div>
              <ModelFields value={effectiveModel(agent, config.modelDefaults)} disabled={agent.model.inheritGlobal}
                onChange={model => update({ model: { ...model, inheritGlobal: false } })} />
              <p className="config-muted">Derzeit ist kein KI-Anbieter verbunden.</p>
            </details>
            <details className="config-profile-history">
              <summary>Tools & Integrationen</summary>
              <div className="config-fields config-checks"><CheckField label="Globale Toolstandards übernehmen" checked={agent.tools.inheritGlobal}
                onChange={inheritGlobal => update({ tools: { ...agent.tools, inheritGlobal } })} /></div>
              {agent.tools.inheritGlobal ? <p className="config-muted">Die globalen Toolstandards gelten. Alle technischen Fähigkeiten sind derzeit nicht verbunden.</p> :
                <div className="config-stack"><AgentToolsEditor value={agent.tools} global={config.toolDefaults}
                  onChange={tools => update({ tools: { ...tools, inheritGlobal: false } })} /></div>}
            </details>
          </>}
        </fieldset>
      </form>}
      <div className="config-actions">
        {!preview && <button form={formId} type="submit" className="primary" disabled={busy || (existing && !dirty) || !agent.name.trim()}>Agent-Profil speichern</button>}
        {dirty && !preview && <button className="secondary" type="button" disabled={busy} onClick={() => { setDraft(saved); setMessage(''); setError(''); }}>Entwurf verwerfen</button>}
        {existing && <button className="secondary" type="button" disabled={busy} aria-pressed={preview} onClick={() => setPreview(!preview)}>
          {preview ? 'Zurück zur Bearbeitung' : 'Gespeicherte Vorschau'}
        </button>}
        {existing && <button className="secondary" type="button" disabled={busy} onClick={onExport}><Download size={15} /> Agent exportieren</button>}
      </div>
    </div>
  </dialog>;
}
