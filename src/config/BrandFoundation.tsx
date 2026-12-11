import { useState, type ComponentProps } from 'react';
import { Archive, ArchiveRestore, Copy, PenLine, Trash2 } from 'lucide-react';
import { AddButton } from './Fields';
import { BrandProfileEditor } from './BrandProfileEditor';
import { ProfileManagement } from './ProfileManagement';
import { newProfile, profileTypeLabels, type BrandProfile, type ReferenceExample } from './model';

interface Props {
  profiles: BrandProfile[];
  topics: string[];
  contentFormats: string[];
  references: ReferenceExample[];
  onSave: (profile: BrandProfile) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  onSaveReference: (item: ReferenceExample) => Promise<boolean>;
  onDeleteReference: (id: string) => Promise<boolean>;
  management: Omit<ComponentProps<typeof ProfileManagement>, 'profile'>;
}

export function BrandFoundation({ profiles, topics, contentFormats, references, onSave, onDelete, onSaveReference, onDeleteReference, management }: Props) {
  const [editing, setEditing] = useState<{ profile: BrandProfile; revision: number }>();
  const saved = profiles.find(profile => profile.id === editing?.profile.id);
  const open = (profile: BrandProfile) => setEditing(previous => ({ profile, revision: (previous?.revision ?? 0) + 1 }));

  async function restore(id: string) {
    const version = management.versions.find(version => version.id === id);
    const restored = await management.onRestore(id);
    if (restored && editing && version?.profile.id === editing.profile.id) open(version.profile);
    return restored;
  }

  return <><section className="card settings topic-settings" aria-labelledby="brand-title">
    <div className="topic-settings-header"><h2 id="brand-title">Brand Foundation</h2>
      <AddButton onClick={() => open(newProfile('Personal'))}>Profil hinzufügen</AddButton>
    </div>
    {profiles.length ? <ul>{profiles.map((profile, index) => {
      const archived = profile.status === 'archived';
      const ArchiveAction = archived ? ArchiveRestore : Archive;
      const archiveLabel = archived ? 'Reaktivieren' : 'Archivieren';
      return <li key={profile.id} className="topic-settings-row brand-profile-row">
        {profile.image ? <img className="brand-list-image" alt="" src={`data:${profile.image.type};base64,${profile.image.base64}`} /> :
          <i className={`topic-dot topic-${index % 5}`} aria-hidden="true" />}
        <div className="brand-profile-overview grow">
          <strong>{profile.name}</strong>
          <small>{profileTypeLabels[profile.kind]}{archived ? ' · Archiviert' : ''}</small>
          {profile.description.trim() && <p>{profile.description}</p>}
        </div>
        <div className="brand-profile-actions">
          <button type="button" className="icon" aria-label={`Bearbeiten: ${profile.name}`} title="Bearbeiten" onClick={() => open(profile)}><PenLine size={16} /></button>
          <button type="button" className="icon" aria-label={`Duplizieren: ${profile.name}`} title="Duplizieren" onClick={() => void management.onDuplicate(profile)}><Copy size={16} /></button>
          <button type="button" className="icon" aria-label={`${archiveLabel}: ${profile.name}`} title={archiveLabel}
            onClick={() => void onSave({ ...profile, status: archived ? 'active' : 'archived' })}><ArchiveAction size={16} /></button>
          <button type="button" className="icon remove-entry" aria-label={`Löschen: ${profile.name}`} title="Löschen" onClick={() => {
            if (window.confirm(`„${profile.name}“ und die zugehörigen Referenzen löschen? Frühere Profilversionen bleiben verfügbar.`)) void onDelete(profile.id);
          }}><Trash2 size={16} /></button>
        </div>
      </li>;
    })}</ul> : <p className="topic-empty">Keine Brand Profiles angelegt.</p>}
    <ProfileManagement {...management} />
  </section>
    {editing && <BrandProfileEditor key={editing.revision} initial={editing.profile} saved={saved} topics={topics}
      contentFormats={contentFormats} references={references} onSave={onSave} onSaveReference={onSaveReference}
      onDeleteReference={onDeleteReference} onClose={() => setEditing(undefined)} management={{ ...management, onRestore: restore }} />}
  </>;
}
