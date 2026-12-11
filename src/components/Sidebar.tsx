import { CalendarDays, ChevronDown, CircleHelp, PanelsTopLeft, Lightbulb, Layers3, PenLine, CalendarSearch, Send, BookOpen, Settings, Moon, Sun, X, Sparkles, LibraryBig } from 'lucide-react';
import { agentIconComponents } from '../config/agentIcons';
import { workspaceAgentAreas, type AgentConfiguration } from '../config/model';

export const navigation = [
  ['Dashboard', PanelsTopLeft], ['Repository', LibraryBig], ['01 – Ideenbank', Lightbulb], ['02 – Themenwerkstatt', Layers3],
  ['03 – Content Studio', PenLine], ['04 – Event Sammler', CalendarSearch],
  ['Redaktionsplanung', CalendarDays], ['Publishing', Send], ['Knowledge Base', BookOpen], ['Einstellungen', Settings],
] as const;

export function workspaceName(page: number, agents: AgentConfiguration[] = []) {
  const area = workspaceAgentAreas[page - 2];
  return agents.find(agent => agent.area === area)?.name.trim() || navigation[page][0].replace(/^\d+ – /, '');
}

interface Props {
  page: number; onNavigate: (page: number) => void; dark: boolean; toggleTheme: () => void;
  open: boolean; onClose: () => void; onHelp: () => void;
  agents?: AgentConfiguration[];
}

export function Sidebar({ page, onNavigate, dark, toggleTheme, open, onClose, onHelp, agents }: Props) {
  return <>
    {open && <button className="mobile-backdrop" aria-label="Menü schließen" onClick={onClose} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <span className="brand-icon"><Sparkles size={20} /></span>
        <span>Self-Marketing<small>Persönlicher Workspace</small></span>
        <button className="icon mobile-close" onClick={onClose} aria-label="Menü schließen"><X size={19} /></button>
      </div>
      <nav aria-label="Hauptnavigation">
        <div className="nav-label">WORKSPACE</div>
        {navigation.map(([label, DefaultIcon], index) => {
          const agent = agents?.find(item => item.area === workspaceAgentAreas[index - 2]);
          const Icon = agent ? agentIconComponents[agent.icon] : DefaultIcon;
          return <div key={label}>
          {index === 6 && <div className="nav-label nav-section">ORGANISATION</div>}
          <button className={page === index ? 'nav-item active' : 'nav-item'} aria-current={page === index ? 'page' : undefined} onClick={() => onNavigate(index)}>
            <Icon size={17} /> <span>{label.match(/^\d+ – /)?.[0]}{workspaceName(index, agents)}</span>
          </button>
        </div>; })}
      </nav>
      <div className="sidebar-bottom">
        <button className="nav-item" onClick={toggleTheme}>{dark ? <Sun size={17} /> : <Moon size={17} />}{dark ? 'Heller Modus' : 'Dunkler Modus'}</button>
        <button className="nav-item" onClick={onHelp}><CircleHelp size={17} /> Hilfe zum Prototyp</button>
        <button className="profile" onClick={() => onNavigate(9)}>
          <span className="avatar">P</span><span className="grow">Profil<small>Persönliches Profil</small></span><ChevronDown size={15} />
        </button>
      </div>
    </aside>
  </>;
}
