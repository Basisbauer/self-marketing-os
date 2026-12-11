import { agentVersion, type AgentBundle, type AgentConfiguration } from './agentModel';
import { newVersion, upsert, type Configuration, type ConfigurationBundle } from './model';

export function trackAgentVersions(bundle: ConfigurationBundle, label: string) {
  const latest = new Map(bundle.agentVersions.map(version => [version.agent.id, version]));
  const versions = bundle.current.agents.flatMap(agent => {
    const previous = latest.get(agent.id);
    return previous && JSON.stringify(previous.agent) === JSON.stringify(agent)
      ? [] : [agentVersion(agent, (previous?.number ?? 0) + 1, label)];
  });
  return versions.length ? { ...bundle, agentVersions: [...bundle.agentVersions, ...versions] } : bundle;
}

export function changeAgentConfiguration(bundle: ConfigurationBundle, current: Configuration, label: string) {
  return trackAgentVersions({ ...bundle, current, versions: [...bundle.versions, newVersion(current, label)] }, label);
}

export function validAgentReferences(agent: AgentConfiguration, config: Configuration): AgentConfiguration {
  const ids = new Set(config.profiles.map(profile => profile.id));
  const others = new Set(config.agents.filter(item => item.id !== agent.id).map(item => item.id));
  return {
    ...agent,
    context: {
      ...agent.context,
      profileId: ids.has(agent.context.profileId) ? agent.context.profileId : '',
      allowedProfiles: agent.context.allowedProfiles.filter(id => ids.has(id)),
      relatedProfileIds: agent.context.relatedProfileIds.filter(id => ids.has(id)),
      defaultProfileId: ids.has(agent.context.defaultProfileId) ? agent.context.defaultProfileId : '',
    },
    handover: {
      ...agent.handover, upstream: agent.handover.upstream.filter(id => others.has(id)),
      downstream: agent.handover.downstream.filter(id => others.has(id)),
    },
  };
}

export function saveAgentState(bundle: ConfigurationBundle, agent: AgentConfiguration, label: string) {
  const config = bundle.current;
  if (agent.area !== 'general' && config.agents.some(item => item.id !== agent.id && item.area === agent.area)) {
    throw new Error('Dem Arbeitsbereich ist bereits ein Agent zugeordnet.');
  }
  return changeAgentConfiguration(bundle, { ...config, agents: upsert(config.agents, validAgentReferences(agent, config)) }, label);
}

export function deleteAgentState(bundle: ConfigurationBundle, id: string) {
  const current = bundle.current;
  const agents = current.agents.filter(agent => agent.id !== id).map(agent => ({
    ...agent, handover: {
      ...agent.handover, upstream: agent.handover.upstream.filter(value => value !== id),
      downstream: agent.handover.downstream.filter(value => value !== id),
    },
  }));
  return changeAgentConfiguration(bundle, { ...current, agents }, 'Agent gelöscht');
}

export function exportAgent(bundle: ConfigurationBundle, agent: AgentConfiguration): AgentBundle {
  return { kind: 'agent-configuration', schemaVersion: 1, agent, versions: bundle.agentVersions.filter(version => version.agent.id === agent.id) };
}

export function importAgentState(bundle: ConfigurationBundle, imported: AgentBundle) {
  const id = crypto.randomUUID();
  const versions = [...imported.versions].sort((a, b) => a.number - b.number).map(version => ({
    ...version, id: crypto.randomUUID(), agent: { ...version.agent, id, area: 'general' as const },
  }));
  return saveAgentState({ ...bundle, agentVersions: [...bundle.agentVersions, ...versions] }, { ...imported.agent, id, area: 'general' }, 'Agent importiert');
}

export function restoreAgentState(bundle: ConfigurationBundle, agent: AgentConfiguration, versionId: string) {
  const version = bundle.agentVersions.find(item => item.agent.id === agent.id && item.id === versionId);
  if (!version) throw new Error('Agentenversion nicht gefunden.');
  return saveAgentState(bundle, { ...version.agent, area: agent.area }, 'Agentenversion wiederhergestellt');
}
