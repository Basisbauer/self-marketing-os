# Zielarchitektur

**Stand:** 11. Dezember 2026  
**Status:** Architekturentscheidungen bestätigt. Phase 1 implementiert additive Domain Types, Repository-Verträge, einen lokalen Adapter und eine nicht-destruktive Migration. Abnahme wartet auf erfolgreichen vollständigen Produktionsbuild. Phase 2 hat nicht begonnen.

## Prinzipien

1. Das zentrale Repository verwaltet Ideen und alle verknüpften Arbeitsergebnisse.
2. Prozessstufen sind Sichten und Arbeitsbereiche auf denselben Records, keine isolierten Agenten-Postfächer.
3. Der Nutzer steuert einfache Übergänge und Profilentscheidungen.
4. Chat, strukturierte Ergebnisse und Versionen sind getrennt gespeichert und direkt verknüpft.
5. Nutzerdaten werden vollständig bewahrt; Legacy-Daten werden nicht durch Vermutungen in neue fertige Objekte umgewandelt.
6. Persistenz ist über Adapter austauschbar. Lokale Ablage ist der erste Adapter; spätere zentrale Datenbank und geräteübergreifende Nutzung bleiben möglich.
7. Agentenverhalten liegt im Agentenprofil, globale Ressourcen und technische Standards werden zentral verwaltet.

## Bestand

Die Anwendung ist ein React 19/TypeScript/Vite-Frontend ohne Backend. `src/main.tsx` bündelt Navigation und Workspace-Zustand. Idee und Content Artifact existieren; Master Content und Publication sind nicht eigenständige Entitäten. Die Themenwerkstatt wird derzeit im Wesentlichen über den Ideenstatus `Übergeben` abgebildet. Content-Artefakte können direkt aus einer Idee oder einem freien Thema entstehen.

Persistenz:

- `localStorage`: `self-marketing-workspace-v2` (Ideen und Themen), `self-marketing-dark`, `self-marketing-artifacts-v1`, `self-marketing-event-context-v1`, `self-marketing-rework-drafts-v1`.
- IndexedDB `self-marketing-configuration`, Store `configuration`, Key `workspace`: Brand Profiles, Agenten, Referenzen, Einstellungen und Versionen.
- IndexedDB `self-marketing-files`, Store `files`: angehängte Binärdateien, indiziert über IDs, auf die Ideen verweisen.

Die Konfiguration besitzt bereits Schema-Validierung und Migration in `src/config/validation.ts` und `src/config/repository.ts`. Brand Profile, globale Themen-/Asset-Referenzen und Konfigurationsversionen sind teilweise vorhanden. Agentenmodelle enthalten ältere Input-/Output-, Handover- und Tool-Felder. Event Sammler ist ein eigener, ergänzender Bereich. Publishing, Redaktionsplanung und Knowledge Base sind derzeit Platzhalter.

Die Sicherung unter Einstellungen verwendet einen eigenständigen Browser-Speicherdienst (`src/backup.ts`). Er arbeitet direkt mit den vorhandenen Browser-APIs und App-Namensräumen, ohne die fachlichen Modelle oder Speicherpfade zu verändern. Dadurch bleibt die Wiederherstellung vor und unabhängig von Phase 1 nutzbar.

## Zielkomponenten

| Komponente | Zuständigkeit |
|---|---|
| Domain Model | Idea, Master Content, Content Artifact, Publication, Source, Asset, Conversation und Versionen mit stabilen IDs und Beziehungen |
| Repository Layer | Suche, Filter, Abfragen und Änderungen an fachlichen Records |
| Persistence Adapters | Speichern/Laden ohne UI-Abhängigkeit von `localStorage` oder IndexedDB; zunächst lokaler Adapter, später austauschbar |
| Idea Workspace | Lifecycle-Navigation für alle verknüpften Ergebnisse; links Prozess-/Ergebnisbaum, Chat und Ergebnis direkt verbunden |
| Resource Services | Globale Brand Profiles, Themen, Quellen und Asset-Metadaten |
| Agent Configuration | Kleine Funktionsprofile und Ressourcenzugriff; globale technische Einstellungen |
| AI Adapter (ab Phase 4) | Providerneutrale Grenze für Ideenbank-Dialog und strukturierte Aktualisierung; genaue Technologie separat zu entscheiden |

## Datenfluss und Änderungsgrenzen

- Eine Idee bleibt Ursprungsobjekt und in der Ideenbank sichtbar. Filter können Ideen ohne Master Content anzeigen.
- Von einer Idee können mehrere Master Contents mit jeweils genau einem primären Brand Profile entstehen.
- Content Artifacts entstehen aus einem Master Content und übernehmen dessen Brand Profile. Ein Profilwechsel verlangt eine inhaltliche Prüfung in der Themenwerkstatt.
- Ein Artifact kann mehrere Publikationsdatensätze besitzen.
- Quellen und Assets sind global referenzierbare Objekte. Binärdaten können vorerst in der bestehenden IndexedDB verbleiben.
- Bearbeitung eines strukturierten Ergebnisses durch Nutzer oder Agent aktualisiert dasselbe Ergebnisobjekt und dessen Historie; Chat ist nicht der Speicher des Ergebnisses.

## Phase-1-Adapter

Die Phase-1-Verträge liegen in `src/domain/repositories.ts`; `LocalPersistenceAdapter` in `src/domain/localAdapter.ts` stellt die asynchronen Repository-Schnittstellen bereit. Er liest den bisherigen Browserbestand für eine explizite Migration und schreibt eine versionierte Projektion in `self-marketing-domain`. Die bestehenden App-Speicherpfade bleiben in dieser Phase für den laufenden Betrieb bestehen und werden nicht automatisch umgeschaltet.

Der Adaptervertrag führt stabile IDs, Schema-Versionen und atomare Schreibvorgänge. Die Migrationsprojektion bewahrt zusätzlich gelesene Roh-Payloads. Datei-Binärdaten bleiben in der vorhandenen IDB und werden über stabile Blob-Referenzen verknüpft. Es wird kein konkretes späteres Datenbankprodukt vorweggenommen.

## Agenten- und KI-Grenze

Agentenprofile enthalten Name, Beschreibung, Icon, Status, Instructions und Ressourcenzugriff. Provider-/Modellstandards und technische Tool-Einstellungen werden zentral konfiguriert. Legacy-Felder bleiben während der Migration lesbar/exportierbar, bis ihre Inhalte sicher überführt sind. Erste echte KI-Ausführung beginnt erst in Phase 4; Provider, Modell und konkrete Architektur sind außerhalb dieses Auftrags.

## Sicherheits- und Datenintegrität

Profilzugriffe werden zentral geprüft und Inhalte unterschiedlicher Profile nicht vermischt. Vor einer Migration ist das Phase-0-Backup erforderlich. Die aktuelle Projektion ist wiederholbar bzw. atomar und löscht oder verändert keine Quelldaten. Der vollständige lokale Export erhält App-IDs, Beziehungen, IndexedDB-Schemata und Binärdaten. Er ist unabhängig vom geplanten Persistenzadapter.
