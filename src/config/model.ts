import { newModelSettings, newToolSettings, type AgentConfiguration, type AgentVersion, type ModelSettings, type ToolSettings } from './agentModel';
import type { AssetReference, TaskReferences } from './taskReferences';
export { newAgent, type AgentConfiguration } from './agentModel';

export const foundationSections = {
  identity: ['About Me / Brand Identity', {
    identity: 'Persönlichkeit oder Markenidentität', biography: 'Biografie und Hintergrund',
    experience: 'Berufliche Erfahrungen', skills: 'Kompetenzen', interests: 'Interessen',
  }],
  values: ['Values & Beliefs', {
    values: 'Werte', beliefs: 'Überzeugungen', attitudes: 'Grundhaltungen', principles: 'Inhaltliche Prinzipien',
  }],
  positioning: ['Positioning', {
    perception: 'Gewünschte Wahrnehmung', strategy: 'Strategische Positionierung',
    differentiation: 'Differenzierungsmerkmale', goals: 'Ziele', audiences: 'Zielgruppen',
  }],
  strategy: ['Content Strategy', {
    topics: 'Strategische Themenfelder', focus: 'Inhaltliche Schwerpunkte', questions: 'Relevante Fragestellungen',
    exclusions: 'Ausgeschlossene Themen', objectives: 'Kommunikationsziele',
  }],
  voice: ['Tone of Voice', {
    tone: 'Tonalität', style: 'Sprachstil', vocabulary: 'Wortwahl', syntax: 'Satzstruktur',
    preferences: 'Sprachliche Präferenzen', unwanted: 'Unerwünschte Formulierungen', noGos: 'Sprachliche No-Gos',
  }],
  editorial: ['Editorial Guidelines', {
    rules: 'Verbindliche redaktionelle Regeln', quality: 'Qualitätsanforderungen', sources: 'Umgang mit Fakten und Quellen',
    authenticity: 'Anforderungen an Authentizität', restrictions: 'Verbindliche Einschränkungen',
  }],
} as const;

export type FoundationSection = keyof typeof foundationSections;
export type FoundationFields = { [Section in FoundationSection]: Record<keyof typeof foundationSections[Section][1], string> };

export const foundationKeys = Object.keys(foundationSections) as FoundationSection[];
export const corporateFields = {
  identity: {
    company: 'Unternehmensbeschreibung', brand: 'Markenidentität', history: 'Unternehmensgeschichte',
    understanding: 'Selbstverständnis',
  },
  values: { company: 'Unternehmenswerte', brand: 'Markenwerte', beliefs: 'Grundüberzeugungen', principles: 'Inhaltliche Prinzipien' },
  positioning: {
    market: 'Marktpositionierung', differentiation: 'Differenzierungsmerkmale', audiences: 'Zielgruppen',
    objectives: 'Strategische Kommunikationsziele', perception: 'Gewünschte Wahrnehmung',
  },
  portfolio: {
    products: 'Produkte', services: 'Dienstleistungen', skills: 'Kompetenzen',
    solutions: 'Lösungen', promises: 'Leistungsversprechen',
  },
} as const;
export type CorporateFields = { [Section in keyof typeof corporateFields]: Record<keyof typeof corporateFields[Section], string> };
export const profileTypeLabels = { Personal: 'Personal Profile', Corporate: 'Corporate Profile' } as const;
export const accessLabels = {
  ...Object.fromEntries(foundationKeys.map(key => [key, foundationSections[key][0]])) as Record<FoundationSection, string>,
  viewpoints: 'Points of View', formats: 'Content-Formate', references: 'Textreferenzen', portfolio: 'Leistungsportfolio (Corporate)',
} as const;
export type AccessKey = keyof typeof accessLabels;
export const accessKeys = Object.keys(accessLabels) as AccessKey[];

export const profileKinds = ['Personal', 'Corporate'] as const;
export const profileStatuses = ['active', 'archived'] as const;
export const agentAreas = { general: 'Ohne Arbeitsbereich', ideas: 'Ideenbank', workshop: 'Themenwerkstatt', studio: 'Content Studio', events: 'Event Sammler' } as const;
export const viewpoints = {
  thesis: 'These', opinion: 'Meinung', hypothesis: 'Hypothese', perspective: 'Perspektive',
  observation: 'Marktbeobachtung', standpoint: 'Fachlicher Standpunkt',
} as const;

export interface PointOfView {
  id: string;
  kind: keyof typeof viewpoints;
  topic: string;
  text: string;
}

export const formatFields = {
  name: 'Name', description: 'Beschreibung', structure: 'Strukturvorgaben',
  length: 'Längenvorgaben', quality: 'Formatbezogene Qualitätskriterien',
} as const;

export type ContentFormat = { id: string; catalogFormat: string } & Record<keyof typeof formatFields, string>;

