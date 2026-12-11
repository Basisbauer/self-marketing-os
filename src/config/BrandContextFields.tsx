import { profileTypeLabels, relatedProfiles, taskProfiles, type AgentConfiguration, type BrandSelection, type Configuration } from './model';
import { toggle } from './Fields';

export function availableContext(config: Configuration, agent?: AgentConfiguration) {
  return {
    profiles: taskProfiles(config, agent),
    channels: config.channels,
    formats: config.contentFormats,
  };
}

export function inheritedSelection(config: Configuration, agent: AgentConfiguration | undefined, previous: BrandSelection): BrandSelection {
  const { profiles, channels, formats } = availableContext(config, agent?.area === 'studio' ? undefined : agent);
  const primary = profiles.find(profile => profile.id === previous.profileId);
  const allowedRelated = relatedProfiles(config, primary?.id ?? '', agent);
  return {
    ...previous,
    profileId: primary?.id ?? '',
    associatedProfileIds: previous.associatedProfileIds?.filter(id => id !== primary?.id && profiles.some(profile => profile.id === id)),
    channel: channels.includes(previous.channel) ? previous.channel : '',
    contentFormat: formats.includes(previous.contentFormat) ? previous.contentFormat : '',
    relatedProfileIds: previous.relatedProfileIds.filter(id => allowedRelated.some(profile => profile.id === id)),
  };
}

interface Props {
  config: Configuration;
  agent?: AgentConfiguration;
  value: BrandSelection;
  onChange: (selection: BrandSelection) => void;
  requireProfile?: boolean;
  requireOutput?: boolean;
  excludedPrimaryId?: string;
  allowMultiple?: boolean;
}

export function BrandContextFields({ config, agent, value, onChange, requireProfile, requireOutput, excludedPrimaryId, allowMultiple }: Props) {
  const { profiles, channels, formats } = availableContext(config, requireProfile ? undefined : agent);
  const eligible = profiles.filter(profile => profile.id !== excludedPrimaryId);
  const selection = inheritedSelection(config, agent, value);
  const related = relatedProfiles(config, selection.profileId, agent);
  const unavailable = selection.profileId !== value.profileId || selection.channel !== value.channel
    || selection.contentFormat !== value.contentFormat || selection.relatedProfileIds.length !== value.relatedProfileIds.length;
  const showProfiles = requireProfile || !agent || !!agent.context.profileAccess;
  return <div className="config-fields">
    {showProfiles && <label>Brand Profile<select required={requireProfile} value={selection.profileId} onChange={event => {
      const profileId = event.target.value;
      onChange({ ...selection, profileId, relatedProfileIds: selection.relatedProfileIds.filter(id => id !== profileId),
        associatedProfileIds: selection.associatedProfileIds?.filter(id => id !== profileId) });
    }}>
      <option value="">{requireProfile ? 'Absender auswählen' : 'Ohne primäres Profil'}</option>
      {eligible.map(profile => <option key={profile.id} value={profile.id}>{profile.name} · {profileTypeLabels[profile.kind]}</option>)}
    </select></label>}
    {showProfiles && allowMultiple && (!agent || agent.context.selectionMode === 'multiple') && eligible.length > 0 &&
      <fieldset className="config-checks"><legend>Weitere zugeordnete Brand Profiles</legend>
        {eligible.filter(profile => profile.id !== selection.profileId).map(profile => <label key={profile.id}>
          <input type="checkbox" checked={selection.associatedProfileIds?.includes(profile.id) ?? false} onChange={event =>
            onChange({ ...selection, associatedProfileIds: toggle(selection.associatedProfileIds ?? [], profile.id, event.target.checked) })} />
          {profile.name}
        </label>)}
      </fieldset>}
    <label>Channel<select required={requireOutput} value={selection.channel} onChange={event => onChange({ ...selection, channel: event.target.value })}>
      <option value="">Kanal auswählen</option>{channels.map(channel => <option key={channel}>{channel}</option>)}
    </select></label>
    <label>Content Format<select required={requireOutput} value={selection.contentFormat} onChange={event => onChange({ ...selection, contentFormat: event.target.value })}>
      <option value="">Format auswählen</option>{formats.map(format => <option key={format}>{format}</option>)}
    </select></label>
    <fieldset className="config-checks"><legend>Related Brands · Sachkontext</legend>
      {related.length ? related.map(profile => <label key={profile.id}>
        <input type="checkbox" checked={selection.relatedProfileIds.includes(profile.id)} onChange={event =>
          onChange({ ...selection, relatedProfileIds: toggle(selection.relatedProfileIds, profile.id, event.target.checked) })} />
        {profile.name}
      </label>) : <p className="config-muted">Kein freigegebenes Unternehmensprofil verfügbar.</p>}
    </fieldset>
    {unavailable && <p className="config-muted config-wide">Zuvor gewählte Zuordnungen sind für diesen Arbeitsbereich nicht verfügbar.</p>}
  </div>;
}
