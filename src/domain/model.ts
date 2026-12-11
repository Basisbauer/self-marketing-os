import type { AgentConfiguration } from '../config/agentModel';
import type { BrandProfile } from '../config/model';
import type { AssetReference, ArtifactReference } from '../config/taskReferences';

export const DOMAIN_SCHEMA_VERSION = 1 as const;

export type RecordKind =
  | 'idea' | 'master-content' | 'content-artifact' | 'publication' | 'source'
  | 'asset' | 'conversation' | 'message' | 'brand-profile' | 'agent-profile' | 'topic';

export interface DomainRecord {
  id: string;
  kind: RecordKind;
  createdAt: string;
  updatedAt: string;
  status?: string;
  /** Original source record, retained during migration for lossless recovery. */
  legacyData?: unknown;
}

export interface IdeaRecord extends Omit<DomainRecord, 'status'> {
  kind: 'idea';
  status: string;
  originalInput: string;
  title: string;
  summary: string;
  topicIds: string[];
  sourceIds: string[];
  assetIds: string[];
  artifactRefs: ArtifactReference[];
  legacyStatus?: string;
}

export interface MasterContentSection {
  id: string;
  label: string;
  content: string;
  position: number;
}

export interface MasterContentRecord extends Omit<DomainRecord, 'status'> {
  kind: 'master-content';
  status: string;
  ideaId: string;
  title: string;
  primaryBrandProfileId: string;
  centralStatement: string;
  sections: MasterContentSection[];
  sourceIds: string[];
  assetIds: string[];
}

export type ContentArtifactOrigin =
  | { kind: 'master-content'; masterContentId: string }
  | { kind: 'legacy-idea'; ideaId: string }
  | { kind: 'legacy-topic'; topic: string };

export type ContentArtifactRecord = Omit<DomainRecord, 'status'> & {
  kind: 'content-artifact';
  status: string;
  brandProfileId: string;
  brandProfileVersionId?: string;
  title: string;
  body: string;
  channel: string;
  format: string;
  relatedBrandProfileIds: string[];
  sourceIds: string[];
  assetIds: string[];
  topicIds: string[];
  artifactRefs: ArtifactReference[];
  variantOf: string | null;
} & (
  | { origin: { kind: 'master-content'; masterContentId: string }; masterContentId: string }
  | { origin: { kind: 'legacy-idea'; ideaId: string }; masterContentId?: never }
  | { origin: { kind: 'legacy-topic'; topic: string }; masterContentId?: never }
);

export interface PublicationRecord extends Omit<DomainRecord, 'status'> {
  kind: 'publication';
  status: string;
  contentArtifactId: string;
  brandProfileId: string;
  channel: string;
  account: string;
  publicationDate: string;
  url?: string;
}

export interface SourceRecord extends DomainRecord {
  kind: 'source';
  url: string;
  title: string;
  publisher?: string;
  publishedAt?: string;
  accessedAt?: string;
  note?: string;
}

export interface AssetRecord extends DomainRecord {
  kind: 'asset';
  name: string;
  mediaType?: string;
  blobRef: string;
  sourceRecordId?: string;
  metadata: Record<string, unknown>;
}

export type WorkspaceStage = 'ideas' | 'workshop' | 'studio' | 'publication';
export type ConversationOwner =
  | { kind: 'idea'; id: string }
  | { kind: 'master-content'; id: string }
  | { kind: 'content-artifact'; id: string };

export interface ConversationRecord extends DomainRecord {
  kind: 'conversation';
  owner: ConversationOwner;
  stage: WorkspaceStage;
  messageIds: string[];
}

export interface MessageRecord extends DomainRecord {
  kind: 'message';
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sequence: number;
}

export interface BrandProfileRecord extends Omit<DomainRecord, 'status'> {
  kind: 'brand-profile';
  status: string;
  name: string;
  description: string;
  profile: BrandProfile;
}

export interface AgentProfileRecord extends Omit<DomainRecord, 'status'> {
  kind: 'agent-profile';
  status: string;
  name: string;
  description: string;
  icon: string;
  instructions: string;
  resourceAccess: AgentConfiguration['context'];
}

export interface TopicRecord extends DomainRecord {
  kind: 'topic';
  name: string;
}

export type AnyDomainRecord =
  | IdeaRecord | MasterContentRecord | ContentArtifactRecord | PublicationRecord | SourceRecord
  | AssetRecord | ConversationRecord | MessageRecord | BrandProfileRecord | AgentProfileRecord | TopicRecord;

export interface LegacyPayload {
  id: string;
  source: 'localStorage' | 'configuration' | 'file-metadata';
  sourceKey: string;
  value: unknown;
}

export interface DomainManifest {
  schemaVersion: typeof DOMAIN_SCHEMA_VERSION;
  migrationVersion: 1;
  migratedAt: string;
  recordCounts: Partial<Record<RecordKind, number>>;
  legacyPayloadCount: number;
  sourceFingerprint: string;
}

export interface DomainSnapshot {
  schemaVersion: typeof DOMAIN_SCHEMA_VERSION;
  records: AnyDomainRecord[];
  legacyPayloads: LegacyPayload[];
  manifest: DomainManifest;
}

export interface LegacyFileEntry {
  id: string;
  name?: string;
  type?: string;
  lastModified?: number;
}

export interface LegacyApplicationData {
  localStorage: Record<string, string>;
  configuration?: unknown;
  files: LegacyFileEntry[];
}

export type { AssetReference };
