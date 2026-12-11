import type { ContentArtifact } from '../studio/model';
import type { ConfigurationBundle } from '../config/model';
import { migrateInstructions } from '../config/agentModel';
import {
  DOMAIN_SCHEMA_VERSION, type AnyDomainRecord, type AssetRecord, type DomainManifest,
  type DomainSnapshot, type IdeaRecord, type LegacyApplicationData, type LegacyPayload,
  type RecordKind, type SourceRecord, type TopicRecord,
} from './model';

const migrationVersion = 1 as const;
const epoch = '1970-01-01T00:00:00.000Z';

function parseJson(value: string | undefined): unknown {
  if (value === undefined) return undefined;
  try { return JSON.parse(value) as unknown; } catch { return value; }
}

function object(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined;
}

function string(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function stringRefs(value: unknown, key: string): string[] {
  return Array.isArray(value) ? value.flatMap(item => {
    const ref = object(item)?.[key];
    return typeof ref === 'string' ? [ref] : [];
  }) : [];
}

function stamp(value: unknown): string {
  if (typeof value !== 'string' || !value) return epoch;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? epoch : parsed.toISOString();
}

function fingerprint(input: LegacyApplicationData): string {
  const serialized = JSON.stringify(input);
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  for (let index = 0; index < serialized.length; index += 1) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(serialized.charCodeAt(index))) * prime);
  }
  return `fnv1a64-${hash.toString(16).padStart(16, '0')}`;
}

function localPayloads(localStorage: Record<string, string>): LegacyPayload[] {
  return Object.entries(localStorage).sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) => ({
    id: `localStorage:${key}`, source: 'localStorage', sourceKey: key, value: parseJson(value),
  }));
}

function sourceId(url: string) { return `source:${url}`; }
function topicId(name: string) { return `topic:${name}`; }

function addSource(sources: Map<string, SourceRecord>, url: string, createdAt: string) {
  if (!url) return;
  const id = sourceId(url);
  if (!sources.has(id)) sources.set(id, {
    id, kind: 'source', url, title: url, createdAt, updatedAt: createdAt,
    legacyData: { origin: 'idea-link' },
  });
}

function assetRecord(
  assets: Map<string, AssetRecord>, id: string, name: string | undefined,
  mediaType: string | undefined, createdAt: string, metadata: Record<string, unknown> = {},
) {
  if (!id || assets.has(id)) return;
  assets.set(id, {
    id, kind: 'asset', name: name || id, ...(mediaType ? { mediaType } : {}), blobRef: id,
    metadata, createdAt, updatedAt: createdAt, legacyData: { storage: 'self-marketing-files' },
  });
}

function isArtifact(value: unknown): value is ContentArtifact {
  const item = object(value);
  return Boolean(item && typeof item.id === 'string' && object(item.source) && typeof item.primary === 'object');
}

function isBundle(value: unknown): value is ConfigurationBundle {
  const bundle = object(value);
  return Boolean(bundle && object(bundle.current));
}

