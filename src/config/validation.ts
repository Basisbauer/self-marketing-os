import {
  agentIcons, agentStatuses, behaviorFields, handoverFields, inheritedContext, inputTypes, interfaceFields, knowledgeFields,
  migrateInstructions, modelFields, newAgent, newModelSettings, newToolSettings, profileModes, reasoningLevels, selectionModes, taskFields, toolCatalog, toolFields,
  toolPermissions, type AgentBundle, type AgentConfiguration, type AgentVersion, type ModelSettings, type ToolId, type ToolSettings,
} from './agentModel';
import { assetTypes } from './taskReferences';
import {
  accessKeys, agentAreas, corporateFields, defaultChannels, defaultContentFormats, formatFields, foundationKeys, foundationSections, profileKinds, profileStatuses, ratings, viewpoints,
  type AccessKey, type BrandProfile, type Configuration, type ConfigurationBundle,
  type ConfigurationVersion, type FoundationFields, type ProfileBundle, type ProfileVersion, type ReferenceExample, type ReferenceFile,
} from './model';

function invalid(path: string): never {
  throw new Error(`Ungültiger Konfigurationswert in ${path}.`);
}

function record(value: unknown, path: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(path);
  return value as Record<string, unknown>;
}

function string(value: unknown, path: string): string {
  return typeof value === 'string' ? value : invalid(path);
}

function identifier(value: unknown, path: string): string {
  const id = string(value, path);
  return id.trim() ? id : invalid(path);
}

function array<T>(value: unknown, path: string, parse: (item: unknown, path: string) => T): T[] {
  if (!Array.isArray(value)) invalid(path);
  return value.map((item, index) => parse(item, `${path}[${index}]`));
}

function choice<T extends string>(value: unknown, options: readonly T[], path: string): T {
  return options.find(option => option === value) ?? invalid(path);
}

function fields<K extends string>(value: unknown, labels: Record<K, string>, path: string): Record<K, string> {
  const input = record(value, path);
  return Object.fromEntries(Object.keys(labels).map(key => [key, string(input[key], `${path}.${key}`)])) as Record<K, string>;
}

function distinct<T>(list: T[], path: string): T[] {
  return new Set(list).size === list.length ? list : invalid(path);
}

function entities<T extends { id: string }>(value: unknown, path: string, parse: (item: unknown, path: string) => T): T[] {
  const result = array(value, path, parse);
  distinct(result.map(item => item.id), path);
  return result;
}

function profile(value: unknown, path: string): BrandProfile {
  const input = record(value, path);
  const sections = record(input.sections, `${path}.sections`);
  const corporate = input.corporate === undefined ? undefined : record(input.corporate, `${path}.corporate`);
  return {
    id: identifier(input.id, `${path}.id`), name: string(input.name, `${path}.name`),
    kind: choice(input.kind, profileKinds, `${path}.kind`),
    description: string(input.description ?? '', `${path}.description`),
    status: choice(input.status ?? 'active', profileStatuses, `${path}.status`),
    image: profileImage(input.image ?? null, `${path}.image`),
    sharedFacts: string(input.sharedFacts ?? '', `${path}.sharedFacts`),
    ...(corporate && { corporate: {
      identity: fields(corporate.identity, corporateFields.identity, `${path}.corporate.identity`),
      values: fields(corporate.values, corporateFields.values, `${path}.corporate.values`),
      positioning: fields(corporate.positioning, corporateFields.positioning, `${path}.corporate.positioning`),
      portfolio: fields(corporate.portfolio, corporateFields.portfolio, `${path}.corporate.portfolio`),
    } }),
    ...(input.assetRefs !== undefined && { assetRefs: array(input.assetRefs, path + '.assetRefs', (entry, at) => ({ assetId: identifier(record(entry, at).assetId, at) })) }),
    ...(input.relevantTopics !== undefined && { relevantTopics: distinct(array(input.relevantTopics, `${path}.relevantTopics`, identifier), `${path}.relevantTopics`) }),
    sections: Object.fromEntries(foundationKeys.map(key => [
      key, fields<string>(sections[key], foundationSections[key][1], `${path}.sections.${key}`),
    ])) as FoundationFields,
    viewpoints: entities(input.viewpoints, `${path}.viewpoints`, (value, at) => {
      const row = record(value, at);
      return {
        id: identifier(row.id, `${at}.id`),
        kind: choice(row.kind, Object.keys(viewpoints) as (keyof typeof viewpoints)[], `${at}.kind`),
        topic: string(row.topic, `${at}.topic`), text: string(row.text, `${at}.text`),
      };
    }),
    formats: entities(input.formats, `${path}.formats`, (value, at) => ({
      id: identifier(record(value, at).id, `${at}.id`), ...fields(value, formatFields, at),
      catalogFormat: string(record(value, at).catalogFormat ?? '', `${at}.catalogFormat`),
    })),
  };
}

