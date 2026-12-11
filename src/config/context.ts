import {
  taskProfiles, corporateFields, formatFields, foundationKeys, ratings, relatedProfiles, viewpoints,
  type AgentConfiguration, type BrandSelection, type Configuration,
} from './model';
import { corporateData, foundationView } from './profileFields';

export interface ContextSelection extends BrandSelection {
  topic: string;
  knowledge: string;
  conversation: string;
}

export interface ContextBlock {
  title: string;
  source: string;
  entries: { label: string; value: string }[];
}

function entries(labels: Record<string, string>, values: Record<string, unknown>) {
  return Object.entries(labels).flatMap(([key, label]) => {
    const value = values[key];
    return typeof value === 'string' && value.trim() ? [{ label, value }] : [];
  });
}

export function assembleContext(config: Configuration, agent: AgentConfiguration, selection: ContextSelection): ContextBlock[] {
  const profile = taskProfiles(config, agent).find(item => item.id === selection.profileId);
  const allowed = new Set(agent.context.foundationAccess);
  const supportedFormat = config.contentFormats.includes(selection.contentFormat) ? selection.contentFormat : '';
  const channel = config.channels.includes(selection.channel) ? selection.channel : '';
  const matchingFormat = supportedFormat && profile?.formats.find(item =>
    (item.catalogFormat || item.name.trim()).toLocaleLowerCase('de') === supportedFormat.toLocaleLowerCase('de'));
  const format = allowed.has('formats') && matchingFormat ? matchingFormat : undefined;
  const relevantReferences = profile && allowed.has('references') ? config.references.filter(item =>
    item.profileId === profile.id && (!item.formatId || (matchingFormat && item.formatId === matchingFormat.id))
      && (!item.topic || item.topic === selection.topic)
  ) : [];
  const allowedSections = foundationKeys.filter(key => key !== 'identity' && allowed.has(key));

  const editorial = profile ? allowedSections.flatMap(key => {
    const { title, labels, values } = foundationView(profile, key);
    return entries(labels, values).map(entry => ({ ...entry, label: `${title} · ${entry.label}` }));
  }) : [];
  if (profile?.relevantTopics?.length && allowed.has('strategy')) {
    editorial.push({ label: 'Content-Strategie · Zugeordnete Themenfelder', value: profile.relevantTopics.join(', ') });
  }
  if (allowed.has('viewpoints')) {
    for (const point of profile?.viewpoints ?? []) {
      if (point.text.trim() && (!point.topic || point.topic === selection.topic)) {
        editorial.push({ label: ['Points of View', viewpoints[point.kind], point.topic].filter(Boolean).join(' · '), value: point.text });
      }
    }
  }

  const identity = profile && allowed.has('identity') ? foundationView(profile, 'identity') : undefined;
  const identityEntries = identity ? entries(identity.labels, identity.values) : [];
  if (profile?.kind === 'Corporate' && allowed.has('portfolio')) {
    identityEntries.push(...entries(corporateFields.portfolio, corporateData(profile).portfolio)
      .map(entry => ({ ...entry, label: `Leistungsportfolio · ${entry.label}` })));
  }
  return [
    { title: 'Übergreifende Projektregeln', source: 'Gemeinsame Konfiguration', entries: entries({ rules: 'Projektregeln' }, { rules: config.projectRules }) },
    { title: 'Ausgewähltes Identitätsprofil', source: profile ? `${profile.name} · ${profile.kind} Brand` : 'Ohne primäres Profil',
      entries: identityEntries },
    { title: 'Relevante redaktionelle Vorgaben', source: profile ? 'Freigegebene Bereiche des primären Profils' : 'Identitätsprofil erforderlich', entries: editorial },
    { title: 'Passende Content-Format-Vorgaben', source: format ? format.name : 'Keine passenden Vorgaben im primären Profil freigegeben',
      entries: format ? entries(formatFields, format) : [] },
    { title: 'Relevante Referenzbeispiele', source: 'Primäres Profil sowie passendes Format und Themenfeld',
      entries: relevantReferences.map(item => ({
        label: `${item.title} · ${ratings[item.rating]}`,
        value: [
          item.text, item.file && `Referenzdatei: ${item.file.name}`, item.reason && `Begründung: ${item.reason}`,
          item.qualities && `Eigenschaften: ${item.qualities}`, item.tags.length && `Schlagwörter: ${item.tags.join(', ')}`,
        ].filter(Boolean).join('\n\n'),
      })) },
    { title: 'Funktionale Agentenanweisungen', source: agent.name || 'Aktueller Agentenentwurf',
      entries: entries({ description: 'Beschreibung', instructions: 'Agent Instructions' }, { description: agent.description, instructions: agent.instructions }) },
    { title: 'Aufgabenbezogenes Wissen', source: 'Manuell eingegebenes Vorschauwissen',
      entries: entries({ knowledge: 'Wissen' }, { knowledge: selection.knowledge }) },
    { title: 'Aktueller Gesprächskontext', source: 'Manuell eingegebener Vorschaukontext',
      entries: entries({ conversation: 'Gespräch' }, { conversation: selection.conversation }) },
    { title: 'Related Brands · Sachkontext', source: 'Explizit ausgewählter und freigegebener Unternehmenskontext',
      entries: relatedProfiles(config, profile?.id ?? '', agent).filter(item => selection.relatedProfileIds.includes(item.id))
        .map(item => ({ label: item.name, value: item.sharedFacts })) },
    { title: 'Kanal und Content-Format', source: 'Aufgabenauswahl',
      entries: entries({ channel: 'Channel', format: 'Content Format' }, { channel, format: supportedFormat }) },
  ];
}
