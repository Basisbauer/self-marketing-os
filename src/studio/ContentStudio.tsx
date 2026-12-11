import { useState } from 'react';
import { ArrowLeft, ChevronRight, Copy, Plus } from 'lucide-react';
import { availableContext, BrandContextFields, inheritedSelection } from '../config/BrandContextFields';
import { ContextBlocks } from '../config/ContextBlocks';
import { assembleContext } from '../config/context';
import { activeWorkspaceAgent, emptySelection, type AgentConfiguration, type BrandSelection, type ConfigurationBundle } from '../config/model';
import type { Idea } from '../data';
import { artifactStatuses, createArtifact, emptyIdeaContext, sourceFromIdea, type ArtifactSource, type ContentArtifact } from './model';

interface Props {
  bundle: ConfigurationBundle;
  ideas: Idea[];
  artifacts: ContentArtifact[];
  onSave: (artifact: ContentArtifact) => void;
  onRework: (artifact?: ContentArtifact) => void;
}

const blankSource: ArtifactSource = { ideaId: null, title: '', text: '', topic: '' };

function fromIdea(idea?: Idea): BrandSelection {
  const context = idea?.context ?? emptyIdeaContext;
  return {
    assetRefs: context.assetRefs, artifactRefs: context.artifactRefs, topicRefs: context.topicRefs ?? (idea?.topic ? [idea.topic] : undefined),
    profileId: context.candidateProfileIds.length === 1 ? context.candidateProfileIds[0] : '',
    channel: context.channel, contentFormat: context.contentFormat, relatedProfileIds: context.relatedProfileIds,
    ...idea?.workshopSelection,
  };
}

function ArtifactForm({ bundle, ideas, variant, agent, onSave, onClose }: Omit<Props, 'artifacts' | 'onRework'> & {
  variant?: ContentArtifact;
  agent?: AgentConfiguration;
  onClose: () => void;
}) {
  const [source, setSource] = useState(variant?.source ?? blankSource);
  const [selection, setSelection] = useState<BrandSelection>(() => inheritedSelection(bundle.current, agent, variant ? {
    ...emptySelection, channel: variant.channel, contentFormat: variant.contentFormat, relatedProfileIds: variant.relatedBrands.map(brand => brand.id),
    assetRefs: variant.assetRefs, artifactRefs: variant.artifactRefs, topicRefs: variant.topicRefs,
  } : emptySelection));
  const [error, setError] = useState('');
  const chosen = ideas.find(idea => idea.id === source.ideaId);
  const inheritedCandidates = chosen?.context?.candidateProfileIds ?? [];
  const { profiles, channels, formats } = availableContext(bundle.current);
  const candidateNames = profiles.filter(profile => inheritedCandidates.includes(profile.id)).map(profile => profile.name);
  const value = selection.profileId === variant?.primary.id ? { ...selection, profileId: '' } : selection;
  const canCreate = profiles.some(profile => profile.id !== variant?.primary.id) && channels.length > 0 && formats.length > 0;

  return <form className="card config-panel" onSubmit={event => {
    event.preventDefault();
    try { onSave(createArtifact(bundle, agent, value, source, variant)); }
    catch (error) { setError(error instanceof Error ? error.message : 'Das Artefakt konnte nicht angelegt werden.'); }
  }}>
    <h2>{variant ? 'Variante für ein anderes Brand Profile' : 'Content-Artefakt anlegen'}</h2>
    {!variant && <label className="config-control">Ursprüngliche Idee<select value={source.ideaId ?? ''} onChange={event => {
      const idea = ideas.find(item => item.id === event.target.value);
      setSource(idea ? sourceFromIdea(idea) : blankSource);
      setSelection(inheritedSelection(bundle.current, agent, fromIdea(idea)));
    }}>
      <option value="">Eigenes Ausgangsthema</option>
      {ideas.map(idea => <option key={idea.id} value={idea.id}>{idea.title.trim() || 'Ohne Titel'}</option>)}
    </select></label>}
    <div className="config-fields">
      <label>Ausgangsthema<input required readOnly={!!variant} value={source.title}
        onChange={event => setSource({ ...source, title: event.target.value })} /></label>
      <label>Ausgangstext<textarea rows={3} readOnly={!!variant || !!source.ideaId} value={source.text}
        onChange={event => setSource({ ...source, text: event.target.value })} /></label>
    </div>
    {!!candidateNames.length && <p className="config-muted">Profile aus der Idee · {candidateNames.join(', ')}</p>}
    <BrandContextFields config={bundle.current} agent={agent} value={value} onChange={setSelection}
      requireProfile requireOutput excludedPrimaryId={variant?.primary.id} />
    {agent && <details className="config-profile-history">
      <summary>Kontextvorschau · {agent.name}</summary>
      <ContextBlocks blocks={assembleContext(bundle.current, agent, { ...value, topic: source.topic, knowledge: '', conversation: source.text })} />
    </details>}
    {!canCreate && <p className="config-muted">Zum Anlegen werden ein zulässiges Profil, ein Kanal und ein Content-Format benötigt. Verwalte die Auswahl in den Einstellungen.</p>}
    {error && <p className="error" role="alert">{error}</p>}
    <div className="config-actions">
      <button type="submit" className="primary" disabled={!canCreate}>{variant ? 'Variante anlegen' : 'Artefakt anlegen'}</button>
      <button type="button" className="secondary" onClick={onClose}>Abbrechen</button>
    </div>
  </form>;
}

