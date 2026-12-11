import type { AccessKey, BrandProfile, WorkspaceAgentArea } from './model';
import type { ArtifactTypeId, AssetType } from './taskReferences';

export const agentStatuses = { active: 'Aktiv', inactive: 'Deaktiviert', archived: 'Archiviert' } as const;
export const agentIcons = { workflow: 'Workflow', bulb: 'Idee', layers: 'Themen', pen: 'Redaktion', calendar: 'Termin', bot: 'Agent' } as const;

export const taskFields = {
  responsibilities: 'Responsibilities – Verantwortlichkeiten', processing: 'Processing Instructions – Vorgehensweise',
  decisions: 'Decision Rules – Entscheidungsregeln', restrictions: 'Restrictions – ausgeschlossene Aufgaben',
  completion: 'Completion Criteria – Abschlusskriterien',
} as const;
export const behaviorFields = {
  role: 'Functional Role – funktionale Rolle', interaction: 'Interaction Rules – Interaktionsverhalten',
  clarification: 'Clarification Rules – Rückfragen', autonomy: 'Autonomy – Selbstständigkeit',
  approval: 'Approval Rules – Nutzerfreigaben', errors: 'Error Handling – Umgang mit Unklarheiten',
  learning: 'Learning Rules – Feedback und Korrekturen',
} as const;
export const interfaceFields = {
  requirements: 'Input Requirements – Eingangsinformationen', schema: 'Output Schema – Struktur der Ergebnisse',
  quality: 'Quality Criteria – funktionale Qualitätsanforderungen', persistence: 'Persistence Rules – Speicherung',
} as const;
export const knowledgeFields = { notes: 'Weitere Wissensbestände', selection: 'Context Selection Rules – Kontextauswahl' } as const;
export const toolFields = { execution: 'Execution Rules – Ausführungsregeln', approval: 'Approval Requirements – Freigaben' } as const;
export const handoverFields = {
  triggers: 'Handover Triggers – Auslöser', schema: 'Handover Schema – Übergabestruktur',
  inheritanceRules: 'Context Inheritance – ergänzende Regeln', returns: 'Return Rules – Rückgaben',
} as const;
export const inheritedContext = {
  origin: 'Ursprüngliches Artefakt', results: 'Relevante Arbeitsergebnisse', profiles: 'Brand Profiles', topics: 'Themenfelder',
  assets: 'Asset-Referenzen', sources: 'Quellenreferenzen', assignment: 'Arbeitsauftrag', openQuestions: 'Offene Fragen und Einschränkungen',
} as const;
export const inputTypes = { text: 'Text', link: 'Link', image: 'Bild', document: 'Dokument', audio: 'Audio', video: 'Video', artifact: 'Artefakt' } as const;
export const toolCatalog = {
  webResearch: 'Web Research', knowledgeSearch: 'Knowledge Search', semanticSearch: 'Semantic Search',
  assetRetrieval: 'Asset Retrieval', documentProcessing: 'Document Processing', imageUnderstanding: 'Image Understanding',
  speechToText: 'Speech-to-Text', databaseAccess: 'Database Access', agentHandover: 'Agent Handover', external: 'Externe Integrationen',
} as const;
export const toolPermissions = { none: 'Keine', read: 'Lesen', execute: 'Ausführen', write: 'Schreiben' } as const;
export const modelFields = {
  provider: 'Provider', name: 'Model', parameters: 'Unterstützte Modellparameter',
} as const;
export const reasoningLevels = { unspecified: 'Ohne Vorgabe', low: 'Niedrig', medium: 'Mittel', high: 'Hoch' } as const;
export const profileModes = { none: 'Nicht benötigt', optional: 'Optional', required: 'Erforderlich' } as const;
export const selectionModes = { single: 'Ein Profil', multiple: 'Mehrere Profile' } as const;

type Values<T> = Record<keyof T, string>;
type FlagKey<T> = keyof T;
export type ToolId = keyof typeof toolCatalog;
export interface ModelSettings extends Values<typeof modelFields> {
  reasoning: keyof typeof reasoningLevels;
  contextBudget: number | null;
}

export type ToolSettings = Values<typeof toolFields> & {
  items: Partial<Record<ToolId, { enabled: boolean; permission: keyof typeof toolPermissions; approval: boolean }>>;
};

