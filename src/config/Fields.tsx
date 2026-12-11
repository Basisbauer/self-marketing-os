import { Plus, Trash2 } from 'lucide-react';

export function TextFields<K extends string>({ labels, values, onChange, singleLine = [] }: {
  labels: Record<K, string>;
  values: Record<NoInfer<K>, string>;
  onChange: (key: K, value: string) => void;
  singleLine?: K[];
}) {
  return <div className="config-fields">{(Object.keys(labels) as K[]).map(key => (
    <label key={key}>{labels[key]}
      {singleLine.includes(key)
        ? <input value={values[key]} onChange={event => onChange(key, event.target.value)} />
        : <textarea rows={2} value={values[key]} onChange={event => onChange(key, event.target.value)} />}
    </label>
  ))}</div>;
}

export function AddButton({ children, onClick, disabled }: { children: string; onClick: () => void; disabled?: boolean }) {
  return <button type="button" className="secondary" disabled={disabled} onClick={onClick}><Plus size={16} />{children}</button>;
}

export function DeleteButton({ children, onClick }: { children: string; onClick: () => void }) {
  return <button type="button" className="secondary topic-delete" onClick={onClick}><Trash2 size={15} />{children}</button>;
}

export function TopicOptions({ topics, current = '' }: { topics: string[]; current?: string }) {
  return <>
    <option value="">Ohne Themenfeld</option>
    {topics.map(topic => <option key={topic}>{topic}</option>)}
    {current && !topics.includes(current) && <option value={current}>{current} (nicht in der Themenliste)</option>}
  </>;
}

export function toggle<T>(values: T[], value: T, checked: boolean): T[] {
  return checked ? [...values, value] : values.filter(current => current !== value);
}
