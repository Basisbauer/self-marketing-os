import type { ReactNode } from 'react';
import { TextFields, toggle } from './Fields';
import { modelFields, reasoningLevels, type ModelSettings } from './agentModel';

export function CheckField({ label, checked, onChange, disabled }: {
  label: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean;
}) {
  return <label><span>{label}</span><input type="checkbox" checked={checked} disabled={disabled} onChange={event => onChange(event.target.checked)} /></label>;
}

export function ChoiceFields<K extends string>({ title, options, value, onChange, disabled }: {
  title: string; options: [K, string][]; value: K[]; onChange: (values: K[]) => void; disabled?: boolean;
}) {
  return <fieldset className="config-fields config-checks" disabled={disabled}>
    <legend>{title}</legend>
    {options.map(([id, label]) => <CheckField key={id} label={label} checked={value.includes(id)} onChange={checked => onChange(toggle(value, id, checked))} />)}
    {!options.length && <p className="config-muted">Keine Einträge verfügbar.</p>}
  </fieldset>;
}

export function optionsFor<K extends string>(labels: Record<K, string>) {
  return Object.entries(labels) as [K, string][];
}

export function AgentGroup({ title, children }: { title: string; children: ReactNode }) {
  return <fieldset className="config-stack agent-section-group"><legend>{title}</legend>{children}</fieldset>;
}

export function ModelFields({ value, onChange, disabled }: { value: ModelSettings; onChange: (value: ModelSettings) => void; disabled?: boolean }) {
  return <fieldset className="config-stack" disabled={disabled}>
    <TextFields labels={modelFields} values={value} singleLine={['provider', 'name']} onChange={(key, text) => onChange({ ...value, [key]: text })} />
    <div className="config-fields">
      <label>Reasoning Level<select value={value.reasoning} onChange={event => onChange({ ...value, reasoning: event.target.value as ModelSettings['reasoning'] })}>
        {optionsFor(reasoningLevels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <label>Context Budget (Tokens)<input type="number" min={1} step={1} value={value.contextBudget ?? ''}
        onChange={event => {
          const budget = event.target.valueAsNumber;
          onChange({ ...value, contextBudget: Number.isSafeInteger(budget) && budget > 0 ? budget : null });
        }} /></label>
    </div>
  </fieldset>;
}
