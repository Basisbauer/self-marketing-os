import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, MessageCircle, Send } from 'lucide-react';
import type { Idea } from '../data';
import type { Configuration } from '../config/model';
import type { ContentArtifact } from '../studio/model';
import type { LocalPersistenceAdapter } from '../domain/localAdapter';
import type { ContentArtifactRecord, ConversationRecord, MasterContentRecord, MessageRecord, PublicationRecord, WorkspaceStage } from '../domain/model';
import { artifactToDomain, domainArtifactToLegacy } from '../domain/bridge';

type Selection = { kind: 'idea'; id: string } | { kind: 'master-content'; id: string } | { kind: 'content-artifact'; id: string } | { kind: 'publication'; id: string };
interface Props {
  idea: Idea; ideas: Idea[]; topics: string[]; configuration?: Configuration; artifacts: ContentArtifact[];
  adapter: LocalPersistenceAdapter; onBack: () => void; onUpdateIdea: (id: string, change: (idea: Idea) => Idea) => void;
  onUpdateArtifact: (record: ContentArtifactRecord) => void;
}
const stageFor = (kind: Selection['kind']): WorkspaceStage => kind === 'idea' ? 'ideas' : kind === 'publication' ? 'publication' : kind === 'content-artifact' ? 'studio' : 'workshop';
function conversationOwner(selection: Selection, ideaId: string, publicationArtifactId?: string) {
  if (selection.kind === 'idea') return { kind: 'idea' as const, id: ideaId };
  if (selection.kind === 'master-content') return { kind: 'master-content' as const, id: selection.id };
  return { kind: 'content-artifact' as const, id: selection.kind === 'publication' ? publicationArtifactId ?? selection.id : selection.id };
}

