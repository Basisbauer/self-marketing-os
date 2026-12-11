import { AddButton, DeleteButton, TextFields, TopicOptions, toggle } from './Fields';
import {
  blankFields, corporateFields, formatFields, foundationKeys, viewpoints, type BrandProfile,
  type CorporateFields, type FoundationFields, type FoundationSection, type PointOfView,
} from './model';
import { corporateData, foundationView } from './profileFields';

interface Props {
  profile: BrandProfile;
  topics: string[];
  contentFormats: string[];
  onChange: (profile: BrandProfile) => void;
}

export function ProfileContent({ profile, topics, contentFormats, onChange }: Props) {
  function updateSection(section: FoundationSection, field: string, value: string) {
    if (profile.kind === 'Corporate' && (section === 'identity' || section === 'values' || section === 'positioning')) {
      const current = corporateData(profile);
      onChange({ ...profile, corporate: { ...current, [section]: { ...current[section], [field]: value } } as CorporateFields });
    } else {
      onChange({ ...profile, sections: { ...profile.sections, [section]: { ...profile.sections[section], [field]: value } } as FoundationFields });
    }
  }

  function section(key: FoundationSection) {
    const { title, labels, values } = foundationView(profile, key);
    const assigned = profile.relevantTopics ?? [];
    return <section className="agent-profile-section" key={key}>
      <h3>{title}</h3>
      {key === 'strategy' && <fieldset className="config-fields config-checks">
        <legend>Zugeordnete Themenfelder</legend>
        {[...new Set([...topics, ...assigned])].map(topic => <label key={topic}><span>{topic}{!topics.includes(topic) ? ' · nicht mehr verfügbar' : ''}</span>
          <input type="checkbox" checked={assigned.includes(topic)} onChange={event => onChange({
            ...profile, relevantTopics: toggle(assigned, topic, event.target.checked),
          })} />
        </label>)}
        {!topics.length && !assigned.length && <p className="config-muted">In den Einstellungen sind noch keine Themenfelder hinterlegt.</p>}
      </fieldset>}
      <TextFields<string> labels={labels} values={values as Record<string, string>} onChange={(field, value) => updateSection(key, field, value)} />
    </section>;
  }

  const corporate = profile.kind === 'Corporate';
  const pointKinds = Object.entries(viewpoints) as [PointOfView['kind'], string][];
  return <>
    {foundationKeys.slice(0, 3).map(section)}
    {corporate && <section className="agent-profile-section">
      <h3>Leistungsportfolio</h3>
      <TextFields labels={corporateFields.portfolio} values={corporateData(profile).portfolio} onChange={(field, value) => {
        const current = corporateData(profile);
        onChange({ ...profile, corporate: { ...current, portfolio: { ...current.portfolio, [field]: value } } });
      }} />
    </section>}
    {section('strategy')}
    <section className="agent-profile-section">
      <h3>{corporate ? 'Point of View' : 'Point of View – Eigene Themen und Thesen'}</h3>
      {profile.viewpoints.map((point, index) => {
        function update(changes: Partial<PointOfView>) {
          onChange({ ...profile, viewpoints: profile.viewpoints.map(item => item.id === point.id ? { ...item, ...changes } : item) });
        }
        return <fieldset className="config-item config-stack" key={point.id}>
          <legend>Standpunkt {index + 1}</legend>
          <div className="config-fields">
            <label>Art<select value={point.kind} onChange={event => update({ kind: event.target.value as PointOfView['kind'] })}>
              {pointKinds.filter(([id]) => corporate || id === point.kind || (id !== 'observation' && id !== 'standpoint'))
                .map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select></label>
            <label>Thematische Zuordnung<select value={point.topic} onChange={event => update({ topic: event.target.value })}>
              <TopicOptions topics={topics} current={point.topic} />
            </select></label>
            <label>Standpunkt<textarea rows={3} value={point.text} onChange={event => update({ text: event.target.value })} /></label>
          </div>
          <DeleteButton onClick={() => onChange({ ...profile, viewpoints: profile.viewpoints.filter(item => item.id !== point.id) })}>Standpunkt entfernen</DeleteButton>
        </fieldset>;
      })}
      <AddButton onClick={() => onChange({ ...profile, viewpoints: [...profile.viewpoints, { id: crypto.randomUUID(), kind: 'thesis', topic: '', text: '' }] })}>Standpunkt hinzufügen</AddButton>
    </section>
    {section('voice')}
    {section('editorial')}
    <section className="agent-profile-section">
      <h3>Content-Formate</h3>
      {profile.formats.map((format, index) => <fieldset className="config-item config-stack" key={format.id}>
        <legend>{format.name.trim() || `Format ${index + 1}`}</legend>
        <TextFields labels={formatFields} values={format} singleLine={['name']} onChange={(key, value) =>
          onChange({ ...profile, formats: profile.formats.map(item => item.id === format.id ? { ...item, [key]: value } : item) })} />
        <div className="config-fields"><label>Content-Format aus dem Katalog<select value={format.catalogFormat ?? ''} onChange={event => {
          const catalogFormat = event.target.value;
          onChange({ ...profile, formats: profile.formats.map(item => item.id === format.id ? { ...item, catalogFormat } : item) });
        }}>
          <option value="">Gleichnamiges Format verwenden</option>
          {contentFormats.map(name => <option key={name}>{name}</option>)}
          {format.catalogFormat && !contentFormats.includes(format.catalogFormat) &&
            <option value={format.catalogFormat}>{format.catalogFormat} · nicht verfügbar</option>}
        </select></label></div>
        <DeleteButton onClick={() => onChange({ ...profile, formats: profile.formats.filter(item => item.id !== format.id) })}>Format entfernen</DeleteButton>
      </fieldset>)}
      <AddButton onClick={() => onChange({ ...profile, formats: [...profile.formats, { id: crypto.randomUUID(), catalogFormat: '', ...blankFields(formatFields) }] })}>Format hinzufügen</AddButton>
    </section>
  </>;
}