function profileImage(value: unknown, path: string): ReferenceFile | null {
  const image = file(value, path);
  if (image && !/^image\/(avif|gif|jpeg|png|webp)$/.test(image.type)) invalid(path);
  return image;
}

function file(value: unknown, path: string): ReferenceFile | null {
  if (value === null) return null;
  const input = record(value, path);
  const base64 = string(input.base64, `${path}.base64`);
  if (base64.length % 4 || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) invalid(`${path}.base64`);
  return { name: identifier(input.name, `${path}.name`), type: string(input.type, `${path}.type`), base64 };
}

function reference(value: unknown, path: string): ReferenceExample {
  const input = record(value, path);
  const text = string(input.text, `${path}.text`);
  const attachment = file(input.file, `${path}.file`);
  if (!text.trim() && !attachment) invalid(`${path}.text`);
  return {
    id: identifier(input.id, `${path}.id`), title: identifier(input.title, `${path}.title`), text, file: attachment,
    profileId: identifier(input.profileId, `${path}.profileId`), formatId: string(input.formatId, `${path}.formatId`),
    topic: string(input.topic, `${path}.topic`), rating: choice(input.rating, Object.keys(ratings) as (keyof typeof ratings)[], `${path}.rating`),
    reason: string(input.reason, `${path}.reason`), qualities: string(input.qualities, `${path}.qualities`),
    tags: array(input.tags, `${path}.tags`, string),
  };
}

function boolean(value: unknown, path: string): boolean {
  return typeof value === 'boolean' ? value : invalid(path);
}

function keyed<T extends string>(value: unknown, options: Record<T, string>, path: string): T {
  return choice(value, Object.keys(options) as T[], path);
}

function list(value: unknown, path: string) {
  return distinct(array(value, path, identifier), path);
}

function flags<T extends string>(value: unknown, options: Record<T, string>, path: string): T[] {
  return distinct(array(value, path, (entry, at) => keyed(entry, options, at)), path);
}

function positiveInteger(value: unknown, path: string): number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : invalid(path);
}

function modelSettings(value: unknown, path: string): ModelSettings {
  const input = record(value, path);
  return {
    ...fields(input, modelFields, path),
    reasoning: keyed(input.reasoning, reasoningLevels, path + '.reasoning'),
    contextBudget: input.contextBudget === null ? null : positiveInteger(input.contextBudget, path + '.contextBudget'),
  };
}

function toolSettings(value: unknown, path: string): ToolSettings {
  const tools = record(value, path);
  const items = record(tools.items, path + '.items');
  return {
    ...fields(tools, toolFields, path),
    items: Object.fromEntries(Object.entries(items).map(([id, value]) => {
      const tool = keyed<ToolId>(id, toolCatalog, path + '.items');
      const at = path + '.items.' + tool;
      const item = record(value, at);
      return [tool, { enabled: boolean(item.enabled, at), approval: boolean(item.approval, at), permission: keyed(item.permission, toolPermissions, at) }];
    })),
  };
}

