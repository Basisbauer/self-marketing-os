import type { Idea } from '../data';
import type { ContentArtifact } from '../studio/model';
import type { AgentConfiguration } from '../config/agentModel';
import { relatedProfiles, taskProfiles, type Configuration, type WorkspaceAgentArea } from '../config/model';
import type { ArtifactReference, AssetType } from '../config/taskReferences';

interface ProfileReference {
  profileId: string;
  role: 'primary' | 'associated' | 'related';
  versionId?: string;
}

interface ResultContext {
  profiles: ProfileReference[];
  topics: string[];
  channel: string;
  contentFormat: string;
}

interface ReworkAsset {
  assetId: string;
  name: string;
  type: AssetType | null;
}

export interface ReworkResult {
  reference: ArtifactReference;
  title: string;
  context: ResultContext;
  assets: ReworkAsset[];
  links: string[];
}

export interface ReworkOrigin {
  area: WorkspaceAgentArea;
  agentId: string | null;
}

export interface ReworkDraft {
  id: string;
  createdAt: string;
  origin: ReworkOrigin;
  targetAgentId: string;
  assignment: string;
  inputResults: ArtifactReference[];
  context: { result: ArtifactReference; selection: ResultContext }[];
  assets: { result: ArtifactReference; assetId: string }[];
  sources: { result: ArtifactReference; url: string }[];
  outputResults: ArtifactReference[];
  status: 'draft';
}

export interface ReworkSelection {
  targetId: string;
  assignment: string;
  resultKeys: string[];
  contextKeys: string[];
  assetKeys: string[];
  sourceKeys: string[];
}

export const resultKey = (reference: ArtifactReference) => JSON.stringify([reference.typeId, reference.artifactId]);
export const materialKey = (reference: ArtifactReference, material: string) => JSON.stringify([resultKey(reference), material]);

function unique<T>(values: T[], key: (value: T) => string): T[] {
  return [...new Map(values.map(value => [key(value), value])).values()];
}

export function eligibleTargets(agents: AgentConfiguration[], origin: ReworkOrigin) {
  return agents.filter(agent => agent.status === 'active' && agent.id !== origin.agentId && agent.area !== origin.area);
}

function classify(file: Idea['files'][number]): AssetType {
  if (file.type?.startsWith('image/') || /\.(avif|gif|heic|jpe?g|png|svg|webp)$/i.test(file.name)) return 'image';
  if (file.type?.startsWith('audio/') || /\.(m4a|mp3|ogg|wav)$/i.test(file.name)) return 'audio';
  if (file.type?.startsWith('video/') || /\.(mov|mp4|webm)$/i.test(file.name)) return 'video';
  if (file.type?.startsWith('text/') || /\.(docx?|xlsx?|pptx?|pdf|txt|md|csv|rtf)$/i.test(file.name)) return 'document';
  return 'other';
}

function assetLinks(idea: Idea | undefined): ReworkAsset[] {
  return (idea?.files ?? []).map(file => ({ assetId: file.id, name: file.name, type: classify(file) }));
}

