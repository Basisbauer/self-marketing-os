# Zielarchitektur

**Stand:** 11. Dezember 2026  
**Status:** Architekturvorschlag für gemeinsame Prüfung.

## Architekturprinzipien

1. Das Repository und seine fachlichen Objekte sind die maßgebliche Datenbasis.
2. Prozessstufen sind Ansichten und Arbeitsbereiche auf verknüpften Objekten, keine isolierten Agenten-Postfächer.
3. Agenten stellen Verhalten und Unterstützung bereit; sie definieren weder Objektmodell noch Workflow-Übergänge.
4. Chatnachrichten, strukturierte Arbeitsergebnisse und Versionen sind getrennte, referenzierte Daten.
5. Brand Profiles, Themenfelder und Assets werden zentral verwaltet.
6. Übergänge und Übernahmen bleiben nutzergesteuert. KI-Vorschläge dürfen keine Freigabe oder Veröffentlichung auslösen.
7. Bestehende, geeignete UI- und Konfigurationsbausteine werden weiterverwendet; Migrationen müssen vorhandene lokale Daten erhalten.

## Zielkomponenten

| Komponente | Verantwortung |
|---|---|
| Repository | Fachliche Records, Beziehungen, Suche/Filter und Lifecycle-Zugriff |
| Workflow-Ansichten | Ideenbank, Themenwerkstatt, Content Studio und Publikation; jeweils gefilterte Sicht auf dieselben Records |
| Workspace | Stufenspezifischer Chat, rechts persistentes strukturiertes Ergebnis, Navigation und Kontext |
| Agent Runtime (spätere Phase) | Assistierte Dialoge und überprüfbare automatische Vorschläge; noch nicht anzubinden |
| Brand Profile Service | Profile, Point of View, redaktionelle Leitlinien, Referenzen und Versionen |
| Topic Service | Globale Themenfelder und Zuordnungen |
| Asset Library | Zentrale Metadaten und Asset-Referenzen; Binärspeicherung gesondert abstrahieren |
| Publication Planner | Geplante und tatsächliche Publikationsdatensätze; externe Veröffentlichung bleibt außerhalb des aktuellen Umfangs |
| Local Persistence Adapter | Bestehende Browser-Speicherung hinter einer austauschbaren Schnittstelle; spätere Datenbankwahl offen |

## Ist-Architektur (beobachtet)

Die aktuelle Anwendung ist ein React 19/TypeScript/Vite-Frontend ohne Backend-Abhängigkeit. `src/main.tsx` hält globale UI-Navigation und Workspace-Zustand zusammen. Die Hauptnavigation ist derzeit indexbasiert. Die Persistenz ist browserlokal:

- `localStorage`: Workspace-Ideen und Themen in `self-marketing-workspace-v2`, Darstellung in `self-marketing-dark`, Content-Artefakte in `self-marketing-artifacts-v1`, Event-Kontext und Weiterverarbeitungsentwürfe.
- IndexedDB: Binärdateien unter `self-marketing-files`; Agent-/Brand-Konfiguration in `self-marketing-configuration`.
- Konfiguration nutzt Schema-Versionen und Validierung/Migration in `src/config/validation.ts` und `src/config/repository.ts`.

Fachlich existieren `Idea` und `ContentArtifact`. Der Themenwerkstatt-Status wird gegenwärtig durch den Ideenstatus `Übergeben` dargestellt; es gibt noch keinen eigenständigen Master-Content-Datensatz. Content-Artefakte referenzieren eine Idee oder ein manuelles Ausgangsthema und speichern Snapshots ausgewählter Brand-Profile-Versionen. Weiterverarbeitungen sind lokale Entwürfe mit Referenzen, Kontext, freigegebenen Assets/Quellen und Zielagent, aber ohne Ausführung.

`src/config/model.ts` enthält bereits globale Brand Profiles, Points of View, Formate, Referenzbeispiele, Kanäle, Themen-/Asset-Referenzen und Versionen. `src/config/agentModel.ts` enthält ein umfangreiches Agentenschema einschließlich I/O-, Handover-, Tool- und Kontextfeldern. Diese Agentenfelder spiegeln teilweise ältere Workflow-Verantwortung wider und sollten erst nach Inventar und Migrationsdesign vereinfacht werden.

Die Navigation zeigt zusätzlich Redaktionsplanung, Publishing und Knowledge Base, die in `src/main.tsx` derzeit Platzhalter sind. Die vorhandene Dokumentation `docs/agent-configuration.md` beschreibt den bestehenden Konfigurationsstand und soll als Ist-/Migrationsreferenz erhalten bleiben.

## Zielzuständigkeiten und Grenzen

- **Datenmodell:** fachliche Beziehungen, nicht UI-Position oder Agentenkonfiguration, bestimmen, wo ein Record erscheint.
- **Stage Workspace:** liest und schreibt strukturierte, versionierbare Stufenergebnisse neben separaten Chatdialogen.
- **Agent Profile:** Name, Beschreibung, Icon, Status, Instructions und Kontextzugriff; keine doppelte Ablage von Profilwissen und keine Workflow-Orchestrierung per Agenten-zu-Agenten-Konfiguration.
- **Persistenz:** zunächst lokale Implementierung weiterverwenden, aber Zugriff hinter Repository-Schnittstellen bündeln. Eine externe Datenbank wird nicht vorausgesetzt.
- **Publishing:** nur interne Planungsrecords. Keine API-Aufrufe oder externe Veröffentlichung im aktuellen Umfang.

## Vorgeschlagene Repository-Schnittstellen

Als Ziel der späteren Refaktorierung, nicht als bereits vorhandene APIs:

- `IdeaRepository`: erstellen, lesen, aktualisieren, archivieren, suchen.
- `MasterContentRepository`: Ausarbeitungen und Revisionen verwalten.
- `ArtifactRepository`: Content-Artefakte und Varianten verwalten.
- `PublicationRepository`: Publikationsvorgänge verwalten.
- `ConversationRepository`: Dialoge nach Record und Stufe speichern.
- `AssetRepository`, `TopicRepository`, `BrandProfileRepository`: globale Ressourcen mit stabilen IDs.

## Vorgeschlagener Oberflächenrahmen

Hauptnavigation: Dashboard, Repository; Workflow: Ideenbank, Themenwerkstatt, Content Studio, Publikation; Ressourcen: Event Sammler, Asset Library; Einstellungen: Brand Profiles, Themenfelder, Agenten, globale technische Einstellungen. Bestehende Brand-Profile- und Themenverwaltung wird nach Möglichkeit integriert statt dupliziert.

Listen öffnen gefilterte Repository-Sichten. Ein Workspace zeigt den passenden Dialog und das strukturierte Arbeitsergebnis nebeneinander; auf schmalen Displays sind die Bereiche umschaltbar. Details stehen in [UX_SPEC.md](UX_SPEC.md).