function legacyAgent(input: Record<string, unknown>, path: string): AgentConfiguration {
  const area = keyed(input.area ?? 'general', agentAreas, path + '.area');
  const result = newAgent(area);
  const old = record(input.instructions, path + '.instructions');
  const read = (key: string) => string(old[key], path + '.instructions.' + key);
  const model = fields(input.model, modelFields, path + '.model');
  const related = list(input.relatedProfileIds ?? [], path + '.relatedProfileIds');
  const migrated: AgentConfiguration = {
    ...result, id: identifier(input.id, path + '.id'), name: string(input.name, path + '.name'),
    description: read('description'), purpose: read('purpose'),
    tasks: { ...result.tasks, responsibilities: read('responsibilities'), processing: read('processing'), restrictions: read('restrictions') },
    behavior: { ...result.behavior, interaction: read('interaction') },
    io: { ...result.io, requirements: read('input'), schema: read('output') },
    context: {
      ...result.context, brandMode: input.requiresProfile === true ? 'required' : result.context.brandMode,
      allowedProfiles: list(input.profileIds ?? [], path + '.profileIds'),
      defaultProfileId: string(input.defaultProfileId ?? '', path + '.defaultProfileId'), relatedProfileIds: related, additionalProfiles: related.length > 0,
      foundationAccess: distinct(array<AccessKey>(input.access, path + '.access', (entry, at) => choice(entry, accessKeys, at)), path + '.access'),
      knowledge: { ...result.context.knowledge, notes: read('knowledge') },
    },
    tools: { ...result.tools, execution: read('tools'), inheritGlobal: !read('tools').trim() },
    handover: { ...result.handover, triggers: read('handover') },
    model: { ...result.model, ...model, inheritGlobal: !Object.values(model).some(value => value.trim()) },
    legacy: { channels: list(input.channels ?? [], path + '.channels'), contentFormats: list(input.contentFormats ?? [], path + '.contentFormats') },
  };
  return { ...migrated, instructions: migrateInstructions(migrated) };
}

function agent(value: unknown, path: string, allowLegacy = false): AgentConfiguration {
  const input = record(value, path);
  if (allowLegacy && input.instructions !== undefined && input.tasks === undefined) return legacyAgent(input, path);
  const io = record(input.io, path + '.io');
  const context = record(input.context, path + '.context');
  const tools = record(input.tools, path + '.tools');
  const parsedTools = toolSettings(tools, path + '.tools');
  const handover = record(input.handover, path + '.handover');
  const model = record(input.model, path + '.model');
  const legacy = input.legacy === undefined ? undefined : record(input.legacy, path + '.legacy');
  const contextFlags = [
    'additionalProfiles', 'topicAccess', 'assignTopics', 'suggestTopics', 'assetAccess', 'readAssets',
    'collectAssets', 'referenceAssets', 'editAssets', 'artifactAccess',
  ] as const;
  const flagEntries = contextFlags.map(key => [key, boolean(context[key], path + '.context.' + key)]);
  const access = Object.fromEntries(flagEntries) as Record<typeof contextFlags[number], boolean>;
  const result: AgentConfiguration = {
    id: identifier(input.id, path + '.id'), name: string(input.name, path + '.name'),
    area: keyed(input.area, agentAreas, path + '.area'), description: string(input.description, path + '.description'),
    purpose: string(input.purpose, path + '.purpose'), type: string(input.type, path + '.type'),
    instructions: '',
    icon: keyed(input.icon, agentIcons, path + '.icon'), status: keyed(input.status, agentStatuses, path + '.status'),
    tasks: fields(input.tasks, taskFields, path + '.tasks'), behavior: fields(input.behavior, behaviorFields, path + '.behavior'),
    io: {
      ...fields(io, interfaceFields, path + '.io'), inputTypes: flags(io.inputTypes, inputTypes, path + '.io.inputTypes'),
      acceptedArtifacts: list(io.acceptedArtifacts, path + '.io.acceptedArtifacts'), outputTypes: list(io.outputTypes, path + '.io.outputTypes'),
    },
    context: {
      ...access,
      profileAccess: context.profileAccess === undefined ? false : boolean(context.profileAccess, path + '.context.profileAccess'),
      profileId: string(context.profileId ?? '', path + '.context.profileId'),
      brandMode: keyed(context.brandMode, profileModes, path + '.context.brandMode'),
      selectionMode: keyed(context.selectionMode, selectionModes, path + '.context.selectionMode'),
      profileKinds: distinct(array(context.profileKinds, path + '.context.profileKinds', (entry, at) => choice(entry, profileKinds, at)), path + '.context.profileKinds'),
      allowedProfiles: list(context.allowedProfiles, path + '.context.allowedProfiles'),
      defaultProfileId: string(context.defaultProfileId, path + '.context.defaultProfileId'),
      relatedProfileIds: list(context.relatedProfileIds, path + '.context.relatedProfileIds'),
      foundationAccess: distinct(array<AccessKey>(context.foundationAccess, path + '.context.foundationAccess', (entry, at) => choice(entry, accessKeys, at)), path + '.context.foundationAccess'),
      assetTypes: flags(context.assetTypes, assetTypes, path + '.context.assetTypes'),
      knowledge: fields(context.knowledge, knowledgeFields, path + '.context.knowledge'),
    },
    tools: {
      ...parsedTools,
      inheritGlobal: tools.inheritGlobal === undefined
        ? !Object.keys(parsedTools.items).length && !parsedTools.approval.trim() && !parsedTools.execution.trim()
        : boolean(tools.inheritGlobal, path + '.tools.inheritGlobal'),
    },
    handover: {
      ...fields(handover, handoverFields, path + '.handover'),
      upstream: list(handover.upstream, path + '.handover.upstream'), downstream: list(handover.downstream, path + '.handover.downstream'),
      inherit: flags(handover.inherit, inheritedContext, path + '.handover.inherit'),
      approval: boolean(handover.approval, path + '.handover.approval'),
    },
    model: { ...modelSettings(model, path + '.model'), inheritGlobal: boolean(model.inheritGlobal, path + '.model.inheritGlobal') },
    ...(legacy && { legacy: { channels: list(legacy.channels, path + '.legacy.channels'), contentFormats: list(legacy.contentFormats, path + '.legacy.contentFormats') } }),
  };
  return { ...result, instructions: input.instructions === undefined ? migrateInstructions(result) : string(input.instructions, path + '.instructions') };
}

