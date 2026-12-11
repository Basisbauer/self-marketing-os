import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ChevronRight, Inbox, Menu, SlidersHorizontal, X } from 'lucide-react';
import '@fontsource-variable/inter';
import './style.css';
import { Sidebar, navigation, workspaceName } from './components/Sidebar';
import { Composer } from './components/Composer';
import type { IdeaProposal } from './components/IdeaWizard';
import { Library } from './components/Library';
import { Detail } from './components/Detail';
import { defaultTopics, seed, type Idea } from './data';
import { TopicSettings } from './components/TopicSettings';
import { ConfigurationSettings } from './config/ConfigurationSettings';
import { DataBackup } from './config/DataBackup';
import { AgentProfile } from './config/AgentConfiguration';
import { AgentDirectory } from './config/AgentDirectory';
import { deleteAgentState, exportAgent, importAgentState, restoreAgentState, saveAgentState } from './config/agents';
import { agentIconComponents } from './config/agentIcons';
import { BrandContextFields, inheritedSelection } from './config/BrandContextFields';
import { activeWorkspaceAgent, agentAreas, emptySelection, newAgent, upsert, workspaceAgentAreas,
  type AgentConfiguration, type BrandSelection, type ConfigurationBundle, type WorkspaceAgentArea } from './config/model';
import { download, updateBundle } from './config/repository';
import { updateProfileTopic } from './config/profiles';
import { ContentStudio } from './studio/ContentStudio';
import type { ContentArtifact } from './studio/model';
import type { ArtifactReference } from './config/taskReferences';
import { ReworkDialog } from './rework/ReworkDialog';
import { ReworkDrafts } from './rework/ReworkDrafts';
import { resultKey, reworkResults, type ReworkDraft, type ReworkOrigin } from './rework/model';
import { readStored, saveFiles, useStored } from './storage';
import { LocalPersistenceAdapter } from './domain/localAdapter';
import { domainArtifactToLegacy, ideaToDomain } from './domain/bridge';
import type { DomainManifest } from './domain/model';
import { Repository } from './components/Repository';
import { IdeaWorkspace } from './components/IdeaWorkspace';

function suggestTopic(input: string, topics: string[]) {
  const searchable = input.toLocaleLowerCase('de');
  const named = topics.find(topic => searchable.includes(topic.toLocaleLowerCase('de')));
  if (named) return named;

  const rules = [
    [/\bki\b|künstlich|automatisier/i, 'KI & Arbeitswelt'],
    [/meeting|kommunikation|feedback|gespräch/i, 'Kommunikation'],
    [/team|führung|kultur/i, 'Führung & Kultur'],
    [/event|summit|konferenz/i, 'Events & Trends'],
    [/sichtbarkeit|personal brand|selbstmarketing/i, 'Personal Branding'],
  ] as const;
  return topics.find(topic => rules.some(([pattern, label]) => topic === label && pattern.test(input))) ?? '';
}

interface WorkspaceData {
  ideas: Idea[];
  topics: string[];
}

function initialWorkspace(): WorkspaceData {
  return { ideas: readStored('self-marketing-ideas-v1', seed), topics: [...defaultTopics] };
}