export function ContentStudio({ bundle, ideas, artifacts, onSave, onRework }: Props) {
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [variant, setVariant] = useState<ContentArtifact>();
  const agent = activeWorkspaceAgent(bundle.current, 'studio');
  const current = artifacts.find(item => item.id === selectedId);
  const version = current && bundle.profileVersions.find(item => item.id === current.primary.versionId && item.profile.id === current.primary.id);
  if (creating) return <ArtifactForm bundle={bundle} ideas={ideas} variant={variant} agent={agent}
    onSave={artifact => { onSave(artifact); setSelectedId(artifact.id); setCreating(false); setVariant(undefined); }}
    onClose={() => { setCreating(false); setVariant(undefined); }} />;

  if (current) return <section className="card config-panel" aria-label="Content-Artefakt">
    <div className="config-heading">
      <button type="button" className="secondary" onClick={() => setSelectedId('')}><ArrowLeft size={15} /> Alle Artefakte</button>
      <div className="config-actions">
        <button type="button" className="secondary" onClick={() => onRework(current)}>Weiterverarbeiten <ChevronRight size={15} /></button>
        <button type="button" className="secondary" onClick={() => { setVariant(current); setCreating(true); }}><Copy size={15} /> Variante anlegen</button>
      </div>
    </div>
    <div className="config-fields">
      <label>Titel<input value={current.title} onChange={event => onSave({ ...current, title: event.target.value })} /></label>
      <label>Bearbeitungsstatus<select value={current.status} onChange={event => onSave({ ...current, status: event.target.value as ContentArtifact['status'] })}>
        {artifactStatuses.map(status => <option key={status}>{status}</option>)}
      </select></label>
      <label className="config-wide">Inhalt<textarea rows={9} value={current.body} onChange={event => onSave({ ...current, body: event.target.value })} /></label>
    </div>
    <dl className="artifact-meta">
      <div><dt>Primäres Brand Profile</dt><dd>{current.primary.name}</dd></div>
      <div><dt>Brand-Profile-Version</dt><dd>{version?.label ?? current.primary.versionId} · {new Date(current.primary.versionDate).toLocaleString('de-DE')}</dd></div>
      <div><dt>Channel</dt><dd>{current.channel}</dd></div>
      <div><dt>Content Format</dt><dd>{current.contentFormat}</dd></div>
      <div><dt>Ursprüngliche Idee oder Thema</dt><dd>{current.source.title}{current.source.topic ? ` · ${current.source.topic}` : ''}</dd></div>
      <div><dt>Erstellt</dt><dd>{new Date(current.createdAt).toLocaleString('de-DE')}</dd></div>
      <div><dt>Related Brands</dt><dd>{current.relatedBrands.map(brand => brand.name).join(', ') || 'Keine'}</dd></div>
      {current.variantOf && <div><dt>Variante von</dt><dd>{artifacts.find(item => item.id === current.variantOf)?.title ?? current.source.title}</dd></div>}
    </dl>
    {!!current.relatedBrands.length && <details className="config-profile-history">
      <summary>Freigegebener Sachkontext der zugeordneten Versionen</summary>
      {current.relatedBrands.map(brand => {
        const archivedVersion = bundle.profileVersions.find(item => item.id === brand.versionId && item.profile.id === brand.id);
        return <section className="artifact-facts" key={brand.id}><h3>{brand.name}</h3>
          <p>{archivedVersion?.profile.kind === 'Corporate' ? archivedVersion.profile.sharedFacts : 'Profilversion nicht verfügbar.'}</p>
        </section>;
      })}
    </details>}
  </section>;

  return <section className="card config-panel" aria-label="Content-Artefakte">
    <div className="config-heading"><h2>Content-Artefakte</h2>
      <div className="config-actions">
        {!!artifacts.length && <button type="button" className="secondary" onClick={() => onRework()}>Weiterverarbeiten <ChevronRight size={15} /></button>}
        <button type="button" className="primary" onClick={() => setCreating(true)}><Plus size={16} /> Artefakt anlegen</button>
      </div>
    </div>
    {artifacts.length ? <ul className="config-list">{artifacts.map(artifact => <li key={artifact.id}>
      <div><h3>{artifact.title.trim() || 'Ohne Titel'}</h3><p>{artifact.primary.name} · {artifact.channel} · {artifact.contentFormat} · {artifact.status}</p></div>
      <button type="button" className="secondary" onClick={() => setSelectedId(artifact.id)} aria-label={`${artifact.title || 'Artefakt'} öffnen`}>Öffnen <ChevronRight size={15} /></button>
    </li>)}</ul> : <p className="config-muted">Keine Content-Artefakte angelegt.</p>}
  </section>;
}
