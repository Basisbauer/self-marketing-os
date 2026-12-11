import { ArrowRight, Download, ExternalLink, Lightbulb, Maximize2, Minimize2, Plus, Trash2, X } from 'lucide-react';
import { useId, useState } from 'react';
import { dateLabel, statuses, type Idea } from '../data';
import { downloadFile, saveFiles } from '../storage';
import { BrandContextFields, inheritedSelection } from '../config/BrandContextFields';
import { activeWorkspaceAgent, emptySelection, type Configuration } from '../config/model';
import { IdeaContextEditor } from '../studio/IdeaContextEditor';
import { emptyIdeaContext } from '../studio/model';

type Attachment = Idea['files'][number];
type LinkRow = { id: string; value: string };

function isImage(file: Pick<Attachment, 'name' | 'type'>) {
  return file.type ? file.type.startsWith('image/') : /\.(avif|bmp|gif|heic|heif|ico|jpe?g|png|svg|tiff?|webp)$/i.test(file.name);
}

function isWebLink(value: string) {
  return /^https?:\/\//i.test(value) && URL.canParse(value);
}

interface Props {
  idea: Idea; topics: string[]; visible: boolean; onClose: () => void;
  expanded: boolean; onToggleExpanded: () => void;
  onChange: (change: (idea: Idea) => Idea) => void; onDelete: () => void;
  workshop: boolean;
  config?: Configuration; onRework: () => void;
  onOpenWorkspace: () => void;
}

