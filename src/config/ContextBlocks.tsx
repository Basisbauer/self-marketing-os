import type { ContextBlock } from './context';

export function ContextBlocks({ blocks }: { blocks: ContextBlock[] }) {
  return <ol className="config-context">
    {blocks.map((block, index) => <li key={block.title}>
      <details>
        <summary><span>{index + 1}. {block.title}</span><span>{block.entries.length}</span></summary>
        <p className="config-muted">{block.source}</p>
        {block.entries.length ? <dl>{block.entries.map((entry, index) => <div key={index}><dt>{entry.label}</dt><dd>{entry.value}</dd></div>)}</dl> : <p className="config-muted">Kein Inhalt im Kontext.</p>}
      </details>
    </li>)}
  </ol>;
}
