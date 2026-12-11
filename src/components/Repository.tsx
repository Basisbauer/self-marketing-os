import { useMemo, useState } from 'react';
import { ArrowRight, Database, Search } from 'lucide-react';
import type { Idea } from '../data';
import type { DomainManifest } from '../domain/model';

interface Props {
  ideas: Idea[];
  manifest?: DomainManifest;
  migrating: boolean;
  onMigrate: () => void;
  onOpen: (ideaId: string) => void;
}

export function Repository({ ideas, manifest, migrating, onMigrate, onOpen }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Alle');
  const visible = useMemo(() => ideas.filter(idea => {
    const text = `${idea.title} ${idea.description} ${idea.topic}`.toLocaleLowerCase('de');
    return (!query || text.includes(query.toLocaleLowerCase('de'))) && (filter === 'Alle' || idea.status === filter);
  }), [ideas, query, filter]);

  return <section className="repository-view">
    {!manifest && <div className="card repository-migration">
      <Database size={20} /><div className="grow"><strong>Repository vorbereiten</strong>
        <p>Die vorhandenen Ideen, Profile, Einstellungen und Dateiverweise werden in die neue lokale Domänenstruktur übernommen. Originalspeicher bleiben erhalten. Es wird nichts automatisch übertragen.</p>
      </div><button className="primary" disabled={migrating} onClick={onMigrate}>{migrating ? 'Wird vorbereitet …' : 'Bestehende Daten übernehmen'}</button>
    </div>}
    {manifest && <p className="repository-count" role="status">Repository aktiv · {manifest.recordCounts.idea ?? ideas.length} Ideen · Datenübernahme {new Date(manifest.migratedAt).toLocaleDateString('de-DE')}</p>}
    <div className="repository-toolbar">
      <label className="repository-search"><Search size={17} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Ideen und Arbeitsergebnisse durchsuchen" aria-label="Repository durchsuchen" /></label>
      <select aria-label="Ideenstatus filtern" value={filter} onChange={event => setFilter(event.target.value)}>
        {['Alle', 'Neu', 'In Bearbeitung', 'Übergeben'].map(status => <option key={status}>{status}</option>)}
      </select>
    </div>
    <div className="repository-list">
      {visible.map(idea => <article className="card repository-row" key={idea.id}>
        <div className="grow"><span className="repository-meta">{idea.topic || 'Ohne Themenfeld'} · {idea.status}</span><h2>{idea.title || 'Idee ohne Titel'}</h2><p>{idea.description || 'Noch keine Beschreibung.'}</p>
          <div className="repository-lifecycle"><span className="active">Idee</span><i /> Master Content <i /> Content Artefakt <i /> Publikation</div>
        </div><button className="secondary" onClick={() => onOpen(idea.id)}>Workspace öffnen <ArrowRight size={15} /></button>
      </article>)}
      {!visible.length && <div className="card empty">Keine passenden Ideen gefunden.</div>}
    </div>
  </section>;
}
