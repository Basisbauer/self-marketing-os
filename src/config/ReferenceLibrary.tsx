import { useId, useRef, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { AddButton, DeleteButton, TopicOptions } from './Fields';
import { newReference, ratings, type BrandProfile, type ReferenceExample } from './model';
import { downloadReference, encodeReference } from './repository';

interface Props {
  profiles: BrandProfile[];
  references: ReferenceExample[];
  topics: string[];
  onSave: (item: ReferenceExample) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  profileScoped?: boolean;
  title?: string;
}

function ReferenceEditor({ item, profiles, topics, onSave, onClose, profileScoped }: {
  item: ReferenceExample;
  profiles: BrandProfile[];
  topics: string[];
  onSave: Props['onSave'];
  onClose: () => void;
  profileScoped?: boolean;
}) {
  const [draft, setDraft] = useState(item);
  const [tags, setTags] = useState(item.tags.join(', '));
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const formats = profiles.find(profile => profile.id === draft.profileId)?.formats ?? [];

  function update(patch: Partial<ReferenceExample>) {
    setDraft(current => ({ ...current, ...patch }));
  }

  return <form className="config-form config-item" aria-label="Referenz bearbeiten" onSubmit={async event => {
    event.preventDefault();
    if (!draft.title.trim() || !draft.profileId) return;
    if (!draft.text.trim() && !draft.file) {
      setError('Gib den Originaltext ein oder füge eine Referenzdatei hinzu.');
      return;
    }
    const normalizedTags = Array.from(new Set(tags.split(',').map(tag => tag.trim()).filter(Boolean)));
    if (await onSave({ ...draft, title: draft.title.trim(), tags: normalizedTags })) onClose();
    else setError('Die Referenz konnte nicht gespeichert werden. Prüfe das Profil und das gewählte Format.');
  }}>
    <div className="config-fields">
      <label>Titel<input required value={draft.title} onChange={event => update({ title: event.target.value })} /></label>
      {!profileScoped && <label>Identitätsprofil<select required value={draft.profileId} onChange={event => update({ profileId: event.target.value, formatId: '' })}>
        {profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.name} · {profile.kind}</option>)}
      </select></label>}
      <label>Content-Format<select value={draft.formatId} onChange={event => update({ formatId: event.target.value })}>
        <option value="">Ohne Format</option>
        {formats.map(format => <option key={format.id} value={format.id}>{format.name || 'Unbenanntes Format'}</option>)}
      </select></label>
      <label>Themenfeld<select value={draft.topic} onChange={event => update({ topic: event.target.value })}>
        <TopicOptions topics={topics} current={draft.topic} />
      </select></label>
      <label>Bewertung<select value={draft.rating} onChange={event => update({ rating: event.target.value as ReferenceExample['rating'] })}>
        {Object.entries(ratings).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <label>Schlagwörter<input placeholder="Mit Komma trennen" value={tags} onChange={event => setTags(event.target.value)} /></label>
      <label className="config-wide">Originaltext<textarea rows={5} value={draft.text} onChange={event => update({ text: event.target.value })} /></label>
      <label className="config-wide">Referenzdatei<input type="file" ref={input} disabled={reading} onChange={async event => {
        const file = event.target.files?.[0];
        if (!file) return;
        setReading(true);
        setError('');
        try { update({ file: await encodeReference(file) }); }
        catch { setError('Die Referenzdatei konnte nicht gelesen werden.'); }
        finally { setReading(false); }
      }} /></label>
      {draft.file && <div className="config-actions config-wide">
        <button type="button" className="secondary" onClick={() => draft.file && downloadReference(draft.file)}><Download size={15} />{draft.file.name}</button>
        <DeleteButton onClick={() => { update({ file: null }); if (input.current) input.current.value = ''; }}>Datei entfernen</DeleteButton>
      </div>}
      <label>Begründung der Bewertung<textarea rows={3} value={draft.reason} onChange={event => update({ reason: event.target.value })} /></label>
      <label>Erwünschte oder unerwünschte Eigenschaften<textarea rows={3} value={draft.qualities} onChange={event => update({ qualities: event.target.value })} /></label>
    </div>
    {error && <p className="error" role="alert">{error}</p>}
    <div className="config-actions">
      <button className="primary" type="submit" disabled={reading || !draft.title.trim()}>Referenz speichern</button>
      <button className="secondary" type="button" onClick={onClose}>Abbrechen</button>
    </div>
  </form>;
}

