import { useState } from 'react';
import { PenLine, Plus, Trash2 } from 'lucide-react';
import type { Idea } from '../data';

interface Props {
  topics: string[];
  ideas: Idea[];
  onAdd: (name: string) => void;
  onChange: (previous: string, name: string) => Promise<void>;
}

export function TopicSettings({ topics, ideas, onAdd, onChange }: Props) {
  const [action, setAction] = useState<{ type: 'add' } | { type: 'rename' | 'remove'; topic: string }>();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const affected = action?.type === 'remove' ? ideas.filter(idea => idea.topic === action.topic).length : 0;

  function begin(next: NonNullable<typeof action>) {
    setAction(next);
    setName(next.type === 'rename' ? next.topic : '');
    setError('');
  }

  async function submit() {
    if (!action || busy) return;
    let updated = '';
    if (action.type !== 'remove') {
      const cleaned = name.trim().replace(/\s+/g, ' ');
      const previous = action.type === 'rename' ? action.topic : '';
      if (!cleaned) {
        setError('Gib einen Namen für das Themenfeld ein.');
        return;
      }
      if (topics.some(topic => topic !== previous && topic.toLocaleLowerCase('de') === cleaned.toLocaleLowerCase('de'))) {
        setError('Dieses Themenfeld gibt es bereits.');
        return;
      }
      updated = cleaned;
    }
    setBusy(true);
    setError('');
    try {
      if (action.type === 'add') onAdd(updated);
      else await onChange(action.topic, updated);
      setAction(undefined);
    } catch { setError('Das Themenfeld konnte nicht gespeichert werden.'); }
    finally { setBusy(false); }
  }

  return <section className="card settings topic-settings" aria-labelledby="topics-title">
    <div className="topic-settings-header">
      <h2 id="topics-title">Themenfelder</h2>
      <button className="secondary" disabled={busy} onClick={() => begin({ type: 'add' })}><Plus size={15} /> Themenfeld hinzufügen</button>
    </div>
    <p>Diese Liste gilt für den Ideenspeicher, die Themenwerkstatt und die Brand Foundation.</p>
    {action?.type === 'add' && <form className="topic-form" onSubmit={event => { event.preventDefault(); submit(); }}>
      <input aria-label="Name des neuen Themenfelds" autoFocus maxLength={70} value={name} onChange={event => { setName(event.target.value); setError(''); }} />
      <button className="primary" type="submit" disabled={busy}>Hinzufügen</button>
      <button className="secondary" type="button" disabled={busy} onClick={() => setAction(undefined)}>Abbrechen</button>
      {error && <span className="error" role="alert">{error}</span>}
    </form>}
    {topics.length ? <ul>
      {topics.map((topic, index) => <li key={topic}>
        {action?.type === 'rename' && action.topic === topic ? <form className="topic-form" onSubmit={event => { event.preventDefault(); submit(); }}>
          <input aria-label="Neuer Name des Themenfelds" autoFocus maxLength={70} value={name} onChange={event => { setName(event.target.value); setError(''); }} />
          <button className="primary" type="submit" disabled={busy}>Speichern</button>
          <button className="secondary" type="button" disabled={busy} onClick={() => setAction(undefined)}>Abbrechen</button>
          {error && <span className="error" role="alert">{error}</span>}
        </form> : <div className="topic-settings-row">
          <i className={`topic-dot topic-${index % 5}`} />
          <span className="grow">{topic}</span>
          <button className="icon" disabled={busy} aria-label={`${topic} umbenennen`} title="Umbenennen" onClick={() => begin({ type: 'rename', topic })}><PenLine size={15} /></button>
          <button className="icon" disabled={busy} aria-label={`${topic} entfernen`} title="Entfernen" onClick={() => begin({ type: 'remove', topic })}><Trash2 size={15} /></button>
        </div>}
        {action?.type === 'remove' && action.topic === topic && <div className="topic-remove">
          <p>„{topic}“ entfernen? {affected === 1 ? 'Die zugeordnete Idee ist danach ohne Themenfeld.' : affected > 1 ? `Die ${affected} zugeordneten Ideen sind danach ohne Themenfeld.` : ''}</p>
          <div className="flex flex-wrap gap-2"><button className="secondary topic-delete" disabled={busy} onClick={submit}>Entfernen</button><button className="secondary" disabled={busy} onClick={() => setAction(undefined)}>Abbrechen</button></div>
          {error && <span className="error" role="alert">{error}</span>}
        </div>}
      </li>)}
    </ul> : <p className="topic-empty">Es sind noch keine Themenfelder hinterlegt.</p>}
  </section>;
}
