import type { Idea } from '../data';
import {
  activeProfiles, relatedProfiles, type AgentConfiguration, type BrandSelection,
  type ConfigurationBundle, type ProfileVersion,
} from '../config/model';
import type { TaskReferences } from '../config/taskReferences';

export const artifactStatuses = ['Entwurf', 'In Bearbeitung', 'Freigegeben', 'Archiviert'] as const;

export interface IdeaContext extends TaskReferences {
  candidateProfileIds: string[];
  channel: string;
  contentFormat: string;
  relatedProfileIds: string[];
}

export interface ArtifactSource {
  ideaId: string | null;
  title: string;
  text: string;
  topic: string;
}

export interface BrandVersionLink {
  id: string;
  name: string;
  versionId: string;
  versionDate: string;
}

export interface ContentArtifact extends TaskReferences {
  id: string;
  title: string;
  body: string;
  primary: BrandVersionLink;
  channel: string;
  contentFormat: string;
  relatedBrands: BrandVersionLink[];
  source: ArtifactSource;
  createdAt: string;
  status: typeof artifactStatuses[number];
  variantOf: string | null;
}

export const emptyIdeaContext: IdeaContext = { candidateProfileIds: [], channel: '', contentFormat: '', relatedProfileIds: [] };

export function sourceFromIdea(idea: Idea): ArtifactSource {
  return { ideaId: idea.id, title: idea.title, text: idea.description, topic: idea.topic };
}

function link(version: ProfileVersion): BrandVersionLink {
  return { id: version.profile.id, name: version.profile.name, versionId: version.id, versionDate: version.date };
}

export function createArtifact(bundle: ConfigurationBundle, agent: AgentConfiguration | undefined, selection: BrandSelection,
  source: ArtifactSource, variant?: ContentArtifact): ContentArtifact {
  const config = bundle.current;
  const profile = activeProfiles(config).find(item => item.id === selection.profileId);
  if (!profile || profile.id === variant?.primary.id) throw new Error('Wähle ein zulässiges Brand Profile als Absender.');
  if (!config.channels.includes(selection.channel) || !config.contentFormats.includes(selection.contentFormat)) {
    throw new Error('Wähle einen Kanal und ein Content-Format aus dem Katalog.');
  }
  if (!source.title.trim()) throw new Error('Gib ein Ausgangsthema ein.');
  const allowedRelated = relatedProfiles(config, profile.id, agent);
  function versionFor(id: string) {
    const version = [...bundle.profileVersions].reverse().find(item => item.profile.id === id);
    if (!version) throw new Error('Die Profilversion konnte nicht gefunden werden.');
    return link(version);
  }
  if (selection.relatedProfileIds.some(id => !allowedRelated.some(item => item.id === id))) {
    throw new Error('Prüfe die Freigabe der ausgewählten Related Brands.');
  }

  return {
    id: crypto.randomUUID(), title: source.title, body: source.text, primary: versionFor(profile.id),
    channel: selection.channel, contentFormat: selection.contentFormat,
    relatedBrands: [...new Set(selection.relatedProfileIds)].map(versionFor),
    assetRefs: selection.assetRefs,
    topicRefs: selection.topicRefs,
    artifactRefs: source.ideaId
      ? [...(selection.artifactRefs ?? []).filter(item => item.artifactId !== source.ideaId || item.typeId !== 'idea-record'), { artifactId: source.ideaId, typeId: 'idea-record' }]
      : selection.artifactRefs,
    source, createdAt: new Date().toISOString(), status: 'Entwurf', variantOf: variant?.id ?? null,
  };
}
