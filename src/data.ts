import type { IdeaContext } from './studio/model';
import type { BrandSelection } from './config/model';

export const defaultTopics = ['KI & Arbeitswelt', 'Personal Branding', 'Kommunikation', 'Führung & Kultur', 'Events & Trends'] as const;
export const statuses = ['Neu', 'In Bearbeitung', 'Übergeben'] as const;

export interface Idea {
  id: string;
  title: string;
  description: string;
  topic: string;
  status: typeof statuses[number];
  date: string;
  notes: string;
  links: string[];
  files: { name: string; id: string; type?: string }[];
  context?: IdeaContext;
  workshopSelection?: BrandSelection;
}

export function dateLabel(date: string) {
  return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: 'short' }).format(new Date(date));
}

const examples: [string, Idea['topic'], Idea['status'], string][] = [
  ['KI als Sparringspartner im Arbeitsalltag', 'KI & Arbeitswelt', 'In Bearbeitung', 'Wie verändert sich unsere Arbeit, wenn wir KI als Sparringspartner nutzen? Ein persönlicher Beitrag mit drei Situationen aus meinem Arbeitsalltag, in denen eine gute Rückfrage mehr gebracht hat als eine schnelle Antwort.'],
  ['Sichtbarkeit ohne Selbstdarstellung', 'Personal Branding', 'Neu', 'Eine LinkedIn-Serie darüber, wie man Fachwissen sichtbar macht, ohne sich dabei zu verstellen.'],
  ['Was gute Fragen in Meetings verändern', 'Kommunikation', 'Neu', 'Drei Fragen sammeln, die ein festgefahrenes Meeting wieder voranbringen können.'],
  ['Vertrauen in hybriden Teams', 'Führung & Kultur', 'In Bearbeitung', 'Beispiele für kleine Rituale, die Zusammenarbeit über Standorte hinweg erleichtern.'],
  ['Learnings vom Zukunft Personal Summit', 'Events & Trends', 'Übergeben', 'Die interessantesten Beobachtungen aus den Gesprächen vor Ort als Rückblick zusammenfassen.'],
  ['Meine persönliche KI-Toolbox', 'KI & Arbeitswelt', 'Neu', 'Eine kompakte Übersicht der Werkzeuge, die ich wöchentlich verwende, mit je einem konkreten Anwendungsfall.'],
  ['Feedback, das wirklich weiterhilft', 'Kommunikation', 'Neu', 'Ein Gesprächsleitfaden für Rückmeldungen, die mit einer konkreten Beobachtung beginnen.'],
  ['Vom Projekterfolg zur guten Geschichte', 'Personal Branding', 'In Bearbeitung', 'Ein Beitragsformat ausprobieren, das ein Projekt anhand einer schwierigen Entscheidung erzählt.'],
];

export const seed: Idea[] = examples.map(([title, topic, status, description], index) => ({
  id: String(index + 1), title, description, topic, status,
  date: new Date(2026, 11, 11 - index, 12).toISOString(),
  notes: index === 0 ? 'Mit einer konkreten Situation einsteigen. Mögliche Formate: LinkedIn-Post oder kurzer Erfahrungsbericht.' : '',
  links: [], files: [],
}));