function readAgentVersion(value: unknown, path: string): AgentVersion {
  const row = record(value, path);
  const date = string(row.date, path + '.date');
  if (Number.isNaN(Date.parse(date))) invalid(path + '.date');
  return {
    id: identifier(row.id, path + '.id'), date, number: positiveInteger(row.number, path + '.number'),
    label: identifier(row.label, path + '.label'), agent: agent(row.agent, path + '.agent'),
  };
}

export function parseAgentBundle(value: unknown): AgentBundle {
  const input = record(value, 'Agentendatei');
  if (input.kind !== 'agent-configuration' || input.schemaVersion !== 1) throw new Error('Wähle eine exportierte Agentenkonfiguration.');
  const current = agent(input.agent, 'agent');
  const versions = entities(input.versions, 'versions', readAgentVersion);
  if (versions.some(version => version.agent.id !== current.id)) invalid('versions.agent.id');
  return { kind: 'agent-configuration', schemaVersion: 1, agent: current, versions };
}

function configuration(value: unknown, path: string, allowLegacy: boolean): Configuration {
  const input = record(value, path);
  const profiles = entities(input.profiles, `${path}.profiles`, profile);
  const references = entities(input.references, `${path}.references`, reference);
  const agents = entities(input.agents, path + '.agents', (value, at) => agent(value, at, allowLegacy));
  const ids = new Map(profiles.map(item => [item.id, item]));
  for (const item of references) {
    const owner = ids.get(item.profileId);
    if (!owner || (item.formatId && !owner.formats.some(format => format.id === item.formatId))) invalid(`${path}.references.${item.id}`);
  }
  distinct(agents.filter(item => item.area !== 'general').map(item => item.area), `${path}.agents.area`);
  return {
    projectRules: string(input.projectRules, path + '.projectRules'), profiles, references, agents,
    modelDefaults: input.modelDefaults === undefined && allowLegacy ? newModelSettings() : modelSettings(input.modelDefaults, path + '.modelDefaults'),
    toolDefaults: input.toolDefaults === undefined ? {
      ...newToolSettings(),
      items: Object.fromEntries(agents.flatMap(agent => Object.keys(agent.tools.items))
        .map(id => [id, { enabled: false, approval: false, permission: 'none' }])),
    } : toolSettings(input.toolDefaults, path + '.toolDefaults'),
    channels: distinct(array(input.channels ?? defaultChannels, `${path}.channels`, identifier), `${path}.channels`),
    contentFormats: distinct(array(input.contentFormats ?? defaultContentFormats, `${path}.contentFormats`, identifier), `${path}.contentFormats`),
  };
}