export interface BrandProfile {
  id: string;
  name: string;
  kind: typeof profileKinds[number];
  description: string;
  status: typeof profileStatuses[number];
  image: ReferenceFile | null;
  sharedFacts: string;
  corporate?: CorporateFields;
  relevantTopics?: string[];
  assetRefs?: AssetReference[];
  sections: FoundationFields;
  viewpoints: PointOfView[];
  formats: ContentFormat[];
}

export interface ReferenceFile {
  name: string;
  type: string;
  base64: string;
}

export const ratings = { positive: 'Positiv', negative: 'Negativ' } as const;

export interface ReferenceExample {
  id: string;
  title: string;
  text: string;
  file: ReferenceFile | null;
  profileId: string;
  formatId: string;
  topic: string;
  rating: keyof typeof ratings;
  reason: string;
  qualities: string;
  tags: string[];
}

export const workspaceAgentAreas = ['ideas', 'workshop', 'studio', 'events'] as const;
export type WorkspaceAgentArea = typeof workspaceAgentAreas[number];

export interface Configuration {
  projectRules: string;
  channels: string[];
  contentFormats: string[];
  profiles: BrandProfile[];
  references: ReferenceExample[];
  agents: AgentConfiguration[];
  modelDefaults: ModelSettings;
  toolDefaults: ToolSettings;
}

export interface ConfigurationVersion {
  id: string;
  date: string;
  label: string;
  snapshot: Configuration;
}

export interface ConfigurationBundle {
  schemaVersion: 5;
  current: Configuration;
  versions: ConfigurationVersion[];
  profileVersions: ProfileVersion[];
  agentVersions: AgentVersion[];
}

export interface ProfileVersion {
  id: string;
  date: string;
  label: string;
  profile: BrandProfile;
  references: ReferenceExample[];
}

export interface ProfileBundle {
  schemaVersion: 2;
  kind: 'brand-profile';
  profile: BrandProfile;
  references: ReferenceExample[];
  versions: ProfileVersion[];
}

export interface BrandSelection extends TaskReferences {
  associatedProfileIds?: string[];
  profileId: string;
  channel: string;
  contentFormat: string;
  relatedProfileIds: string[];
}

export const emptySelection: BrandSelection = { profileId: '', channel: '', contentFormat: '', relatedProfileIds: [] };

export const defaultChannels = ['LinkedIn'];
export const defaultContentFormats = ['Post', 'Artikel', 'Kommentar', 'Fachartikel', 'Event Recap', 'Thought Leadership'];

export function blankFields<K extends string>(labels: Record<K, string>): Record<K, string> {
  return Object.fromEntries(Object.keys(labels).map(key => [key, ''])) as Record<K, string>;
}

export function newProfile(kind: BrandProfile['kind']): BrandProfile {
  return {
    id: crypto.randomUUID(), name: '', kind,
    description: '', status: 'active', image: null, sharedFacts: '',
    sections: Object.fromEntries(foundationKeys.map(key => [key, blankFields<string>(foundationSections[key][1])])) as FoundationFields,
    viewpoints: [], formats: [],
  };
}

export function newReference(profileId: string): ReferenceExample {
  return { id: crypto.randomUUID(), title: '', text: '', file: null, profileId, formatId: '', topic: '', rating: 'positive', reason: '', qualities: '', tags: [] };
}

export function newVersion(snapshot: Configuration, label: string): ConfigurationVersion {
  return { id: crypto.randomUUID(), date: new Date().toISOString(), label, snapshot };
}

export function initialBundle(): ConfigurationBundle {
  const current: Configuration = { projectRules: '', channels: defaultChannels, contentFormats: defaultContentFormats, profiles: [{ ...newProfile('Personal'), name: 'Personal Brand Profile' }], references: [], agents: [], modelDefaults: newModelSettings(), toolDefaults: newToolSettings() };
  return {
    schemaVersion: 5, current, versions: [newVersion(current, 'Ausgangsstand')], agentVersions: [],
    profileVersions: current.profiles.map(profile => newProfileVersion(profile, [], 'Ausgangsstand')),
  };
}

export function newProfileVersion(profile: BrandProfile, references: ReferenceExample[], label: string): ProfileVersion {
  return { id: crypto.randomUUID(), date: new Date().toISOString(), label, profile, references };
}

export function activeProfiles(config: Configuration) {
  return config.profiles.filter(profile => profile.status === 'active');
}

export function taskProfiles(config: Configuration, agent?: AgentConfiguration) {
  return activeProfiles(config).filter(profile => !agent || (agent.context.profileAccess && profile.id === agent.context.profileId));
}

export function activeWorkspaceAgent(config: Configuration, area: WorkspaceAgentArea) {
  return config.agents.find(agent => agent.area === area && agent.status === 'active');
}

export function relatedProfiles(config: Configuration, primaryId: string, agent?: AgentConfiguration) {
  return taskProfiles(config, agent).filter(profile => profile.id !== primaryId && profile.kind === 'Corporate' && profile.sharedFacts.trim());
}

export function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some(current => current.id === item.id) ? list.map(current => current.id === item.id ? item : current) : [...list, item];
}
