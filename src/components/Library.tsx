import { ArrowDownUp, ChevronDown, ChevronRight, Lightbulb, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { dateLabel, statuses, type Idea } from '../data';

export function Status({ status }: { status: Idea['status'] }) {
  return <span className={`status status-${statuses.indexOf(status)}`}><i />{status}</span>;
}

export function Library({ ideas, topics, selected, onSelect, workshop = false }: { ideas: Idea[]; topics: string[]; selected?: string; onSelect: (id: string) => void; workshop?: boolean }) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState('');
  const [descending, setDescending] = useState(true);
  const filtered = useMemo(() => ideas.filter(idea =>
    (!topic || topic === idea.topic) && (!status || status === idea.status) &&
    [idea.title, idea.description, idea.topic, idea.notes, ...idea.links, ...idea.files.map(file => file.name)].join(' ').toLocaleLowerCase('de').includes(query.trim().toLocaleLowerCase('de'))
  ).sort((a, b) => descending ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)), [ideas, query, topic, status, descending]);

  return <section className="library" aria-labelledby="library-title">
    <div className="library-heading flex items-center gap-2"><h2 id="library-title">{workshop ? 'Übergebene Ideen' : 'Ideenbibliothek'}</h2><span className="count">{filtered.length}</span></div>
    <div className="filters">
      <label className="search"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Ideen durchsuchen …" aria-label="Ideen durchsuchen" /></label>
      <label className="select-filter"><SlidersHorizontal size={15} /><select aria-label="Themenfeld filtern" value={topic} onChange={event => setTopic(event.target.value)}><option value="">Alle Themenfelder</option>{topics.map(item => <option key={item}>{item}</option>)}</select><ChevronDown size={13} /></label>
      {!workshop && <label className="select-filter"><select aria-label="Status filtern" value={status} onChange={event => setStatus(event.target.value)}><option value="">Alle Status</option>{statuses.map(item => <option key={item}>{item}</option>)}</select><ChevronDown size={13} /></label>}
    </div>
    <div className="idea-table card">
      <div className="table-header idea-grid"><span>Idee</span><span className="table-topic">Themenfeld</span><span className="table-status">Status</span><button className="date-sort" onClick={() => setDescending(!descending)} aria-label={descending ? 'Älteste Ideen zuerst' : 'Neueste Ideen zuerst'}>Erstellt <ArrowDownUp size={12} /></button><span /></div>
      {filtered.map(idea => <button key={idea.id} className={`idea-row idea-grid ${selected === idea.id ? 'selected' : ''}`} aria-pressed={selected === idea.id} onClick={() => onSelect(idea.id)}>
        <span className="row-title"><span className="row-icon"><Lightbulb size={15} /></span><span>{idea.title.trim() || 'Ohne Titel'}</span></span>
        <span className="table-topic row-topic">{idea.topic && <i className={`topic-dot topic-${topics.indexOf(idea.topic) % 5}`} />}{idea.topic || 'Ohne Themenfeld'}</span>
        <span className="table-status"><Status status={idea.status} /></span><time dateTime={idea.date}>{dateLabel(idea.date)}</time><ChevronRight className="row-arrow" size={15} />
      </button>)}
      {!filtered.length && <div className="empty">{ideas.length ? 'Keine Ideen für diese Auswahl.' : 'Hier sind noch keine Ideen.'}</div>}
    </div>
  </section>;
}