export function parseBundle(value: unknown): ConfigurationBundle {
  const input = record(value, 'Datei');
  if (input.schemaVersion !== 1 && input.schemaVersion !== 2 && input.schemaVersion !== 3 && input.schemaVersion !== 4 && input.schemaVersion !== 5) throw new Error('Diese JSON-Datei hat eine unbekannte Schema-Version.');
  const allowLegacy = input.schemaVersion < 3;
  const current = configuration(input.current, 'current', allowLegacy);
  const versions = entities<ConfigurationVersion>(input.versions, 'versions', (value, path) => {
      const row = record(value, path);
      const date = string(row.date, `${path}.date`);
      if (Number.isNaN(Date.parse(date))) invalid(`${path}.date`);
      return {
        id: identifier(row.id, `${path}.id`), date, label: identifier(row.label, `${path}.label`),
        snapshot: configuration(row.snapshot, path + '.snapshot', allowLegacy),
      };
    });
  const history = input.schemaVersion === 1
    ? [...versions, { id: 'current', date: versions.at(-1)?.date ?? new Date().toISOString(), label: 'Übernommener Stand', snapshot: current }]
      .flatMap(version => version.snapshot.profiles.map(profile => ({
        id: JSON.stringify([version.id, profile.id]), date: version.date, label: version.label, profile,
        references: version.snapshot.references.filter(item => item.profileId === profile.id),
      })))
    : entities(input.profileVersions, 'profileVersions', profileVersion);
  const agentVersions: AgentVersion[] = allowLegacy ? [] : entities(input.agentVersions, 'agentVersions', readAgentVersion);
  if (allowLegacy) {
    const latest = new Map<string, AgentVersion>();
    for (const version of [...versions, { id: 'current', date: versions.at(-1)?.date ?? new Date().toISOString(), label: 'Übernommener Stand', snapshot: current }]) {
      for (const item of version.snapshot.agents) {
        const previous = latest.get(item.id);
        if (previous && JSON.stringify(previous.agent) === JSON.stringify(item)) continue;
        const migrated = { id: JSON.stringify([version.id, item.id]), number: (previous?.number ?? 0) + 1, date: version.date, label: version.label, agent: item };
        latest.set(item.id, migrated);
        agentVersions.push(migrated);
      }
    }
  }
  return { schemaVersion: 5, current, versions, profileVersions: history, agentVersions };
}

function profileReferences(value: unknown, owner: BrandProfile, path: string) {
  const references = entities(value, path, reference);
  if (references.some(item => item.profileId !== owner.id || (item.formatId && !owner.formats.some(format => format.id === item.formatId)))) invalid(path);
  return references;
}

function profileVersion(value: unknown, path: string): ProfileVersion {
  const input = record(value, path);
  const owner = profile(input.profile, `${path}.profile`);
  const date = string(input.date, `${path}.date`);
  if (Number.isNaN(Date.parse(date))) invalid(`${path}.date`);
  return {
    id: identifier(input.id, `${path}.id`), date, label: identifier(input.label, `${path}.label`),
    profile: owner, references: profileReferences(input.references, owner, `${path}.references`),
  };
}

export function parseProfileBundle(value: unknown): ProfileBundle {
  const input = record(value, 'Profildatei');
  if (input.schemaVersion !== 2 || input.kind !== 'brand-profile') throw new Error('Wähle eine exportierte Brand-Profile-Datei.');
  const owner = profile(input.profile, 'profile');
  const versions = entities(input.versions, 'versions', profileVersion);
  if (versions.some(version => version.profile.id !== owner.id)) invalid('versions.profile.id');
  return { schemaVersion: 2, kind: 'brand-profile', profile: owner, references: profileReferences(input.references, owner, 'references'), versions };
}
