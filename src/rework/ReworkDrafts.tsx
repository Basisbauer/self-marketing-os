import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { agentAreas, type Configuration } from '../config/model';
import { resultKey, type ReworkDraft, type ReworkResult } from './model';

interface Props {
  drafts: ReworkDraft[];
  configuration: Configuration;
  results: ReworkResult[];
  selectedId?: string;
  onClose: () => void;
}

export function ReworkDrafts({ drafts, configuration, results, selectedId, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const originals = new Map(results.map(result => [resultKey(result.reference), result]));
  useEffect(() => { dialog.current?.showModal(); }, []);

  return <dialog ref={dialog} className="card agent-profile-dialog" aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="agent-profile-header"><h2 id={titleId}>Weiterverarbeitungen</h2>
      <button className="icon" type="button" aria-label="Weiterverarbeitungen schließen" onClick={onClose}><X size={19} /></button>
    </header>
    <div className="agent-profile-body">
      {selectedId && <p className="notice config-status" role="status">Die Weiterverarbeitung wurde als Entwurf gespeichert.</p>}
      <div className="config-stack">{drafts.map(draft => {
        const target = configuration.agents.find(agent => agent.id === draft.targetAgentId);
        const origin = configuration.agents.find(agent => agent.id === draft.origin.agentId);
        return <details className="config-profile-history" key={draft.id} open={draft.id === selectedId || undefined}>
          <summary>{target?.name ?? 'Zielagent nicht mehr vorhanden'} · Entwurf · {new Date(draft.createdAt).toLocaleString('de-DE')}</summary>
          <p className="config-muted">Ausgangsbereich: {origin?.name ?? agentAreas[draft.origin.area]}</p>
          <p className="rework-assignment">{draft.assignment}</p>
          <ul className="config-list">{draft.inputResults.map(reference => <li key={resultKey(reference)}>
            {originals.get(resultKey(reference))?.title || 'Original nicht mehr verfügbar'}
          </li>)}</ul>
          <p className="config-muted">{draft.context.length} Kontextzuordnungen · {draft.sources.length} Quellen · {draft.assets.length} Assets</p>
          {!!draft.context.length && <ul className="config-list">{draft.context.map(({ result, selection }) => <li key={resultKey(result)}>
            <div><h3>{originals.get(resultKey(result))?.title || 'Original nicht mehr verfügbar'}</h3>
              <p>{[...selection.profiles.map(item => {
                const profile = configuration.profiles.find(profile => profile.id === item.profileId);
                return profile ? `${profile.name}${item.role === 'related' ? ' (Sachkontext)' : ''}` : 'Profil nicht mehr verfügbar';
              }), ...selection.topics, selection.channel, selection.contentFormat].filter(Boolean).join(' · ')}</p>
            </div>
          </li>)}</ul>}
          {!!draft.sources.length && <ul className="config-list" aria-label="Übernommene Quellen">{draft.sources.map(({ result, url }) =>
            <li key={JSON.stringify([resultKey(result), url])}>{url}</li>)}</ul>}
          {!!draft.assets.length && <ul className="config-list" aria-label="Übernommene Assets">{draft.assets.map(({ result, assetId }) =>
            <li key={JSON.stringify([resultKey(result), assetId])}>{originals.get(resultKey(result))?.assets.find(asset => asset.assetId === assetId)?.name ?? 'Asset-Referenz nicht mehr auflösbar'}</li>)}</ul>}
        </details>;
      })}</div>
      {!drafts.length && <p className="config-muted">Keine Weiterverarbeitungen vorgemerkt.</p>}
    </div>
  </dialog>;
}
