export const assetTypes = {
  image: 'Bild', document: 'Dokument', video: 'Video', audio: 'Audioaufnahme', source: 'Quelle',
  textReference: 'Textreferenz', other: 'Weiteres Material',
} as const;
export type AssetType = keyof typeof assetTypes;

export const artifactTypes = {
  'idea-record': 'Idea Record', 'topic-record': 'Topic Record', 'content-briefing': 'Content Briefing',
  'content-artifact': 'Content Artifact', 'event-record': 'Event Record', 'event-insight': 'Event Insight',
} as const;
export type ArtifactTypeId = string;

export interface AssetReference {
  assetId: string;
}

export interface ArtifactReference {
  artifactId: string;
  typeId: ArtifactTypeId;
}

export interface TaskReferences {
  assetRefs?: AssetReference[];
  artifactRefs?: ArtifactReference[];
  topicRefs?: string[];
}

export interface TopicAssetReferences {
  topic: string;
  assetRefs: AssetReference[];
}
