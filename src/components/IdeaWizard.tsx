import { ArrowLeft, ArrowRight } from 'lucide-react';

export interface IdeaProposal {
  title: string;
  description: string;
  topic: string;
}

interface Props {
  proposal: IdeaProposal;
  topics: string[];
  files: File[];
  busy: boolean;
  onChange: (proposal: IdeaProposal) => void;
  onBack: () => void;
  onSave: () => void;
}

export function IdeaWizard({ proposal, topics, files, busy, onChange, onBack, onSave }: Props) {
  return <form className="idea-wizard" aria-label="Idee strukturieren" onSubmit={event => {
    event.preventDefault();
    onSave();
  }}>
    <div><h3>Idee strukturieren</h3><p>Prüfe die Vorschläge und passe sie bei Bedarf an.</p></div>
    <fieldset className="edit-form" disabled={busy}>
      <label>Titel<input autoFocus required value={proposal.title} onChange={event => onChange({ ...proposal, title: event.target.value })} /></label>
      <label>Beschreibung<textarea rows={5} value={proposal.description} onChange={event => onChange({ ...proposal, description: event.target.value })} /></label>
      <label>Themenfeld<select value={proposal.topic} onChange={event => onChange({ ...proposal, topic: event.target.value })}>
        <option value="">Ohne Themenfeld</option>
        {topics.map(topic => <option key={topic}>{topic}</option>)}
      </select></label>
    </fieldset>
    {!!files.length && <ul className="file-chips" aria-label="Anhänge">{files.map((file, index) => <li className="wizard-file" key={index}>{file.name}</li>)}</ul>}
    <div className="wizard-actions">
      <button type="button" className="secondary" disabled={busy} onClick={onBack}><ArrowLeft size={15} /> Zurück zur Eingabe</button>
      <button type="submit" className="primary" disabled={busy || !proposal.title.trim()}>Idee speichern <ArrowRight size={15} /></button>
    </div>
  </form>;
}