export interface AgentConfiguration {
  id: string;
  name: string;
  area: 'general' | WorkspaceAgentArea;
  description: string;
  purpose: string;
  instructions: string;
  type: string;
  icon: keyof typeof agentIcons;
  status: keyof typeof agentStatuses;
  tasks: Values<typeof taskFields>;
  behavior: Values<typeof behaviorFields>;
  io: Values<typeof interfaceFields> & { inputTypes: (keyof typeof inputTypes)[]; acceptedArtifacts: ArtifactTypeId[]; outputTypes: ArtifactTypeId[] };
  context: {
    profileAccess: boolean;
    profileId: string;
    brandMode: keyof typeof profileModes;
    selectionMode: keyof typeof selectionModes;
    profileKinds: BrandProfile['kind'][];
    allowedProfiles: string[];
    defaultProfileId: string;
    additionalProfiles: boolean;
    relatedProfileIds: string[];
    foundationAccess: AccessKey[];
    topicAccess: boolean;
    assignTopics: boolean;
    suggestTopics: boolean;
    assetAccess: boolean;
    assetTypes: AssetType[];
    readAssets: boolean;
    collectAssets: boolean;
    referenceAssets: boolean;
    editAssets: boolean;
    artifactAccess: boolean;
    knowledge: Values<typeof knowledgeFields>;
  };
  tools: ToolSettings & { inheritGlobal: boolean };
  handover: Values<typeof handoverFields> & {
    upstream: string[]; downstream: string[]; inherit: FlagKey<typeof inheritedContext>[]; approval: boolean;
  };
  model: ModelSettings & { inheritGlobal: boolean };
  legacy?: { channels: string[]; contentFormats: string[] };
}

export interface AgentVersion {
  id: string;
  number: number;
  date: string;
  label: string;
  agent: AgentConfiguration;
}

export interface AgentBundle {
  kind: 'agent-configuration';
  schemaVersion: 1;
  agent: AgentConfiguration;
  versions: AgentVersion[];
}

function empty<K extends string>(labels: Record<K, string>): Record<K, string> {
  return Object.fromEntries(Object.keys(labels).map(key => [key, ''])) as Record<K, string>;
}

export function newModelSettings(): ModelSettings {
  return { ...empty(modelFields), reasoning: 'unspecified', contextBudget: null };
}

export function newToolSettings(): ToolSettings {
  return { ...empty(toolFields), items: {} };
}

export function migrateInstructions(agent: Pick<AgentConfiguration, 'purpose' | 'tasks' | 'behavior' | 'io'>): string {
  function paragraphs<K extends string>(labels: Record<K, string>, values: Record<K, string>) {
    return (Object.keys(labels) as K[]).flatMap(key => values[key].trim() ? [`## ${labels[key]}\n${values[key]}`] : []);
  }
  return [
    ...(agent.purpose.trim() ? [`## Purpose – Zielsetzung\n${agent.purpose}`] : []),
    ...paragraphs<keyof typeof behaviorFields>(behaviorFields, agent.behavior),
    ...paragraphs<keyof typeof taskFields>(taskFields, agent.tasks),
    ...paragraphs<keyof typeof interfaceFields>(interfaceFields, agent.io),
  ].join('\n\n');
}

export function newAgent(area: AgentConfiguration['area'] = 'general'): AgentConfiguration {
  const workspaceDefaults = {
    general: { icon: 'bot', outputTypes: [] },
    ideas: { icon: 'bulb', outputTypes: ['idea-record'] },
    workshop: { icon: 'layers', outputTypes: ['topic-record', 'content-briefing'] },
    studio: { icon: 'pen', outputTypes: ['content-artifact'] },
    events: { icon: 'calendar', outputTypes: ['event-record', 'event-insight'] },
  } as const;
  const defaults = workspaceDefaults[area];

  return {
    id: crypto.randomUUID(), name: '', area, description: '', purpose: '', instructions: '', type: '', status: 'active', icon: defaults.icon,
    tasks: empty(taskFields), behavior: empty(behaviorFields),
    io: { ...empty(interfaceFields), inputTypes: [], acceptedArtifacts: [], outputTypes: [...defaults.outputTypes] },
    context: {
      profileAccess: false, profileId: '',
      brandMode: area === 'studio' ? 'required' : 'optional', selectionMode: area === 'workshop' || area === 'events' ? 'multiple' : 'single',
      profileKinds: ['Personal', 'Corporate'], allowedProfiles: [], defaultProfileId: '', additionalProfiles: false,
      relatedProfileIds: [], foundationAccess: [], topicAccess: false, assignTopics: false, suggestTopics: false,
      assetAccess: false, assetTypes: [], readAssets: false, collectAssets: false, referenceAssets: false, editAssets: false,
      artifactAccess: false, knowledge: empty(knowledgeFields),
    },
    tools: { ...newToolSettings(), inheritGlobal: true },
    handover: { ...empty(handoverFields), upstream: [], downstream: [], inherit: [], approval: false },
    model: { ...newModelSettings(), inheritGlobal: true },
  };
}

export function agentVersion(agent: AgentConfiguration, number: number, label: string): AgentVersion {
  return { id: crypto.randomUUID(), date: new Date().toISOString(), number, label, agent };
}

export function effectiveModel(agent: AgentConfiguration, global: ModelSettings): ModelSettings {
  if (agent.model.inheritGlobal) return global;
  const { inheritGlobal, ...settings } = agent.model;
  return settings;
}

export function effectiveTools(agent: AgentConfiguration, global: ToolSettings): ToolSettings {
  if (agent.tools.inheritGlobal) return global;
  const { inheritGlobal, items, ...rules } = agent.tools;
  return { ...rules, items: Object.fromEntries(Object.entries(global.items).map(([id, settings]) => [
    id, items[id as ToolId] ?? settings,
  ])) };
}
