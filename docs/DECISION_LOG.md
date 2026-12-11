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

## Phase 0 – Status

- GitHub hat den Quellcode im initialen Commit `82162fb`; aktiver Branch ist `feature/repository-architecture`. Codex kann `.git` nicht beschreiben; der Nutzer übernimmt Commit und Push manuell.
- Datenmodelle, aktuelle Browser-Schlüssel und Migrationsrisiken sind dokumentiert.
- Backup/Restore ist unter Einstellungen implementiert und mit isolierten Daten auf localStorage, mehreren IndexedDB-Datenbanken, Binärdateien, IDs/Beziehungen, Prüfsummenfehlern und Rollback geprüft.
- Der erste persönliche Export im bisherigen Safari-Profil sowie die Wiederherstellungsprüfung in einem getrennten Safari-Testprofil stehen noch aus. Es werden keine Cookies/Anmeldedaten anderer Websites kopiert.
- Phase-1-Akzeptanzkriterien sind in `docs/DEVELOPMENT_PLAN.md` definiert.
- Das Phase-1-Refactoring wurde nicht begonnen; die einzige Codeänderung in Phase 0 ist die isolierte Sicherungsfunktion samt UI.

## Noch offene technische Entscheidungen

- KI-Provider, Modell und technische KI-Architektur (separater Auftrag vor Phase 4).
- Konkrete lokale Adapterschnittstelle und Migrationsimplementation, die im Phase-1-Plan gegen die tatsächlichen Quelldaten geprüft wird.
- Ziel-Datenbank für eine spätere zentrale und geräteübergreifende Nutzung; nicht Teil von Phase 1.
- Externe Publishing- und Automationsintegrationen (Phase 8, gesonderte Auswahl).

Die Produktfragen aus der ersten Spezifikation sind durch die hier bestätigten Entscheidungen geschlossen. Technische Details werden im jeweiligen Phasenplan konkretisiert und nicht vorzeitig als Produktentscheidung festgeschrieben.