export function ReferenceLibrary({ profiles, references, topics, onSave, onDelete, profileScoped, title = 'Reference Library' }: Props) {
  const headingId = useId();
  const [draft, setDraft] = useState<ReferenceExample>();
  const [query, setQuery] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [formatKey, setFormatKey] = useState('');
  const [topic, setTopic] = useState('');
  const [rating, setRating] = useState('');
  const allTopics = [...new Set([...topics, ...references.map(item => item.topic).filter(Boolean)])];
  const searchable = query.trim().toLocaleLowerCase('de');
  const results = references.filter(item => {
    const owner = profiles.find(profile => profile.id === item.profileId);
    const format = owner?.formats.find(entry => entry.id === item.formatId);
    return (!ownerId || item.profileId === ownerId)
      && (!formatKey || formatKey === JSON.stringify([item.profileId, item.formatId]))
      && (!topic || topic === item.topic) && (!rating || rating === item.rating)
      && [item.title, item.text, item.reason, item.qualities, item.topic, item.file?.name, owner?.name, format?.name, ...item.tags]
        .join(' ').toLocaleLowerCase('de').includes(searchable);
  });

  return <section className={profileScoped ? 'agent-profile-section' : 'card config-panel'} aria-labelledby={headingId}>
    <div className="config-heading">{profileScoped ? <h3 id={headingId}>{title}</h3> : <h2 id={headingId}>{title}</h2>}
      <AddButton disabled={!profiles.length} onClick={() => setDraft(newReference(profiles.find(profile => profile.id === ownerId)?.id ?? profiles[0].id))}>Referenz anlegen</AddButton>
    </div>
    <div className="config-filters">
      <label className="search"><Search size={16} /><input aria-label="Referenzen durchsuchen" placeholder="Referenzen durchsuchen …" value={query} onChange={event => setQuery(event.target.value)} /></label>
      {!profileScoped && <select aria-label="Referenzen nach Profil filtern" value={ownerId} onChange={event => { setOwnerId(event.target.value); setFormatKey(''); }}>
        <option value="">Alle Profile</option>{profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.name} · {profile.kind}</option>)}
      </select>}
      <select aria-label="Referenzen nach Format filtern" value={formatKey} onChange={event => setFormatKey(event.target.value)}>
        <option value="">Alle Formate</option>
        {profiles.filter(profile => !ownerId || profile.id === ownerId).map(profile => profile.formats.length > 0 && <optgroup key={profile.id} label={profile.name}>
          {profile.formats.map(format => {
            const key = JSON.stringify([profile.id, format.id]);
            return <option key={key} value={key}>{format.name || 'Unbenanntes Format'}</option>;
          })}
        </optgroup>)}
      </select>
      <select aria-label="Referenzen nach Themenfeld filtern" value={topic} onChange={event => setTopic(event.target.value)}>
        <option value="">Alle Themenfelder</option>{allTopics.map(item => <option key={item}>{item}</option>)}
      </select>
      <select aria-label="Referenzen nach Bewertung filtern" value={rating} onChange={event => setRating(event.target.value)}>
        <option value="">Alle Bewertungen</option>{Object.entries(ratings).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
    </div>
    {draft && <ReferenceEditor key={draft.id} item={draft} profiles={profiles} topics={topics} onSave={onSave} onClose={() => setDraft(undefined)} profileScoped={profileScoped} />}
    {results.length ? <ul className="config-list">{results.map(item => {
      const owner = profiles.find(profile => profile.id === item.profileId);
      const format = owner?.formats.find(entry => entry.id === item.formatId);
      return <li key={item.id}>
        <div><h3>{item.title}</h3><p>{[!profileScoped && owner?.name, format?.name, item.topic, ratings[item.rating]].filter(Boolean).join(' · ')}</p>
          {!!item.tags.length && <p>{item.tags.join(', ')}</p>}</div>
        <div className="config-actions">
          <button className="secondary" type="button" onClick={() => setDraft(item)}>Bearbeiten</button>
          <DeleteButton onClick={async () => {
            if (window.confirm(`„${item.title}“ löschen?`) && await onDelete(item.id) && draft?.id === item.id) setDraft(undefined);
          }}>Löschen</DeleteButton>
        </div>
      </li>;
    })}</ul> : <p className="config-muted">{references.length ? 'Keine Referenzen für diese Auswahl.' : 'Keine Referenzen angelegt.'}</p>}
  </section>;
}
