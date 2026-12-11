import { CheckField, ChoiceFields, optionsFor } from './AgentFields';
import { knowledgeFields, type AgentConfiguration } from './agentModel';
import { accessLabels, activeProfiles, profileTypeLabels, type Configuration } from './model';
import { assetTypes } from './taskReferences';
import { TextFields } from './Fields';

type Access = AgentConfiguration['context'];

export function AgentContextEditor({ value, config, onChange }: { value: Access; config: Configuration; onChange: (value: Access) => void }) {
  const update = (patch: Partial<Access>) => onChange({ ...value, ...patch });
  const profiles = activeProfiles(config);
  const selected = profiles.some(profile => profile.id === value.profileId) ? value.profileId : '';
  return <>
    <div className="config-fields">
      <fieldset className="config-fields config-checks">
        <CheckField label="Profilzugriff" checked={value.profileAccess === true} onChange={profileAccess => update({ profileAccess })} />
      </fieldset>
      <label>Brand Profile<select value={selected} disabled={!value.profileAccess}
        onChange={event => update({ profileId: event.target.value })}>
        <option value="">Globales Profil auswählen</option>
        {profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.name} · {profileTypeLabels[profile.kind]}</option>)}
      </select></label>
    </div>
    <details className="config-profile-history">
      <summary>Brand Foundation</summary>
      <ChoiceFields title="Zugriff auf Bereiche der Brand Foundation" options={optionsFor(accessLabels)} value={value.foundationAccess}
        disabled={!value.profileAccess || !selected} onChange={foundationAccess => update({ foundationAccess })} />
    </details>
    <details className="config-profile-history">
      <summary>Themenfelder</summary>
      <div className="config-fields config-checks">
        <CheckField label="Zentrale Themenfelder lesen" checked={value.topicAccess} onChange={topicAccess => update({ topicAccess })} />
        <CheckField label="Bestehende Themenfelder zuordnen" checked={value.assignTopics} onChange={assignTopics => update({ assignTopics })} />
        <CheckField label="Neue Themenfelder vorschlagen" checked={value.suggestTopics} onChange={suggestTopics => update({ suggestTopics })} />
      </div>
    </details>
    <details className="config-profile-history">
      <summary>Globale Assets</summary>
      <p className="config-muted">Die globale Asset-Bibliothek ist noch nicht angebunden. Vorhandene lokale Anhänge können bei einer Weiterverarbeitung als Referenzen ausgewählt werden.</p>
      <div className="config-fields config-checks">
        <CheckField label="Auf globale Assets zugreifen" checked={value.assetAccess} onChange={assetAccess => update({ assetAccess })} />
        <CheckField label="Assets lesen" checked={value.readAssets} onChange={readAssets => update({ readAssets })} />
        <CheckField label="Assets erfassen" checked={value.collectAssets} onChange={collectAssets => update({ collectAssets })} />
        <CheckField label="Assets referenzieren" checked={value.referenceAssets} onChange={referenceAssets => update({ referenceAssets })} />
        <CheckField label="Assets bearbeiten" checked={value.editAssets} onChange={editAssets => update({ editAssets })} />
      </div>
      <ChoiceFields title="Zulässige Asset-Typen" options={optionsFor(assetTypes)} value={value.assetTypes} onChange={types => update({ assetTypes: types })} />
    </details>
    <details className="config-profile-history">
      <summary>Artefakte und weitere Wissensbestände</summary>
      <div className="config-fields config-checks">
        <CheckField label="Auf vorhandene Artefakte zugreifen" checked={value.artifactAccess} onChange={artifactAccess => update({ artifactAccess })} />
      </div>
      <TextFields labels={knowledgeFields} values={value.knowledge} onChange={(key, text) => update({ knowledge: { ...value.knowledge, [key]: text } })} />
    </details>
  </>;
}
