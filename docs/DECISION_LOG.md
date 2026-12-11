# Entscheidungsprotokoll

**Stand:** 11. Dezember 2026

## Bestätigte Produktentscheidungen

| ID | Entscheidung | Konsequenz |
|---|---|---|
| D-001 | Produktzentrum sind Ideen und verknüpfte Ergebnisse. | Repository und Lifecycle prägen Navigation und Datenmodell. |
| D-002 | Stufen: Ideenbank → Themenwerkstatt → Content Studio → Publikation. | Ein Idea Workspace bietet direkten Zugang zu allen Stufen und verknüpften Arbeiten. |
| D-003 | Ideen bleiben unabhängig vom Entwicklungsstand sichtbar. | Filter bieten insbesondere Ideen ohne Master Content. |
| D-004 | Eine Idee kann mehrere Master Contents haben. | Unterschiedliche persönliche/unternehmerische Perspektiven werden getrennt entwickelt. |
| D-005 | Ein Master Content hat ein primäres Brand Profile; Kernfelder sind Titel, Profil und zentrale Aussage. | Zusätzliche Inhaltsabschnitte bleiben optional und flexibel; Entwürfe dürfen unvollständig sein. |
| D-006 | Content Studio übernimmt das Master-Content-Profil. | Profilwechsel verlangt eine inhaltliche Prüfung in der Themenwerkstatt. |
| D-007 | Freigaben/Übergänge sind einfache Nutzerentscheidungen. | Keine komplexen Workflow- oder Approval-Systeme. |
| D-008 | Publication-Metadaten bleiben schlank. | Brand Profile, Kanal, Konto, Datum, Status und URL. |
| D-009 | Quellen sind eigenständige globale Records; Assets ebenfalls global. | Vorhandene lokale Binärspeicherung kann zunächst bleiben. |
| D-010 | Persistenz ist austauschbar. | Lokaler Adapter zuerst, spätere Datenbank und geräteübergreifende Nutzung möglich. |
| D-011 | Agentenprofile bleiben klein. | Name, Beschreibung, Icon, Status, Instructions und Ressourcenzugriff; Technik möglichst zentral. |
| D-012 | Bestehende Nutzerdaten werden vollständig bewahrt. | Kein automatisches Umdeuten unfertiger Ideen/Artefakte als fertige Master Contents. |
| D-013 | Früher vertikaler Prototyp mit erster echter KI in Phase 4. | Ideenbank-Dialog und strukturierte Aktualisierung sind die erste KI-Strecke. |
| D-014 | Provider, Modell und technische KI-Architektur folgen in eigenem Auftrag. | Keine Auswahl oder Bindung in den Phasen 0 bis 3. |
| D-015 | Phase 0 erhält eine dauerhafte anwendungsinterne Backup- und Restore-Funktion. | Portable Datei umfasst App-localStorage und App-IndexedDB samt Binärdaten; Restore validiert vorab, verlangt Bestätigung und sichert den vorherigen Stand. |
| D-016 | Der Nutzer bestätigt das persönliche Backup außerhalb des Repositorys und akzeptiert den Verzicht auf den separaten Safari-Profil-Restore-Test. | Phase 0 ist zur Fortsetzung freigegeben. Die nicht praktisch geprüfte Wiederherstellung im Safari-Profil bleibt eine dokumentierte, bewusst akzeptierte Einschränkung. |

## Entwicklungsreihenfolge

0. Versionsverwaltung, Datensicherung, Migrationsvorbereitung.
1. Zentrales Domänenmodell und Persistenzadapter.
2. Repository, Lifecycle-Navigation und gemeinsamer Workspace.
3. Vollständig funktionsfähige Ideenbank.
4. Erste echte KI-Anbindung für die Ideenbank.
5. Themenwerkstatt mit Profilabgleich und Recherche.
6. Content Studio.
7. Publikationsverwaltung.
8. Weitergehende Automatisierung und externe Integrationen.

## Phase 0 – Status und Risikoakzeptanz

- Die Backup-Implementierung wurde laut Nutzer auf GitHub gesichert; aktiver Branch ist `feature/repository-architecture`. Codex kann `.git` nicht beschreiben; der Nutzer übernimmt Commits und Pushes manuell.
- Datenmodelle, aktuelle Browser-Schlüssel und Migrationsrisiken sind dokumentiert.
- Backup/Restore ist unter Einstellungen implementiert und mit isolierten Daten auf localStorage, mehreren IndexedDB-Datenbanken, Binärdateien, IDs/Beziehungen, Prüfsummenfehlern und Rollback geprüft.
- Der Nutzer bestätigt Export und geschützte Ablage der tatsächlichen Daten außerhalb von Git. Die separate Safari-Profil-Restore-Probe wird bewusst ausgelassen; der Nutzer akzeptiert dieses Restrisiko.
- Phase 1 ist abgeschlossen; Ergebnis und Kriterienprüfung stehen in `docs/DEVELOPMENT_PLAN.md`.

## Phase 1 – Abschluss

- Versioniertes Domänenmodell, asynchrone Repository-Verträge, lokaler Persistenzadapter und nicht-destruktive Migration sind implementiert.
- Der Nutzer meldet den erfolgreichen Produktionsbuild mit Node.js 26.15.0, npm 11.21.3 und Vite 6.4.6; TypeScript-Prüfung erfolgreich, 1.619 Module in 798 ms, keine Fehler.
- Die Akzeptanzkriterien sind einzeln in `docs/DEVELOPMENT_PLAN.md` geprüft und als erfüllt dokumentiert. Die Migration wurde nicht auf persönlichen Safari-Daten ausgeführt.
- Der Nutzer hat Commit `fada9d1` erstellt und auf den Entwicklungsbranch gepusht.

## Phase 2 – Abschluss

- Repository-Navigation mit Suche/Statusfilter sowie gemeinsamer Idea Workspace mit dauerhaft sichtbarer Lifecycle-Navigation implementiert.
- Dialog und direkt editierbares Ergebnis werden parallel gezeigt. Conversation/Message-Daten laufen über die Phase-1-Repository-Schnittstellen; bestehende Profile werden aus der Brand Foundation bezogen.
- Mehrere Master Contents, Content Artifacts und Publications je Idee werden als getrennte Lifecycle-Einträge dargestellt. Legacy-Artefakte behalten ihren ursprünglichen direkten Ideenbezug.
- Migration bleibt explizit und nicht-destruktiv. Persönliche Browserdaten wurden nicht gelesen oder verändert.
- `npm run build` in dieser Ausführung erfolgreich: TypeScript ohne Fehler, Vite 6.4.6, 1.625 Module, 834 ms.
- Interaktiver Browser-Smoke-Test war wegen `listen EPERM` beim Starten des lokalen Dev-Servers nicht möglich; die Einschränkung ist im Entwicklungsplan dokumentiert.
- Phase 3 wurde nicht begonnen.

## Noch offene technische Entscheidungen

- KI-Provider, Modell und technische KI-Architektur (separater Auftrag vor Phase 4).
- Vollständige Ideenbank und Nutzungssichten/Filter nach verbundenen Lifecycle-Records (Phase 3).
- Ziel-Datenbank für eine spätere zentrale und geräteübergreifende Nutzung; nicht Teil von Phase 1.
- Externe Publishing- und Automationsintegrationen (Phase 8, gesonderte Auswahl).

Die Produktfragen aus der ersten Spezifikation sind durch die hier bestätigten Entscheidungen geschlossen. Technische Details werden im jeweiligen Phasenplan konkretisiert und nicht vorzeitig als Produktentscheidung festgeschrieben.
