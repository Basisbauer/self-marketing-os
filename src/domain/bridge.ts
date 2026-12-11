import type { Idea } from '../data';
import type { ContentArtifact } from '../studio/model';
import type { ContentArtifactRecord, IdeaRecord } from './model';

const topicId = (name: string) => `topic:${name}`;
const sourceId = (url: string) => `source:${url}`;

export function ideaToDomain(idea: Idea, updatedAt = new Date().toISOString()): IdeaRecord {
  const context = idea.context;
  const workshop = idea.workshopSelection;
  const assetIds = [...new Set([
    ...idea.files.map(file => file.id),
    ...(context?.assetRefs ?? []).map(ref => ref.assetId),
    ...(workshop?.assetRefs ?? []).map(ref => ref.assetId),
  ])];
  const topicIds = [...new Set([
    ...(idea.topic ? [topicId(idea.topic)] : []),
    ...(context?.topicRefs ?? []).map(topicId),
    ...(workshop?.topicRefs ?? []).map(topicId),
  ])];
  return {
    id: idea.id, kind: 'idea', title: idea.title, originalInput: idea.description, summary: idea.description,
    status: idea.status, legacyStatus: idea.status, createdAt: idea.date, updatedAt,
    topicIds, sourceIds: [...new Set(idea.links.map(sourceId))], assetIds,
    artifactRefs: [...(context?.artifactRefs ?? []), ...(workshop?.artifactRefs ?? [])], legacyData: idea,
  };
}

export function artifactToDomain(artifact: ContentArtifact): ContentArtifactRecord {
  const common = {
    id: artifact.id, kind: 'content-artifact' as const, brandProfileId: artifact.primary.id,
    brandProfileVersionId: artifact.primary.versionId, title: artifact.title, body: artifact.body,
    channel: artifact.channel, format: artifact.contentFormat, relatedBrandProfileIds: artifact.relatedBrands.map(brand => brand.id),
    sourceIds: [], assetIds: (artifact.assetRefs ?? []).map(ref => ref.assetId), topicIds: artifact.source.topic ? [topicId(artifact.source.topic)] : [],
    artifactRefs: artifact.artifactRefs ?? [], variantOf: artifact.variantOf, createdAt: artifact.createdAt,
    updatedAt: artifact.createdAt, status: artifact.status, legacyData: artifact,
  };
  return artifact.source.ideaId
    ? { ...common, origin: { kind: 'legacy-idea', ideaId: artifact.source.ideaId } }
    : { ...common, origin: { kind: 'legacy-topic', topic: artifact.source.topic } };
}

export function domainIdeaToLegacy(record: IdeaRecord): Idea {
  const original = record.legacyData && typeof record.legacyData === 'object' ? record.legacyData as Partial<Idea> : undefined;
  return {
    id: record.id,
    title: record.title,
    description: record.originalInput,
    topic: original?.topic ?? record.topicIds[0]?.replace(/^topic:/, '') ?? '',
    status: record.status as Idea['status'],
    date: record.createdAt,
    notes: original?.notes ?? '',
    links: original?.links ?? [],
    files: original?.files ?? [],
    ...(original?.context ? { context: original.context } : {}),
    ...(original?.workshopSelection ? { workshopSelection: original.workshopSelection } : {}),
  };
}

export function domainArtifactToLegacy(record: ContentArtifactRecord): ContentArtifact | undefined {
  if (!record.legacyData || typeof record.legacyData !== 'object') return undefined;
  const original = record.legacyData as ContentArtifact;
  return {
    ...original,
    title: record.title,
    body: record.body,
    status: record.status as ContentArtifact['status'],
  };
}