function App() {
  const adapter = useMemo(() => new LocalPersistenceAdapter(), []);
  const [{ ideas, topics }, setWorkspace] = useStored('self-marketing-workspace-v2', initialWorkspace);
  const [dark, setDark] = useStored('self-marketing-dark', false);
  const [page, setPage] = useState(0);
  const [workspaceIdeaId, setWorkspaceIdeaId] = useState<string>();
  const [manifest, setManifest] = useState<DomainManifest>();
  const [migrating, setMigrating] = useState(false);
  const [detailId, setDetailId] = useState<string | undefined>(ideas[0]?.id);
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailExpanded, setDetailExpanded] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [help, setHelp] = useState(false);
  const [notice, setNotice] = useState('');
  const [configuration, setConfiguration] = useState<ConfigurationBundle>();
  const [agentProfile, setAgentProfile] = useState<AgentConfiguration>();
  const [configError, setConfigError] = useState('');
  const [artifacts, setArtifacts] = useStored<ContentArtifact[]>('self-marketing-artifacts-v1', []);
  const [eventContext, setEventContext] = useStored<BrandSelection | null>('self-marketing-event-context-v1', null);
  const [reworks, setReworks] = useStored<ReworkDraft[]>('self-marketing-rework-drafts-v1', []);
  const [reworkRequest, setReworkRequest] = useState<{ origin: ReworkOrigin; initialKey?: string }>();
  const [reworkOverview, setReworkOverview] = useState<{ selectedId?: string }>();
  const results = useMemo(() => reworkResults(ideas, artifacts), [ideas, artifacts]);
  const workshop = page === 3;
  const transferred = ideas.filter(idea => idea.status === 'Übergeben');
  const idea = (workshop ? transferred : ideas).find(item => item.id === detailId);
  const showIdeas = page === 2 || workshop;
  const fullDetail = showIdeas && Boolean(idea) && detailExpanded;
  const [, DefaultPageIcon] = navigation[page];
  const agents = configuration?.current.agents;
  const pageName = workspaceName(page, agents);
  const eventAgent = configuration && activeWorkspaceAgent(configuration.current, 'events');
  const agentArea: WorkspaceAgentArea | undefined = workspaceAgentAreas[page - 2];
  const pageAgent = agents?.find(agent => agent.area === agentArea);
  const PageIcon = pageAgent ? agentIconComponents[pageAgent.icon] : DefaultPageIcon;
  const displayedDrafts = page === 0 ? reworks : reworks.filter(draft => draft.origin.area === agentArea || draft.targetAgentId === pageAgent?.id);
  const workspaceIdea = ideas.find(item => item.id === workspaceIdeaId);

  function openRework(reference?: ArtifactReference) {
    if (!configuration || !agentArea) return;
    setReworkRequest({ origin: { area: agentArea, agentId: pageAgent?.id ?? null }, initialKey: reference && resultKey(reference) });
  }

  useEffect(() => {
    let active = true;
    updateBundle().then(bundle => { if (active) setConfiguration(bundle); }).catch(() => {
      if (active) setConfigError('Die lokale Konfiguration konnte nicht geladen werden.');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => { void adapter.getManifest().then(setManifest).catch(() => setNotice('Repositorystatus konnte nicht geladen werden.')); }, [adapter]);

  function openAgentProfile(agent?: AgentConfiguration, area?: WorkspaceAgentArea) {
    if (!configuration) return;
    if (agent) {
      setAgentProfile(agent);
    } else if (area) {
      setAgentProfile({
        ...newAgent(area), name: agentAreas[area],
      });
    }
  }

  async function changeAgents(change: (bundle: ConfigurationBundle) => ConfigurationBundle) {
    const updated = await updateBundle(change);
    setConfiguration(updated);
    return updated;
  }

  async function saveAgent(agent: AgentConfiguration, label = 'Agent-Profil gespeichert') {
    const updated = await changeAgents(bundle => saveAgentState(bundle, agent, label));
    return updated.current.agents.find(item => item.id === agent.id) ?? agent;
  }

  function addTopic(name: string) {
    setWorkspace(current => ({ ...current, topics: [...current.topics, name] }));
  }

  async function changeTopic(previous: string, name: string) {
    if (previous === name) return;
    const updated = await updateBundle(bundle => updateProfileTopic(bundle, previous, name));
    setConfiguration(updated);
    setWorkspace(current => ({
      topics: name ? current.topics.map(topic => topic === previous ? name : topic) : current.topics.filter(topic => topic !== previous),
      ideas: current.ideas.map(idea => idea.topic === previous ? { ...idea, topic: name } : idea),
    }));
  }

  function navigate(next: number, id?: string) {
    setWorkspaceIdeaId(undefined);
    setPage(next);
    setSidebarOpen(false);
    setNotice('');
    setDetailId(id ?? (next === 3 ? transferred[0]?.id : ideas[0]?.id));
    setDetailVisible(Boolean(id));
    setDetailExpanded(false);
  }

  function select(id: string) {
    setDetailId(id);
    setDetailVisible(true);
  }

  function updateIdea(id: string, change: (idea: Idea) => Idea) {
    const currentIdea = ideas.find(item => item.id === id);
    if (!currentIdea) return;
    const updatedIdea = change(currentIdea);
    setWorkspace(current => {
      return { ...current, ideas: current.ideas.map(idea => idea.id === id ? updatedIdea : idea) };
    });
    if (manifest) void adapter.repositories.ideas.save(ideaToDomain(updatedIdea)).catch(() => setNotice('Änderung konnte nicht im Repository gespeichert werden.'));
  }

  async function migrateRepository() {
    setMigrating(true); setNotice('');
    try { setManifest(await adapter.migrateLegacyData()); setNotice('Die vorhandenen Daten wurden ins Repository übernommen. Die Originaldaten bleiben erhalten.'); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Die Datenübernahme ist fehlgeschlagen.'); }
    finally { setMigrating(false); }
  }

  function closeDetails() {
    setDetailExpanded(false);
    setDetailVisible(false);
    setDetailId(undefined);
  }

  function deleteIdea(id: string) {
    setWorkspace(current => ({
      ...current,
      ideas: current.ideas.filter(idea => idea.id !== id),
    }));
    closeDetails();
    setNotice('Die Idee wurde gelöscht.');
  }

  async function capture(proposal: IdeaProposal, source: string, files: File[]) {
    const linkPattern = /https?:\/\/[^\s<>]+/gi;
    const links = Array.from(new Set([
      ...(source.match(linkPattern) ?? []),
      ...(proposal.description.match(linkPattern) ?? []),
    ]));
    const newIdea: Idea = {
      ...proposal, id: crypto.randomUUID(), title: proposal.title.trim(), date: new Date().toISOString(),
      status: 'Neu', notes: '', links, files: await saveFiles(files),
    };
    setWorkspace(current => ({
      ...current,
      ideas: [{ ...newIdea, topic: current.topics.includes(proposal.topic) ? proposal.topic : '' }, ...current.ideas],
    }));
    navigate(2, newIdea.id);
    setDetailExpanded(true);
    setNotice('Die Idee wurde im Ideenspeicher gespeichert.');
  }

  function structure(message: string, files: File[]): IdeaProposal {
    const description = message.trim();
    const lines = description.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const firstLine = lines.find(line => !/^https?:\/\/\S+$/.test(line));
    const firstSentence = firstLine?.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? firstLine;
    return {
      title: firstSentence ?? lines[0] ?? files[0]?.name ?? '',
      description,
      topic: suggestTopic(description, topics),
    };
  }

  return <div className="app" data-theme={dark ? 'dark' : 'light'}>
    <Sidebar page={page} onNavigate={navigate} dark={dark} toggleTheme={() => setDark(!dark)} open={sidebarOpen} onClose={() => setSidebarOpen(false)} onHelp={() => setHelp(true)} agents={agents} />
    <div className="workspace">
      <header className="topbar"><button className="icon mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Menü öffnen"><Menu size={21} /></button>
        <span className="crumb-home">Workspace</span><ChevronRight className="crumb-arrow" size={14} /><span className="crumb-current">{workspaceIdea ? 'Idea Workspace' : pageName}</span>
        <span className="grow" />
        {(page === 0 || agentArea) && configuration && displayedDrafts.length > 0 && <button className="icon" type="button"
          aria-label={`Weiterverarbeitungen (${displayedDrafts.length})`} title={`Weiterverarbeitungen (${displayedDrafts.length})`}
          onClick={() => setReworkOverview({})}><Inbox size={18} /></button>}
        {agentArea && <button className="secondary topbar-agent" type="button" disabled={!configuration} onClick={() =>
          openAgentProfile(pageAgent, agentArea)}>
          <SlidersHorizontal size={15} /> Agent-Profil
        </button>}
      </header>
      <div className={`workspace-body ${showIdeas && idea && !fullDetail ? 'with-detail' : ''}`}>
        {workspaceIdea && <IdeaWorkspace key={workspaceIdea.id} idea={workspaceIdea} ideas={ideas} topics={topics} configuration={configuration?.current} artifacts={artifacts} adapter={adapter} onBack={() => setWorkspaceIdeaId(undefined)} onUpdateIdea={updateIdea} onUpdateArtifact={record => {
          const legacy = domainArtifactToLegacy(record);
          if (legacy) setArtifacts(current => upsert(current, legacy));
        }} />}
        <main className="main" key={page} hidden={fullDetail || Boolean(workspaceIdea)}>
          <div className="main-inner">
            <div className="page-title"><span className="page-icon"><PageIcon size={28} strokeWidth={1.8} /></span><div><h1>{pageName}</h1>
              {page === 1 && <p>Alle Ideen und ihre verknüpften Arbeitsergebnisse an einem Ort.</p>}
              {page === 2 && <p>Durchsuche und bearbeite deine gespeicherten Ideen.</p>}
              {workshop && <p>Hier findest du deine Ideen für die nächste Ausarbeitung.</p>}</div></div>
            {page === 0 && <Composer onCapture={capture} onStructure={structure} topics={topics} />}
            {notice && <div className="notice" role="status">{notice}<button className="icon" aria-label="Hinweis schließen" onClick={() => setNotice('')}><X size={16} /></button></div>}
            {page === 1 && <Repository ideas={ideas} manifest={manifest} migrating={migrating} onMigrate={() => void migrateRepository()} onOpen={id => setWorkspaceIdeaId(id)} />}
            {showIdeas && <Library topics={topics} ideas={workshop ? transferred : ideas} selected={idea?.id} onSelect={select} workshop={workshop} />}
            {page === 0 && <section className="summary-grid" aria-label="Themen pro Bereich">
              {([ideas.length, transferred.length, artifacts.length, 0]).map((count, index) => {
                const destination = [2, 3, 4, 7][index];
                const [, Icon] = navigation[destination];
                return <button key={destination} type="button" className="card summary" onClick={() => navigate(destination)}>
                  <Icon size={20} aria-hidden="true" />
                  <strong aria-label={`${count} ${count === 1 ? 'Thema' : 'Themen'}`}>{count}</strong>
                  <span>{workspaceName(destination, agents)}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>;
              })}
            </section>}
            {page === 4 && configuration && <ContentStudio bundle={configuration} ideas={ideas} artifacts={artifacts}
              onRework={artifact => openRework(artifact && { artifactId: artifact.id, typeId: 'content-artifact' })}
              onSave={artifact => setArtifacts(current => upsert(current, artifact))} />}
            {page === 5 && configuration && <section className="card config-panel">
              <h2>Aufgabenkontext</h2>
              <BrandContextFields config={configuration.current} agent={eventAgent} allowMultiple
                value={eventContext ?? inheritedSelection(configuration.current, eventAgent, emptySelection)} onChange={setEventContext} />
            </section>}
            {(page === 4 || page === 5) && !configuration && <p role={configError ? 'alert' : 'status'}>{configError || 'Konfiguration wird geladen …'}</p>}
            {page === 9 && <div className="settings-stack">
              <section className="card settings"><h2>Darstellung</h2><label><input type="checkbox" checked={dark} onChange={event => setDark(event.target.checked)} /> Dunkler Modus</label></section>
              <DataBackup />
              <TopicSettings topics={topics} ideas={ideas} onAdd={addTopic} onChange={changeTopic} />
              {configuration && <AgentDirectory agents={configuration.current.agents} onOpen={openAgentProfile}
                onAdd={async name => { await saveAgent({ ...newAgent(), name }, 'Agent angelegt'); }}
                onSave={saveAgent}
                onImport={async incoming => { await changeAgents(bundle => importAgentState(bundle, incoming)); }}
                onDelete={async id => { await changeAgents(bundle => deleteAgentState(bundle, id)); }} />}
              <ConfigurationSettings topics={topics} bundle={configuration} onUpdate={setConfiguration} loadError={configError} />
            </div>}
            {page >= 6 && page <= 8 && <div className="card empty">Dieser Bereich ist für einen späteren Ausbauschritt vorgesehen.</div>}
          </div>
        </main>
        {showIdeas && idea && !workspaceIdea && <Detail key={idea.id} topics={topics} idea={idea} visible={detailVisible} workshop={workshop} onChange={change => updateIdea(idea.id, change)}
          config={configuration?.current} onRework={() => openRework({ artifactId: idea.id, typeId: 'idea-record' })}
          onOpenWorkspace={() => setWorkspaceIdeaId(idea.id)}
          expanded={fullDetail}
          onToggleExpanded={() => {
            setDetailVisible(true);
            setDetailExpanded(current => !current);
          }}
          onClose={closeDetails}
          onDelete={() => deleteIdea(idea.id)} />}
      </div>
    </div>
    {agentProfile && configuration && <AgentProfile key={agentProfile.id} initial={agentProfile} config={configuration.current} versions={configuration.agentVersions}
      onSave={saveAgent} onRestore={async id => {
        const updated = await changeAgents(bundle => restoreAgentState(bundle, agentProfile, id));
        return updated.current.agents.find(agent => agent.id === agentProfile.id) ?? agentProfile;
      }}
      onExport={() => {
        const saved = configuration.current.agents.find(agent => agent.id === agentProfile.id);
        if (saved) download(new Blob([JSON.stringify(exportAgent(configuration, saved), null, 2)], { type: 'application/json' }), 'self-marketing-agent.json');
      }}
      onClose={() => setAgentProfile(undefined)} />}
    {configuration && reworkRequest && <ReworkDialog configuration={configuration.current} topics={topics} results={results}
      {...reworkRequest} onClose={() => setReworkRequest(undefined)} onSave={draft => {
        setReworks(current => [draft, ...current]);
        setReworkRequest(undefined);
        setReworkOverview({ selectedId: draft.id });
      }} />}
    {configuration && reworkOverview && <ReworkDrafts drafts={displayedDrafts} configuration={configuration.current} results={results}
      selectedId={reworkOverview.selectedId} onClose={() => setReworkOverview(undefined)} />}
    {help && <div className="modal-backdrop" onClick={() => setHelp(false)}><section role="dialog" aria-modal="true" aria-labelledby="help-title" className="card help" onClick={event => event.stopPropagation()}>
      <div className="flex items-center justify-between"><h2 id="help-title">Hilfe zum Prototyp</h2><button className="icon" onClick={() => setHelp(false)} aria-label="Hilfe schließen"><X size={18} /></button></div>
      <p>Erfasse auf dem Dashboard einen Gedanken oder hänge Quellen an. Prüfe anschließend die Vorschläge für Titel, Beschreibung und Themenfeld und speichere die Idee im Ideenspeicher.</p>
      <p>Ideen und Anhänge bleiben im Browser gespeichert. Für Sprachaufnahmen benötigt der Browser Mikrofonzugriff.</p>
      <button className="primary" onClick={() => setHelp(false)}>Schließen</button>
    </section></div>}
  </div>;
}

createRoot(document.getElementById('root')!).render(<App />);