export function Detail({ idea, topics, visible, expanded, onToggleExpanded, onClose, onChange, onDelete, workshop, config, onRework, onOpenWorkspace }: Props) {
  const formId = useId();
  const [links, setLinks] = useState<LinkRow[]>(() => idea.links.map(value => ({ id: crypto.randomUUID(), value })));
  const [imageFields, setImageFields] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const images = idea.files.filter(isImage);
  const files = idea.files.filter(file => !isImage(file));
  const context = idea.context ?? emptyIdeaContext;
  const workshopAgent = config && activeWorkspaceAgent(config, 'workshop');

  function changeFields(fields: Partial<Pick<Idea, 'title' | 'description' | 'topic' | 'status' | 'notes'>>) {
    onChange(current => ({ ...current, ...fields }));
  }

  function updateLinks(next: LinkRow[]) {
    setLinks(next);
    const values = next.map(link => link.value.trim()).filter(Boolean);
    onChange(current => ({ ...current, links: values }));
  }

  async function addFiles(selected: File[], imageField?: string) {
    if (!selected.length) return;
    if (imageField && !selected.every(isImage)) {
      setError('Wähle eine Bilddatei aus.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const entries = await saveFiles(selected);
      onChange(current => ({ ...current, files: [...current.files, ...entries] }));
      if (imageField) setImageFields(current => current.filter(id => id !== imageField));
    } catch { setError('Die Dateien konnten nicht gespeichert werden.'); }
    finally { setUploading(false); }
  }

  function removeFile(id: string) {
    onChange(current => ({ ...current, files: current.files.filter(file => file.id !== id) }));
  }

  function download(file: Attachment) {
    void downloadFile(file).catch(() => setError('Die Datei ist lokal nicht verfügbar.'));
  }

  const resizeLabel = expanded ? 'Zurück zur Detailspalte' : 'Ideendetails auf volle Breite';

  return <>
    {visible && !expanded && <button className="detail-backdrop" onClick={onClose} aria-label="Details schließen" />}
    <aside className={`detail ${visible ? 'detail-visible' : ''} ${expanded ? 'detail-expanded' : ''}`} aria-label="Ideendetails">
      <header className="detail-bar">
        <span>Ideendetails</span>
        <div className="flex items-center gap-1">
          <button type="button" className="icon" aria-label={resizeLabel} title={resizeLabel} onClick={onToggleExpanded}>
            {expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
          <button type="button" className="icon" aria-label="Details schließen" title="Details schließen" onClick={onClose}><X size={18} /></button>
        </div>
      </header>
      <div className="detail-content">
        <div className="detail-intro"><span className="detail-icon"><Lightbulb size={23} /></span><time dateTime={idea.date}>Erstellt am {dateLabel(idea.date)} {new Date(idea.date).getFullYear()}</time></div>
        <div className="edit-form">
            <label>Titel<input placeholder="Ohne Titel" value={idea.title} onChange={event => changeFields({ title: event.target.value })} /></label>
            <label>Beschreibung<textarea rows={4} value={idea.description} onChange={event => changeFields({ description: event.target.value })} /></label>
            <label>Themenfeld<select value={idea.topic} onChange={event => changeFields({ topic: event.target.value })}><option value="">Ohne Themenfeld</option>{topics.map(topic => <option key={topic}>{topic}</option>)}</select></label>
            <label>Status<select value={idea.status} onChange={event => changeFields({ status: event.target.value as Idea['status'] })}>{statuses.map(status => <option key={status}>{status}</option>)}</select></label>
            <label>Notizen<textarea rows={3} value={idea.notes} onChange={event => changeFields({ notes: event.target.value })} /></label>
            {config && <IdeaContextEditor config={config} value={context} onChange={value => onChange(current => ({ ...current, context: value }))} />}
            {config && workshop && <details className="config-profile-history">
              <summary>Aufgabenkontext der Themenwerkstatt</summary>
              <BrandContextFields config={config} agent={workshopAgent} allowMultiple
                value={idea.workshopSelection ?? inheritedSelection(config, workshopAgent, {
                  ...emptySelection, profileId: context.candidateProfileIds.length === 1 ? context.candidateProfileIds[0] : '',
                  channel: context.channel, contentFormat: context.contentFormat, relatedProfileIds: context.relatedProfileIds,
                  associatedProfileIds: context.candidateProfileIds,
                  assetRefs: context.assetRefs, artifactRefs: context.artifactRefs, topicRefs: context.topicRefs,
                })}
                onChange={value => onChange(current => ({ ...current, workshopSelection: value }))} />
            </details>}
            <section className="detail-fields" aria-labelledby={`${formId}-links`}>
              <div className="detail-field-heading"><h3 id={`${formId}-links`}>Links</h3><button type="button" className="icon" aria-label="Link hinzufügen" title="Link hinzufügen" onClick={() => setLinks([...links, { id: crypto.randomUUID(), value: '' }])}><Plus size={17} /></button></div>
              {links.map((link, index) => <div className="detail-field-row" key={link.id}>
                <input type="url" aria-label={`Link ${index + 1}`} placeholder="https://…" value={link.value} onChange={event => {
                  const value = event.target.value;
                  updateLinks(links.map(row => row.id === link.id ? { ...row, value } : row));
                }} />
                {isWebLink(link.value.trim()) && <a className="icon" href={link.value.trim()} target="_blank" rel="noreferrer" aria-label={`Link ${index + 1} öffnen`} title="Link öffnen"><ExternalLink size={15} /></a>}
                <button type="button" className="icon remove-entry" aria-label={`Link ${index + 1} entfernen`} title="Link entfernen" onClick={() => updateLinks(links.filter(row => row.id !== link.id))}><Trash2 size={16} /></button>
              </div>)}
            </section>
            <section className="detail-fields" aria-labelledby={`${formId}-images`}>
              <div className="detail-field-heading"><h3 id={`${formId}-images`}>Bilder</h3><button type="button" className="icon" aria-label="Bild hinzufügen" title="Bild hinzufügen" onClick={() => setImageFields([...imageFields, crypto.randomUUID()])}><Plus size={17} /></button></div>
              {images.map((image, index) => <div className="detail-field-row" key={image.id}>
                <button type="button" className="secondary detail-file" onClick={() => download(image)}><Download size={15} /> <span>{image.name}</span></button>
                <button type="button" className="icon remove-entry" aria-label={`Bild ${index + 1} entfernen`} title="Bild entfernen" onClick={() => removeFile(image.id)}><Trash2 size={16} /></button>
              </div>)}
              {imageFields.map((id, index) => <div className="detail-field-row" key={id}>
                <input type="file" accept="image/*" disabled={uploading} aria-label={`Bild ${images.length + index + 1} auswählen`} onChange={event => {
                  const selected = Array.from(event.target.files ?? []);
                  event.target.value = '';
                  void addFiles(selected, id);
                }} />
                <button type="button" className="icon remove-entry" disabled={uploading} aria-label={`Bildfeld ${index + 1} entfernen`} title="Bildfeld entfernen" onClick={() => setImageFields(imageFields.filter(field => field !== id))}><Trash2 size={16} /></button>
              </div>)}
            </section>
            <section className="detail-fields" aria-labelledby={`${formId}-files`}>
              <div className="detail-field-heading"><h3 id={`${formId}-files`}>Weitere Anhänge</h3><label className="icon detail-upload" title="Anhänge hinzufügen">
                <Plus size={17} /><input type="file" multiple disabled={uploading} aria-label="Anhänge hinzufügen" onChange={event => {
                  const selected = Array.from(event.target.files ?? []);
                  event.target.value = '';
                  void addFiles(selected);
                }} />
              </label></div>
              {files.map(file => <div className="detail-field-row" key={file.id}>
                <button type="button" className="secondary detail-file" onClick={() => download(file)}><Download size={15} /> <span>{file.name}</span></button>
                <button type="button" className="icon remove-entry" aria-label={`${file.name} entfernen`} title="Anhang entfernen" onClick={() => removeFile(file.id)}><Trash2 size={16} /></button>
              </div>)}
            </section>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      <footer className="detail-actions">
        <button className="secondary" type="button" onClick={onOpenWorkspace}>Idea Workspace</button>
        <button className="secondary" type="button" disabled={!config} onClick={onRework}>Weiterverarbeiten <ArrowRight size={15} /></button>
        <button className="secondary topic-delete" type="button" disabled={uploading} onClick={() => {
          if (window.confirm(`„${idea.title.trim() || 'Ohne Titel'}“ wirklich löschen?`)) onDelete();
        }}><Trash2 size={16} /> Idee löschen</button>
      </footer>
    </aside>
  </>;
}
