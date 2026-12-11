import { CheckField, optionsFor } from './AgentFields';
import { TextFields } from './Fields';
import { toolCatalog, toolFields, toolPermissions, type ToolSettings, type ToolId } from './agentModel';

const defaults = { enabled: false, approval: false, permission: 'none' } as const;

export function AgentToolsEditor({ value, onChange, global }: { value: ToolSettings; onChange: (tools: ToolSettings) => void; global?: ToolSettings }) {
  function update(id: ToolId, changes: Partial<NonNullable<ToolSettings['items'][ToolId]>>) {
    onChange({ ...value, items: { ...value.items, [id]: { ...(value.items[id] ?? global?.items[id] ?? defaults), ...changes } } });
  }

  return <>
    <p className="config-muted">Die Werkzeugliste beschreibt geplante Fähigkeiten. Alle Werkzeuge sind derzeit nicht verbunden.</p>
    {optionsFor(toolCatalog).map(([id, title]) => {
      const current = value.items[id];
      return <fieldset className="config-item config-fields config-checks" key={id}>
        <legend>{title} · Nicht verbunden</legend>
        <CheckField label={global ? 'Individuelle Einstellungen verwenden' : 'Global für die Anwendung vorsehen'}
          checked={!!current && (!global || !!global.items[id])} disabled={!!global && !global.items[id]} onChange={checked => {
          if (checked) update(id, defaults);
          else {
            const { [id]: removed, ...items } = value.items;
            onChange({ ...value, items });
          }
        }} />
        {current && (!global || global.items[id]) && <>
          <CheckField label="Enabled Tools – Aktivierung vorsehen" checked={current.enabled} onChange={enabled => update(id, { enabled })} />
          <label>Tool Permissions<select value={current.permission} onChange={event =>
            update(id, { permission: event.target.value as typeof current.permission })}>
            {optionsFor(toolPermissions).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <CheckField label="Freigabe erforderlich" checked={current.approval} onChange={approval => update(id, { approval })} />
        </>}
      </fieldset>;
    })}
    <TextFields labels={toolFields} values={value} onChange={(key, text) => onChange({ ...value, [key]: text })} />
  </>;
}
