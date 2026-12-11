import type {
  AgentProfileRecord, AnyDomainRecord, AssetRecord, BrandProfileRecord, ContentArtifactRecord,
  ConversationRecord, IdeaRecord, MasterContentRecord, MessageRecord, PublicationRecord,
  RecordKind, SourceRecord, TopicRecord,
} from './model';

export interface Repository<T extends AnyDomainRecord> {
  get(id: string): Promise<T | undefined>;
  list(): Promise<T[]>;
  save(record: T): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface DomainRepositories {
  ideas: Repository<IdeaRecord>;
  masterContents: Repository<MasterContentRecord>;
  contentArtifacts: Repository<ContentArtifactRecord>;
  publications: Repository<PublicationRecord>;
  sources: Repository<SourceRecord>;
  assets: Repository<AssetRecord>;
  conversations: Repository<ConversationRecord>;
  messages: Repository<MessageRecord>;
  brandProfiles: Repository<BrandProfileRecord>;
  agentProfiles: Repository<AgentProfileRecord>;
  topics: Repository<TopicRecord>;
}

export type RecordFor<K extends RecordKind> = Extract<AnyDomainRecord, { kind: K }>;
