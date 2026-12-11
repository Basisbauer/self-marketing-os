import { useState } from 'react';
import { Archive, ArchiveRestore, Copy, PenLine, Plus, Trash2, Upload } from 'lucide-react';
import { agentStatuses, type AgentBundle, type AgentConfiguration } from './agentModel';
import { agentIconComponents } from './agentIcons';
import { agentAreas, workspaceAgentAreas, type WorkspaceAgentArea } from './model';
import { parseAgentBundle } from './validation';

interface Props {
  agents: AgentConfiguration[];
  onOpen: (agent?: AgentConfiguration, area?: WorkspaceAgentArea) => void;
  onAdd: (name: string) => Promise<void>;
  onSave: (agent: AgentConfiguration, label: string) => Promise<AgentConfiguration>;
  onImport: (bundle: AgentBundle) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function AgentDirectory({ agents, onOpen, onAdd, onSave, onImport, onDelete }: Props) {
  const [name, setName] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const rows = [
    ...workspaceAgentAreas.map(area => ({ key: area, area, agent: agents.find(agent => agent.area === area) })),
    ...agents.filter(agent => agent.area === 'general').map(agent => ({ key: agent.id, area: undefined, agent })),
  ];

  async function change(action: () => Promise<unknown>, success: string) {
    if (busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    try { await action(); setMessage(success); }
    catch (error) {
      setError(error instanceof SyntaxError ? 'Die Datei enthält kein gültiges JSON.'
        : error instanceof Error && !(error instanceof DOMException) ? error.message : 'Die Änderung konnte nicht gespeichert werden.');
    } finally { setBusy(false); }
  }

  return <section className="card settings topic-settings" aria-labelledby="agent-directory-title">
    <div className="topic-settings-header"><h2 id="agent-directory-title">Agenten</h2>
      <div className="config-actions">
        <label className="secondary config-upload"><Upload size={15} /> Agent importieren<input type="file" accept=".json,application/json"
          aria-label="Agent importieren" disabled={busy} onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void change(async () => onImport(parseAgentBundle(JSON.parse(await file.text()))), 'Agent importiert.');
          }} /></label>
        <button type="button" className="secondary" disabled={busy} onClick={() => { setError(''); setName(''); }}><Plus size={15} /> Agent hinzufügen</button>
      </div>
    </div>
    {name !== undefined && <form className="topic-form" onSubmit={event => {
      event.preventDefault();
      const trimmed = name.trim();
      if (trimmed) void change(async () => { await onAdd(trimmed); setName(undefined); }, 'Agent angelegt.');
    }}>
      <input aria-label="Name des neuen Agenten" placeholder="Agentenname" autoFocus value={name} onChange={event => setName(event.target.value)} />
      <button type="submit" className="primary" disabled={busy || !name.trim()}>Hinzufügen</button>
      <button type="button" className="secondary" disabled={busy} onClick={() => setName(undefined)}>Abbrechen</button>
    </form>}
    {error && <p className="error" role="alert">{error}</p>}
    {message && <p className="notice config-status" role="status">{message}</p>}
    <ul>{rows.map(({ key, area, agent }, index) => {
      const label = agent?.name || agentAreas[area ?? 'general'];
      const Icon = agent && agentIconComponents[agent.icon];
      const ArchiveAction = agent?.status === 'archived' ? ArchiveRestore : Archive;
      const archiveLabel = agent?.status === 'archived' ? 'Reaktivieren' : 'Archivieren';
      return <li key={key} className="topic-settings-row">
        {Icon ? <Icon size={16} aria-hidden="true" /> : <i className={`topic-dot topic-${index % 5}`} aria-hidden="true" />}
        <span className="grow">{label}<small>{agent ? [agentStatuses[agent.status], !area && 'Ohne Arbeitsbereich'].filter(Boolean).join(' · ') : 'Profil noch nicht eingerichtet'}</small></span>
        <div className="brand-profile-actions">
          <button type="button" className="icon" aria-label={`Agent-Profil öffnen: ${label}`} title="Agent-Profil öffnen" disabled={busy} onClick={() => onOpen(agent, area)}><PenLine size={16} /></button>
          {agent && <>
            <button type="button" className="icon" aria-label={`Agent duplizieren: ${label}`} title="Duplizieren" disabled={busy} onClick={() =>
              void change(() => onSave({ ...agent, id: crypto.randomUUID(), name: `${label} (Kopie)`, area: 'general' }, 'Agent dupliziert'), 'Agent dupliziert.')}><Copy size={16} /></button>
            <button type="button" className="icon" aria-label={`${archiveLabel}: ${label}`} title={archiveLabel} disabled={busy} onClick={() =>
              void change(() => onSave({ ...agent, status: agent.status === 'archived' ? 'active' : 'archived' }, `Agent ${archiveLabel === 'Archivieren' ? 'archiviert' : 'reaktiviert'}`), `Agent ${archiveLabel === 'Archivieren' ? 'archiviert' : 'reaktiviert'}.`)}><ArchiveAction size={16} /></button>
            <button type="button" className="icon remove-entry" aria-label={`Agent löschen: ${label}`} title="Agent löschen" disabled={busy} onClick={() => {
              if (window.confirm(`Agent „${label}“ löschen?`)) void change(() => onDelete(agent.id), 'Agent gelöscht.');
            }}><Trash2 size={16} /></button>
          </>}
        </div>
      </li>;
    })}</ul>
  </section>;
}