function validLinks(idea: Idea | undefined) {
  return (idea?.links ?? []).filter(url => /^https?:\/\//i.test(url) && URL.canParse(url));
}

export function reworkResults(ideas: Idea[], artifacts: ContentArtifact[]): ReworkResult[] {
  const ideaById = new Map(ideas.map(idea => [idea.id, idea]));
  const knownAssets = new Map(ideas.flatMap(assetLinks).map(asset => [asset.assetId, asset]));
  const lookup = (assetId: string): ReworkAsset => knownAssets.get(assetId) ?? { assetId, name: assetId, type: null };
  return [
    ...ideas.map((idea): ReworkResult => {
      const context = idea.context;
      const task = idea.workshopSelection;
      const profiles: ProfileReference[] = [
        ...(task?.profileId ? [{ profileId: task.profileId, role: 'primary' as const }] : []),
        ...[...new Set([...(context?.candidateProfileIds ?? []), ...(task?.associatedProfileIds ?? [])])]
          .filter(id => id !== task?.profileId).map(profileId => ({ profileId, role: 'associated' as const })),
        ...(task?.relatedProfileIds ?? context?.relatedProfileIds ?? []).map(profileId => ({ profileId, role: 'related' as const })),
      ];
      return {
        reference: { artifactId: idea.id, typeId: 'idea-record' }, title: idea.title,
        context: {
          profiles, topics: [...new Set([idea.topic, ...(context?.topicRefs ?? []), ...(task?.topicRefs ?? [])])].filter(Boolean),
          channel: task?.channel ?? context?.channel ?? '', contentFormat: task?.contentFormat ?? context?.contentFormat ?? '',
        },
        assets: unique([...assetLinks(idea), ...(context?.assetRefs ?? []).map(item => lookup(item.assetId)),
          ...(task?.assetRefs ?? []).map(item => lookup(item.assetId))], item => item.assetId),
        links: validLinks(idea),
      };
    }),
    ...artifacts.map((artifact): ReworkResult => {
      const linked = artifact.source.ideaId ? ideaById.get(artifact.source.ideaId) : undefined;
      return {
        reference: { artifactId: artifact.id, typeId: 'content-artifact' }, title: artifact.title,
        context: {
          profiles: [
            { profileId: artifact.primary.id, role: 'primary', versionId: artifact.primary.versionId },
            ...artifact.relatedBrands.map(brand => ({ profileId: brand.id, role: 'related' as const, versionId: brand.versionId })),
          ],
          topics: [...new Set([artifact.source.topic, ...(artifact.topicRefs ?? [])])].filter(Boolean),
          channel: artifact.channel, contentFormat: artifact.contentFormat,
        },
        assets: unique([...(artifact.assetRefs ?? []).map(item => lookup(item.assetId)), ...assetLinks(linked)], item => item.assetId),
        links: validLinks(linked),
      };
    }),
  ];
}

export function permittedContext(result: ReworkResult, target: AgentConfiguration, config: Configuration, topics: string[]): ResultContext {
  const eligible = taskProfiles(config, target);
  const primaryId = result.context.profiles.find(item => item.role === 'primary')?.profileId ?? '';
  const related = relatedProfiles(config, primaryId, target);
  return {
    profiles: result.context.profiles.flatMap(item => {
      if (item.role === 'related') {
        return related.some(profile => profile.id === item.profileId) ? [{ profileId: item.profileId, role: item.role }] : [];
      }
      return eligible.some(profile => profile.id === item.profileId) ? [item] : [];
    }),
    topics: target.context.topicAccess ? result.context.topics.filter(topic => topics.includes(topic)) : [],
    channel: config.channels.includes(result.context.channel) ? result.context.channel : '',
    contentFormat: config.contentFormats.includes(result.context.contentFormat) ? result.context.contentFormat : '',
  };
}

export function permittedMaterials(result: ReworkResult, target: AgentConfiguration) {
  const { assetAccess, referenceAssets, assetTypes } = target.context;
  if (!assetAccess || !referenceAssets) return { assets: [], links: [] };
  return {
    assets: result.assets.filter(item => item.type !== null && assetTypes.includes(item.type)),
    links: assetTypes.includes('source') ? result.links : [],
  };
}

export function hasContext(context: ResultContext) {
  return Boolean(context.profiles.length || context.topics.length || context.channel || context.contentFormat);
}

export function createReworkDraft(selection: ReworkSelection, origin: ReworkOrigin, results: ReworkResult[], config: Configuration, topics: string[]): ReworkDraft {
  const target = eligibleTargets(config.agents, origin).find(agent => agent.id === selection.targetId);
  const selected = results.filter(result => selection.resultKeys.includes(resultKey(result.reference)));
  if (!target || !selected.length || !selection.assignment.trim()) throw new Error('Wähle einen Zielagenten, mindestens ein Ergebnis und einen Arbeitsauftrag.');
  return {
    id: crypto.randomUUID(), createdAt: new Date().toISOString(), origin, targetAgentId: target.id, assignment: selection.assignment.trim(),
    inputResults: selected.map(item => item.reference),
    context: selected.flatMap(item => {
      const context = permittedContext(item, target, config, topics);
      return selection.contextKeys.includes(resultKey(item.reference)) && hasContext(context) ? [{ result: item.reference, selection: context }] : [];
    }),
    assets: selected.flatMap(item => permittedMaterials(item, target).assets
      .filter(asset => selection.assetKeys.includes(materialKey(item.reference, asset.assetId)))
      .map(asset => ({ result: item.reference, assetId: asset.assetId }))),
    sources: selected.flatMap(item => permittedMaterials(item, target).links
      .filter(url => selection.sourceKeys.includes(materialKey(item.reference, url)))
      .map(url => ({ result: item.reference, url }))),
    outputResults: [], status: 'draft',
  };
}