/** Projects the existing browser stores without changing or deleting any source data. */
export function migrateLegacyData(input: LegacyApplicationData, now = new Date().toISOString()): DomainSnapshot {
  const raw = Object.fromEntries(Object.entries(input.localStorage).map(([key, value]) => [key, parseJson(value)]));
  const workspace = object(raw['self-marketing-workspace-v2']);
  const legacyIdeas = Array.isArray(workspace?.ideas) ? workspace.ideas : [];
  const legacyTopics = Array.isArray(workspace?.topics) ? workspace.topics : [];
  const fallbackIdeas = Array.isArray(raw['self-marketing-ideas-v1']) ? raw['self-marketing-ideas-v1'] : [];
  const ideasToMigrate = Array.isArray(workspace?.ideas) ? legacyIdeas : fallbackIdeas;
  const artifactsValue = raw['self-marketing-artifacts-v1'];
  const artifacts = Array.isArray(artifactsValue) ? artifactsValue.filter(isArtifact) : [];

  const topics = new Map<string, TopicRecord>();
  const referencedTopics = ideasToMigrate.flatMap(item => {
    const idea = object(item);
    return [...strings(object(idea?.context)?.topicRefs), ...strings(object(idea?.workshopSelection)?.topicRefs)];
  });
  for (const value of [...legacyTopics, ...ideasToMigrate.map(item => object(item)?.topic), ...referencedTopics, ...artifacts.map(item => item.source.topic)]) {
    if (typeof value !== 'string' || !value) continue;
    const id = topicId(value);
    if (!topics.has(id)) topics.set(id, { id, kind: 'topic', name: value, createdAt: epoch, updatedAt: epoch });
  }

  const sources = new Map<string, SourceRecord>();
  const assets = new Map<string, AssetRecord>();
  const ideas: IdeaRecord[] = ideasToMigrate.flatMap((value): IdeaRecord[] => {
    const idea = object(value);
    if (!idea || typeof idea.id !== 'string') return [];
    const createdAt = stamp(idea.date);
    const topic = string(idea.topic);
    const links = strings(idea.links);
    links.forEach(url => addSource(sources, url, createdAt));
    const files = Array.isArray(idea.files) ? idea.files : [];
    const context = object(idea.context);
    const workshop = object(idea.workshopSelection);
    const assetIds = [...new Set([
      ...files.flatMap(file => typeof object(file)?.id === 'string' ? [string(object(file)?.id)] : []),
      ...stringRefs(context?.assetRefs, 'assetId'), ...stringRefs(workshop?.assetRefs, 'assetId'),
    ])];
    const topicIds = [...new Set([
      ...(topic ? [topicId(topic)] : []),
      ...strings(context?.topicRefs).map(topicId), ...strings(workshop?.topicRefs).map(topicId),
    ])];
    for (const assetId of assetIds) assetRecord(assets, assetId, assetId, undefined, createdAt, { source: 'idea-reference' });
    for (const fileValue of files) {
      const file = object(fileValue);
      if (typeof file?.id === 'string') assetRecord(assets, file.id, string(file.name), string(file.type), createdAt, { source: 'idea-file' });
    }
    const id = idea.id;
    const status = string(idea.status, 'Neu');
    const existingRefs = Array.isArray(idea.artifactRefs) ? idea.artifactRefs : [];
    const artifactRefs = [
      ...existingRefs.filter(ref => object(ref) && typeof object(ref)?.artifactId === 'string'),
      ...artifacts.filter(item => item.source.ideaId === id).map(item => ({ artifactId: item.id, typeId: 'content-artifact' })),
    ];
    return [{
      id, kind: 'idea', originalInput: string(idea.description), title: string(idea.title), summary: string(idea.description),
      topicIds, sourceIds: links.map(sourceId), assetIds,
      artifactRefs, createdAt, updatedAt: createdAt, status, legacyStatus: status, legacyData: value,
    }];
  });

  for (const file of input.files) {
    const fileDate = typeof file.lastModified === 'number' ? new Date(file.lastModified) : undefined;
    const date = fileDate && !Number.isNaN(fileDate.getTime()) ? fileDate.toISOString() : epoch;
    assetRecord(assets, file.id, file.name, file.type, date, { indexedDb: 'self-marketing-files', fileLastModified: file.lastModified });
  }

  for (const artifact of artifacts) {
    const createdAt = stamp(artifact.createdAt);
    for (const ref of artifact.assetRefs ?? []) assetRecord(assets, ref.assetId, ref.assetId, undefined, createdAt, { source: 'content-artifact-reference' });
  }

  const legacyReworks = raw['self-marketing-rework-drafts-v1'];
  if (Array.isArray(legacyReworks)) {
    for (const draft of legacyReworks) {
      const sourceEntries = object(draft)?.sources;
      if (Array.isArray(sourceEntries)) {
        for (const entry of sourceEntries) addSource(sources, string(object(entry)?.url), epoch);
      }
      const assetsInDraft = object(draft)?.assets;
      if (!Array.isArray(assetsInDraft)) continue;
      for (const entry of assetsInDraft) {
        const assetId = string(object(entry)?.assetId);
        assetRecord(assets, assetId, assetId, undefined, epoch, { source: 'rework-draft-reference' });
      }
    }
  }

  const contentArtifacts = artifacts.map((artifact) => {
    const createdAt = stamp(artifact.createdAt);
    const common = {
      id: artifact.id, kind: 'content-artifact' as const, brandProfileId: artifact.primary.id,
      brandProfileVersionId: artifact.primary.versionId, title: artifact.title, body: artifact.body,
      channel: artifact.channel, format: artifact.contentFormat, relatedBrandProfileIds: artifact.relatedBrands.map(item => item.id),
      sourceIds: artifact.source.ideaId ? ideas.find(idea => idea.id === artifact.source.ideaId)?.sourceIds ?? [] : [],
      assetIds: (artifact.assetRefs ?? []).map(item => item.assetId), topicIds: artifact.source.topic ? [topicId(artifact.source.topic)] : [],
      artifactRefs: artifact.artifactRefs ?? [], variantOf: artifact.variantOf, createdAt, updatedAt: createdAt,
      status: artifact.status, legacyData: artifact,
    };
    return artifact.source.ideaId
      ? { ...common, origin: { kind: 'legacy-idea' as const, ideaId: artifact.source.ideaId } }
      : { ...common, origin: { kind: 'legacy-topic' as const, topic: artifact.source.topic } };
  });

  const payloads = localPayloads(input.localStorage);
  if (input.configuration !== undefined) payloads.push({ id: 'configuration:workspace', source: 'configuration', sourceKey: 'workspace', value: input.configuration });
  for (const file of input.files) payloads.push({ id: `file-metadata:${file.id}`, source: 'file-metadata', sourceKey: file.id, value: file });

  const bundle = isBundle(input.configuration) ? input.configuration : undefined;
  const profileRecords = (bundle?.current.profiles ?? []).map(profile => ({
    id: profile.id, kind: 'brand-profile' as const, name: profile.name, description: profile.description, profile,
    status: profile.status, createdAt: epoch, updatedAt: epoch, legacyData: profile,
  }));
  const agentRecords = (bundle?.current.agents ?? []).map(agent => ({
    id: agent.id, kind: 'agent-profile' as const, name: agent.name, description: agent.description, icon: agent.icon,
    instructions: agent.instructions || migrateInstructions(agent), resourceAccess: agent.context, status: agent.status,
    createdAt: epoch, updatedAt: epoch, legacyData: agent,
  }));

  const records: AnyDomainRecord[] = [
    ...ideas, ...contentArtifacts, ...[...sources.values()], ...[...assets.values()], ...[...topics.values()],
    ...profileRecords, ...agentRecords,
  ];
  const recordCounts: Partial<Record<RecordKind, number>> = {};
  records.forEach(record => { recordCounts[record.kind] = (recordCounts[record.kind] ?? 0) + 1; });
  const manifest: DomainManifest = {
    schemaVersion: DOMAIN_SCHEMA_VERSION, migrationVersion, migratedAt: now,
    recordCounts, legacyPayloadCount: payloads.length, sourceFingerprint: fingerprint(input),
  };
  return { schemaVersion: DOMAIN_SCHEMA_VERSION, records, legacyPayloads: payloads, manifest };
}
