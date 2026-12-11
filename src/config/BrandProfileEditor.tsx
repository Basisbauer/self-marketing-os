import { useEffect, useId, useRef, useState, type ComponentProps } from 'react';
import { X } from 'lucide-react';
import { DeleteButton } from './Fields';
import { ProfileContent } from './ProfileContent';
import { ProfileManagement } from './ProfileManagement';
import { ReferenceLibrary } from './ReferenceLibrary';
import { profileKinds, profileTypeLabels, type BrandProfile, type ReferenceExample } from './model';
import { corporateData, prepareProfile } from './profileFields';
import { encodeReference } from './repository';

interface Props {
  initial: BrandProfile;
  saved?: BrandProfile;
  topics: string[];
  contentFormats: string[];
  references: ReferenceExample[];
  onSave: (profile: BrandProfile) => Promise<boolean>;
  onSaveReference: (item: ReferenceExample) => Promise<boolean>;
  onDeleteReference: (id: string) => Promise<boolean>;
  onClose: () => void;
  management: Omit<ComponentProps<typeof ProfileManagement>, 'profile'>;
}

export function BrandProfileEditor({ initial, saved, topics, contentFormats, references, onSave, onSaveReference, onDeleteReference, onClose, management }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const formId = useId();
  const [profile, setProfile] = useState(() => prepareProfile(initial));
  const [baseline, setBaseline] = useState(profile);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const dirty = JSON.stringify(profile) !== JSON.stringify(baseline);
  const disabled = busy || reading;
  const corporate = profile.kind === 'Corporate';

  useEffect(() => { dialog.current?.showModal(); }, []);

  function close() {
    if (disabled) return;
    if (!dirty || window.confirm('Ungespeicherte Profiländerungen verwerfen?')) onClose();
  }

  function update(fields: Partial<BrandProfile>) {
    setProfile(current => ({ ...current, ...fields }));
    setMessage('');
  }

  return <dialog ref={dialog} className="card agent-profile-dialog brand-profile-dialog" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); close(); }}>
    <header className="agent-profile-header">
      <div><h2 id={titleId}>{saved ? 'Brand Profile bearbeiten' : 'Brand Profile anlegen'}</h2><p>{saved?.name || profileTypeLabels[profile.kind]}</p></div>
      <div className="config-actions">
        <button form={formId} className="primary" type="submit" disabled={disabled || !profile.name.trim() || (!!saved && !dirty)}>Profil speichern</button>
        <button className="icon" type="button" aria-label="Brand Profile schließen" title="Schließen" onClick={close} disabled={disabled}><X size={19} /></button>
      </div>
    </header>
    <div className="agent-profile-body">
      {message && <p className="notice config-status" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <form id={formId} className="config-form" onSubmit={async event => {
        event.preventDefault();
        if (disabled || !profile.name.trim()) return;
        const next = { ...profile, name: profile.name.trim() };
        setError('');
        setMessage('');
        setBusy(true);
        try {
          if (await onSave(next)) {
            setBaseline(next);
            setProfile(next);
            setMessage('Profil gespeichert.');
          } else setError('Das Profil konnte nicht gespeichert werden.');
        } finally { setBusy(false); }
      }}>
        <fieldset className="config-stack" disabled={disabled}>
          <section className="agent-profile-section brand-profile-master">
            <h3>Profilstammdaten</h3>
            <div className="config-fields">
              <label>Profilname<input autoFocus required value={profile.name} onChange={event => update({ name: event.target.value })} /></label>
              <label>Profilbeschreibung<textarea rows={2} value={profile.description} onChange={event => update({ description: event.target.value })} /></label>
              <label>Profiltyp<select value={profile.kind} onChange={event => {
                const kind = event.target.value as BrandProfile['kind'];
                update({ kind, ...(kind === 'Corporate' && { corporate: corporateData(profile) }) });
              }}>
                {profileKinds.map(kind => <option key={kind} value={kind}>{profileTypeLabels[kind]}</option>)}
              </select></label>
              {saved && <p className="config-muted">Typspezifische Eingaben bleiben beim Wechsel gespeichert und sind beim Zurückwechseln wieder sichtbar.</p>}
              <label>Profilbild oder Logo<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" onChange={async event => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (!file) return;
                if (!/^image\/(avif|gif|jpeg|png|webp)$/.test(file.type)) {
                  setError('Wähle ein Bild im Format PNG, JPEG, WebP, GIF oder AVIF.');
                  return;
                }
                setReading(true);
                setError('');
                try { update({ image: await encodeReference(file) }); }
                catch { setError('Das Profilbild konnte nicht gelesen werden.'); }
                finally { setReading(false); }
              }} /></label>
              {profile.image && <div className="brand-image">
                <img alt="Profilbild oder Logo" src={`data:${profile.image.type};base64,${profile.image.base64}`} />
                <DeleteButton onClick={() => update({ image: null })}>Bild entfernen</DeleteButton>
              </div>}
              {corporate && <label>Freigegebener Sachkontext<textarea rows={3} value={profile.sharedFacts} onChange={event => update({ sharedFacts: event.target.value })} /></label>}
            </div>
          </section>
          <ProfileContent profile={profile} topics={topics} contentFormats={contentFormats} onChange={next => { setProfile(next); setMessage(''); }} />
        </fieldset>
      </form>
      {saved ? <>
        <ReferenceLibrary profiles={[saved]} references={references.filter(item => item.profileId === saved.id)}
          topics={topics} onSave={onSaveReference} onDelete={onDeleteReference} profileScoped
          title={corporate ? 'Corporate Textreferenzen' : 'Persönliche Textreferenzen'} />
        <ProfileManagement {...management} profile={saved} showImport={false} showDuplicate={false} />
      </> : <section className="agent-profile-section">
        <h3>{corporate ? 'Corporate Textreferenzen' : 'Persönliche Textreferenzen'}</h3>
        <p className="config-muted">Speichere das Profil, um Textreferenzen zu hinterlegen.</p>
      </section>}
    </div>
  </dialog>;
}
