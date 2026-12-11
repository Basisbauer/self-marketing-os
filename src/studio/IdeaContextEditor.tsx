import { activeProfiles, relatedProfiles, type Configuration } from '../config/model';
import { toggle } from '../config/Fields';
import type { IdeaContext } from './model';

interface Props {
  config: Configuration;
  value: IdeaContext;
  onChange: (value: IdeaContext) => void;
}

export function IdeaContextEditor({ config, value, onChange }: Props) {
  const profiles = activeProfiles(config);
  const related = relatedProfiles(config, '');
  return <section className="config-stack" aria-labelledby="idea-context-title">
    <h3 id="idea-context-title">Kontext für die Weiterentwicklung</h3>
    <div className="config-fields">
      <fieldset className="config-checks"><legend>Potenzielle Brand Profiles</legend>
        {profiles.map(profile => <label key={profile.id}>
          <input type="checkbox" checked={value.candidateProfileIds.includes(profile.id)} onChange={event =>
            onChange({ ...value, candidateProfileIds: toggle(value.candidateProfileIds, profile.id, event.target.checked) })} />
          {profile.name} · {profile.kind} Brand
        </label>)}
        {!profiles.length && <p className="config-muted">Keine aktiven Profile vorhanden.</p>}
      </fieldset>
      <fieldset className="config-checks"><legend>Related Brands · Sachkontext</legend>
        {related.map(profile => <label key={profile.id}>
          <input type="checkbox" checked={value.relatedProfileIds.includes(profile.id)} onChange={event =>
            onChange({ ...value, relatedProfileIds: toggle(value.relatedProfileIds, profile.id, event.target.checked) })} />
          {profile.name}
        </label>)}
        {!related.length && <p className="config-muted">Kein freigegebenes Unternehmensprofil verfügbar.</p>}
      </fieldset>
      <label>Channel<select value={value.channel} onChange={event => onChange({ ...value, channel: event.target.value })}>
        <option value="">Offen</option>
        {config.channels.map(channel => <option key={channel}>{channel}</option>)}
        {value.channel && !config.channels.includes(value.channel) && <option value={value.channel}>{value.channel} · nicht verfügbar</option>}
      </select></label>
      <label>Content Format<select value={value.contentFormat} onChange={event => onChange({ ...value, contentFormat: event.target.value })}>
        <option value="">Offen</option>
        {config.contentFormats.map(format => <option key={format}>{format}</option>)}
        {value.contentFormat && !config.contentFormats.includes(value.contentFormat) && <option value={value.contentFormat}>{value.contentFormat} · nicht verfügbar</option>}
      </select></label>
    </div>
  </section>;
}