export function IdeaWorkspace({ idea, ideas, topics, configuration, artifacts, adapter, onBack, onUpdateIdea, onUpdateArtifact }: Props) {
  const [selection, setSelection] = useState<Selection>({ kind: 'idea', id: idea.id });
  const [masters, setMasters] = useState<MasterContentRecord[]>([]);
  const [domainArtifacts, setDomainArtifacts] = useState<ContentArtifactRecord[]>([]);
  const [publications, setPublications] = useState<PublicationRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [draft, setDraft] = useState('');
  const [conversation, setConversation] = useState<ConversationRecord>();
  const [saveError, setSaveError] = useState('');

  const relatedArtifacts = useMemo(() => {
    const stored = domainArtifacts.filter(item => item.origin.kind === 'legacy-idea' && item.origin.ideaId === idea.id || item.origin.kind === 'master-content' && masters.some(master => master.id === item.masterContentId));
    const known = new Set(stored.map(item => item.id));
    return [...stored, ...artifacts.filter(item => item.source.ideaId === idea.id && !known.has(item.id)).map(artifactToDomain)];
  }, [domainArtifacts, artifacts, idea.id, masters]);
  const relatedPublications = publications.filter(item => relatedArtifacts.some(artifact => artifact.id === item.contentArtifactId));

  useEffect(() => {
    let active = true;
    Promise.all([adapter.repositories.masterContents.list(), adapter.repositories.contentArtifacts.list(), adapter.repositories.publications.list()]).then(([mc, ca, pub]) => {
      if (!active) return;
      setMasters(mc.filter(item => item.ideaId === idea.id)); setDomainArtifacts(ca); setPublications(pub);
    }).catch(() => setSaveError('Repositorydaten konnten nicht geladen werden.'));
    return () => { active = false; };
  }, [adapter, idea.id]);

  useEffect(() => {
    let active = true;
    setMessages([]); setConversation(undefined);
    const owner = conversationOwner(selection, idea.id, relatedPublications.find(item => item.id === selection.id)?.contentArtifactId);
    adapter.repositories.conversations.list().then(async conversations => {
      const current = conversations.find(item => item.owner.kind === owner.kind && item.owner.id === owner.id && item.stage === stageFor(selection.kind));
      if (!current) return;
      const found = await Promise.all(current.messageIds.map(id => adapter.repositories.messages.get(id)));
      if (active) { setConversation(current); setMessages(found.filter((message): message is MessageRecord => Boolean(message)).sort((a, b) => a.sequence - b.sequence)); }
    }).catch(() => setSaveError('Der Dialog konnte nicht geladen werden.'));
    return () => { active = false; };
  }, [adapter, idea.id, selection]);

  async function sendMessage() {
    const content = draft.trim(); if (!content) return;
    try {
      const owner = conversationOwner(selection, idea.id, relatedPublications.find(item => item.id === selection.id)?.contentArtifactId);
      const current = conversation ?? { id: crypto.randomUUID(), kind: 'conversation' as const, owner, stage: stageFor(selection.kind), messageIds: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      const message: MessageRecord = { id: crypto.randomUUID(), kind: 'message', conversationId: current.id, role: 'user', content, sequence: messages.length, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      current.messageIds = [...current.messageIds, message.id]; current.updatedAt = message.updatedAt;
      await adapter.repositories.messages.save(message); await adapter.repositories.conversations.save(current);
      setConversation(current); setMessages(previous => [...previous, message]); setDraft(''); setSaveError('');
    } catch { setSaveError('Der Dialog konnte nicht gespeichert werden.'); }
  }

  async function saveRecord<T extends MasterContentRecord | ContentArtifactRecord | PublicationRecord>(kind: Selection['kind'], record: T) {
    try {
      if (kind === 'master-content') { await adapter.repositories.masterContents.save(record as MasterContentRecord); setMasters(previous => previous.map(item => item.id === record.id ? record as MasterContentRecord : item)); }
      if (kind === 'content-artifact') { const artifact = record as ContentArtifactRecord; await adapter.repositories.contentArtifacts.save(artifact); setDomainArtifacts(previous => previous.map(item => item.id === record.id ? artifact : item)); onUpdateArtifact(artifact); }
      if (kind === 'publication') { await adapter.repositories.publications.save(record as PublicationRecord); setPublications(previous => previous.map(item => item.id === record.id ? record as PublicationRecord : item)); }
      setSaveError('');
    } catch { setSaveError('Änderung konnte nicht im lokalen Repository gespeichert werden.'); }
  }

  const selectedMaster = masters.find(item => selection.kind === 'master-content' && item.id === selection.id);
  const selectedArtifact = relatedArtifacts.find(item => selection.kind === 'content-artifact' && item.id === selection.id);
  const selectedPublication = relatedPublications.find(item => selection.kind === 'publication' && item.id === selection.id);
  const profiles = configuration?.profiles.filter(profile => profile.status === 'active') ?? [];

  return <section className="idea-workspace">
    <header className="idea-workspace-header"><button className="secondary" onClick={onBack}><ArrowLeft size={15} /> Zurück</button><div className="grow"><span>Idea Workspace</span><strong>{idea.title || 'Idee ohne Titel'}</strong></div><span className="workspace-stage">{stageFor(selection.kind)}</span></header>
    <div className="idea-workspace-grid">
      <nav className="lifecycle-nav" aria-label="Content Lifecycle">
        <h2>Lifecycle</h2><button className={`lifecycle-item ${selection.kind === 'idea' ? 'active' : ''}`} onClick={() => setSelection({ kind: 'idea', id: idea.id })}><span className="lifecycle-dot" /> Idee <small>{idea.status}</small></button>
        <div className="lifecycle-group"><span>Themenwerkstatt</span>{masters.map(master => <button key={master.id} className={`lifecycle-child ${selection.kind === 'master-content' && selection.id === master.id ? 'active' : ''}`} onClick={() => setSelection({ kind: 'master-content', id: master.id })}>{master.title || 'Master Content'}</button>)}{!masters.length && <small>Noch kein Master Content</small>}</div>
        <div className="lifecycle-group"><span>Content Studio</span>{relatedArtifacts.map(artifact => <button key={artifact.id} className={`lifecycle-child ${selection.kind === 'content-artifact' && selection.id === artifact.id ? 'active' : ''}`} onClick={() => setSelection({ kind: 'content-artifact', id: artifact.id })}>{artifact.title || 'Content Artefakt'}</button>)}{!relatedArtifacts.length && <small>Noch keine Artefakte</small>}</div>
        <div className="lifecycle-group"><span>Publikationen</span>{relatedPublications.map(publication => <button key={publication.id} className={`lifecycle-child ${selection.kind === 'publication' && selection.id === publication.id ? 'active' : ''}`} onClick={() => setSelection({ kind: 'publication', id: publication.id })}>{publication.channel || 'Publikation'} · {publication.status}</button>)}{!relatedPublications.length && <small>Noch keine Publikationen</small>}</div>
      </nav>
      <section className="workspace-chat"><div className="workspace-panel-title"><MessageCircle size={17} /><div><h2>Dialog</h2><p>Gespräch und Arbeitsergebnis bleiben getrennt.</p></div></div><div className="chat-messages" aria-live="polite">{messages.map(message => <article className="chat-message" key={message.id}><small>{message.role === 'user' ? 'Du' : 'Agent'}</small><p>{message.content}</p></article>)}{!messages.length && <p className="empty-chat">Dein Dialog zu dieser Prozessstufe erscheint hier. Eine KI-Anbindung ist für eine spätere Phase vorgesehen.</p>}</div><form className="chat-compose" onSubmit={event => { event.preventDefault(); void sendMessage(); }}><textarea aria-label="Nachricht" rows={2} placeholder="Gedanken oder Rückfragen notieren …" value={draft} onChange={event => setDraft(event.target.value)} /><button className="primary" disabled={!draft.trim()} aria-label="Nachricht speichern"><Send size={16} /></button></form></section>
      <section className="workspace-result"><div className="workspace-panel-title"><ArrowUpRight size={17} /><div><h2>Arbeitsergebnis</h2><p>Änderungen werden lokal gespeichert.</p></div></div>
        {selection.kind === 'idea' && <div className="workspace-editor"><label>Titel<input value={idea.title} onChange={event => onUpdateIdea(idea.id, current => ({ ...current, title: event.target.value }))} /></label><label>Zentrale Aussage / Beschreibung<textarea rows={8} value={idea.description} onChange={event => onUpdateIdea(idea.id, current => ({ ...current, description: event.target.value }))} /></label><label>Themenfeld<select value={idea.topic} onChange={event => onUpdateIdea(idea.id, current => ({ ...current, topic: event.target.value }))}><option value="">Ohne Themenfeld</option>{topics.map(topic => <option key={topic}>{topic}</option>)}</select></label><label>Status<select value={idea.status} onChange={event => onUpdateIdea(idea.id, current => ({ ...current, status: event.target.value as Idea['status'] }))}><option>Neu</option><option>In Bearbeitung</option><option>Übergeben</option></select></label></div>}
        {selectedMaster && <div className="workspace-editor"><label>Titel<input value={selectedMaster.title} onChange={event => void saveRecord('master-content', { ...selectedMaster, title: event.target.value, updatedAt: new Date().toISOString() })} /></label><label>Brand Profile<select value={selectedMaster.primaryBrandProfileId} onChange={event => void saveRecord('master-content', { ...selectedMaster, primaryBrandProfileId: event.target.value, updatedAt: new Date().toISOString() })}><option value="">Profil auswählen</option>{profiles.map(profile => <option value={profile.id} key={profile.id}>{profile.name} ({profile.kind})</option>)}</select></label><label>Zentrale Aussage<textarea rows={6} value={selectedMaster.centralStatement} onChange={event => void saveRecord('master-content', { ...selectedMaster, centralStatement: event.target.value, updatedAt: new Date().toISOString() })} /></label><small>Abschnitte: {selectedMaster.sections.length} · Profilwechsel bitte inhaltlich prüfen.</small></div>}
        {selectedArtifact && <div className="workspace-editor"><label>Titel<input value={selectedArtifact.title} onChange={event => void saveRecord('content-artifact', { ...selectedArtifact, title: event.target.value, updatedAt: new Date().toISOString() })} /></label><label>Inhalt<textarea rows={12} value={selectedArtifact.body} onChange={event => void saveRecord('content-artifact', { ...selectedArtifact, body: event.target.value, updatedAt: new Date().toISOString() })} /></label><label>Kanal<input value={selectedArtifact.channel} onChange={event => void saveRecord('content-artifact', { ...selectedArtifact, channel: event.target.value, updatedAt: new Date().toISOString() })} /></label></div>}
        {selectedPublication && <div className="workspace-editor"><label>Kanal<input value={selectedPublication.channel} onChange={event => void saveRecord('publication', { ...selectedPublication, channel: event.target.value, updatedAt: new Date().toISOString() })} /></label><label>Konto<input value={selectedPublication.account} onChange={event => void saveRecord('publication', { ...selectedPublication, account: event.target.value, updatedAt: new Date().toISOString() })} /></label><label>Veröffentlichungsdatum<input type="date" value={selectedPublication.publicationDate} onChange={event => void saveRecord('publication', { ...selectedPublication, publicationDate: event.target.value, updatedAt: new Date().toISOString() })} /></label><label>Status<input value={selectedPublication.status} onChange={event => void saveRecord('publication', { ...selectedPublication, status: event.target.value, updatedAt: new Date().toISOString() })} /></label><label>URL<input type="url" value={selectedPublication.url ?? ''} onChange={event => void saveRecord('publication', { ...selectedPublication, url: event.target.value, updatedAt: new Date().toISOString() })} /></label></div>}
        {selection.kind !== 'idea' && !selectedMaster && !selectedArtifact && !selectedPublication && <p className="workspace-empty-result">Dieses Arbeitsergebnis ist im aktuellen lokalen Repository nicht vorhanden.</p>}
        {saveError && <p className="error" role="alert">{saveError}</p>}
      </section>
    </div>
  </section>;
}
