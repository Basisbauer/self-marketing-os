import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CheckField } from '../config/AgentFields';
import { toggle } from '../config/Fields';
import { artifactTypes } from '../config/taskReferences';
import type { Configuration } from '../config/model';
import {
  createReworkDraft, eligibleTargets, materialKey, permittedContext, permittedMaterials, resultKey,
  type ReworkDraft, type ReworkOrigin, type ReworkResult, type ReworkSelection,
} from './model';

interface Props {
  configuration: Configuration;
  topics: string[];
  origin: ReworkOrigin;
  results: ReworkResult[];
  initialKey?: string;
  onSave: (draft: ReworkDraft) => void;
  onClose: () => void;
}

export function ReworkDialog({ configuration, topics, origin, results, initialKey, onSave, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState<ReworkSelection>({
    targetId: '', assignment: '', resultKeys: initialKey ? [initialKey] : [], contextKeys: [], assetKeys: [], sourceKeys: [],
  });
  const [error, setError] = useState('');
  const targets = eligibleTargets(configuration.agents, origin);
  const target = targets.find(agent => agent.id === selection.targetId);
  const selected = results.filter(result => selection.resultKeys.includes(resultKey(result.reference)));
  const filtered = results.filter(result => result.title.toLocaleLowerCase('de').includes(query.trim().toLocaleLowerCase('de')));
  useEffect(() => { dialog.current?.showModal(); }, []);

  const set = (patch: Partial<ReworkSelection>) => {
    setSelection(current => ({ ...current, ...patch }));
    setError('');
  };

  function contextLabel(result: ReworkResult) {
    if (!target) return '';
    const context = permittedContext(result, target, configuration, topics);
    return [
      ...context.profiles.map(item => {
        const name = configuration.profiles.find(profile => profile.id === item.profileId)?.name;
        return item.role === 'related' ? `${name} (Sachkontext)` : name;
      }),
      ...context.topics, context.channel, context.contentFormat,
    ].filter(Boolean).join(' · ');
  }

  return <dialog ref={dialog} className="card agent-profile-dialog" aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="agent-profile-header"><h2 id={titleId}>Weiterverarbeiten</h2>
      <button className="icon" type="button" aria-label="Weiterverarbeiten schließen" onClick={onClose}><X size={19} /></button>
    </header>
    <div className="agent-profile-body">
      <form className="config-form" onSubmit={event => {
        event.preventDefault();
        try { onSave(createReworkDraft(selection, origin, results, configuration, topics)); }
        catch (error) { setError(error instanceof Error ? error.message : 'Der Entwurf konnte nicht angelegt werden.'); }
      }}>
        <div className="config-fields">
          <label>Zielagent<select required value={selection.targetId} onChange={event => set({
            targetId: event.target.value, contextKeys: [], assetKeys: [], sourceKeys: [],
          })}>
            <option value="">Aktiven Agenten auswählen</option>
            {targets.map(agent => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
          </select></label>
          {!targets.length && <p className="config-muted">Ein weiteres Agentenprofil muss in den Einstellungen aktiv sein.</p>}
          <label>Arbeitsauftrag<textarea rows={4} required placeholder="Was soll mit den Ergebnissen geschehen?" value={selection.assignment}
            onChange={event => set({ assignment: event.target.value })} /></label>
        </div>
        <fieldset className="config-stack agent-section-group">
          <legend>Arbeitsergebnisse · {selected.length} ausgewählt</legend>
          <label className="config-control">Ergebnisse durchsuchen<input value={query} onChange={event => setQuery(event.target.value)} /></label>
          <div className="config-fields config-checks rework-results">
            {filtered.map(result => {
              const key = resultKey(result.reference);
              return <CheckField key={key} label={`${result.title.trim() || 'Ohne Titel'} · ${artifactTypes[result.reference.typeId as keyof typeof artifactTypes] ?? result.reference.typeId}`}
                checked={selection.resultKeys.includes(key)} onChange={checked => set({ resultKeys: toggle(selection.resultKeys, key, checked) })} />;
            })}
            {!filtered.length && <p className="config-muted">Keine passenden Ergebnisse.</p>}
          </div>
        </fieldset>
        {target && selected.length > 0 && <fieldset className="config-stack agent-section-group">
          <legend>Kontext, Quellen und Assets übernehmen</legend>
          {selected.map(result => {
            const key = resultKey(result.reference);
            const context = contextLabel(result);
            const { assets, links } = permittedMaterials(result, target);
            return <fieldset className="config-fields config-checks" key={key}>
              <legend>{result.title.trim() || 'Ohne Titel'}</legend>
              {context && <CheckField label={`Kontext übernehmen: ${context}`}
                checked={selection.contextKeys.includes(key)} onChange={checked => set({ contextKeys: toggle(selection.contextKeys, key, checked) })} />}
              {assets.map(asset => {
                const key = materialKey(result.reference, asset.assetId);
                return <CheckField key={key} label={`Asset: ${asset.name}`} checked={selection.assetKeys.includes(key)}
                  onChange={checked => set({ assetKeys: toggle(selection.assetKeys, key, checked) })} />;
              })}
              {links.map(url => {
                const key = materialKey(result.reference, url);
                return <CheckField key={key} label={`Quelle: ${url}`} checked={selection.sourceKeys.includes(key)}
                  onChange={checked => set({ sourceKeys: toggle(selection.sourceKeys, key, checked) })} />;
              })}
              {!assets.length && !links.length && <p className="config-muted">Keine übernehmbaren Quellen oder Assets für diesen Zielagenten.</p>}
            </fieldset>;
          })}
        </fieldset>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="config-actions">
          <button type="submit" className="primary" disabled={!target || !selected.length || !selection.assignment.trim()}>Weiterverarbeitung vormerken</button>
          <button type="button" className="secondary" onClick={onClose}>Abbrechen</button>
        </div>
      </form>
    </div>
  </dialog>;
}
