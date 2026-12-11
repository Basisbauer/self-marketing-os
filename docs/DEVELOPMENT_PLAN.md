# Entwicklungsplan und Phasenstatus

**Stand:** 11. Dezember 2026  
**Status:** Phase 0, Phase 1 und Phase 2 sind abgeschlossen. Der Phase-2-Produktionsbuild wurde in dieser Umgebung erfolgreich ausgeführt. Phase 3 hat noch nicht begonnen.

## Verbindliche Reihenfolge

| Phase | Ergebnis |
|---|---|
| 0 – Versionsverwaltung, Datensicherung, Migrationsvorbereitung | Verlässlicher Quellcode-Stand, separates vollständiges Browserdaten-Backup, Wiederherstellung und Migrationsinventar |
| 1 – Zentrales Domänenmodell und Persistenzadapter | Fachliche Records und lokale austauschbare Adapter mit verlustfreier Migration |
| 2 – Repository, Lifecycle-Navigation und gemeinsamer Workspace | Repository-Ansichten und Idea Workspace mit dauerhaft sichtbarem Lifecycle, Chat und Ergebnis — **abgeschlossen** |
| 3 – Vollständig funktionsfähige Ideenbank | Erfassen, bearbeiten, suchen, filtern, verknüpfen, wieder öffnen und lokal speichern ohne KI |
| 4 – Erste echte KI-Anbindung für die Ideenbank | Vollständiger Dialog von Interpretation bis dauerhaftem Wiederöffnen |
| 5 – Themenwerkstatt mit Profilabgleich und Recherche | Master Contents entwickeln, Quellen verbinden und Brand Profile prüfen |
| 6 – Content Studio | Master Contents in mehrere Artefakte übersetzen, Profil erben, Varianten bearbeiten |
| 7 – Publikationsverwaltung | Schlanke Publishing-Metadaten und mehrere Veröffentlichungen pro Artefakt verwalten |
| 8 – Weitergehende Automatisierung und externe Integrationen | Nur nach gesonderter Produkt- und Sicherheitsentscheidung |

Die Auswahl von KI-Provider, Modell und technischer KI-Architektur erfolgt in einem separaten Auftrag. Phase 1 bis 3 enthalten keine echte KI-Anbindung.

## Phase 0 – Abschluss

### Bereits erledigt

- GitHub-Repository und Entwicklungsbranch `feature/repository-architecture` sind eingerichtet. Die Backup-Implementierung wurde laut Nutzer erfolgreich auf GitHub gesichert.
- `.gitignore` schließt Build-Artefakte, Abhängigkeiten, Credentials, Environment-Dateien, lokale Datenbanken, Browserdaten, Backups, Exporte und persönliche/vertrauliche Arbeitsordner aus.
- Bestehendes Datenmodell und Speicherorte wurden inventarisiert und in [DATA_MODEL.md](DATA_MODEL.md) dokumentiert.
- Projektvorgaben, Produktentscheidungen und neuer Entwicklungsplan sind aktualisiert. Git-Änderungen werden gemäß Nutzeranweisung manuell gesichert.
- **Einstellungen → Datensicherung** erstellt eine portable, formatierte Datei aus allen App-Namespaced localStorage- und IndexedDB-Daten, inklusive Datei-Blobs, IDs und Beziehungen. Zugangsdatenfelder werden ausgelassen.
- Restore validiert vorab, zeigt den Bestand, verlangt Bestätigung, lädt vor dem Überschreiben ein automatisches Sicherheitsbackup herunter und versucht bei Fehlern eine automatische Rücksicherung.
- Export, Binärdaten, IDs/Beziehungen, Prüfsummenvalidierung und Fehler-Rollback wurden mit isolierten Testdaten geprüft. Der Nutzer bestätigt, dass die tatsächlichen Anwendungsdaten exportiert und außerhalb des Git-Repositories gesichert wurden.
- Auf den zusätzlichen manuellen Restore-Test in einem separaten Safari-Profil wird auf ausdrücklichen Nutzerwunsch verzichtet. Das verbleibende Risiko einer nicht praktisch geprüften Wiederherstellung im Safari-Profil ist bewusst akzeptiert; die isolierten technischen Backup-Tests bleiben die vorhandene Prüfevidenz.
- Phase 0 ist damit freigegeben. Die persönliche Backup-Datei wurde von Codex nicht eingesehen oder unabhängig validiert.

## Phase 1 – Domänenmodell und Persistenzadapter

Ziel: Ein einfaches, verlustfreies Domain Model und ein lokaler Persistenzadapter, ohne sichtbaren Workflow-Umbau und ohne Backend. Es wird keine Migration automatisch beim App-Start ausgeführt; der explizite Migrationsaufruf liest die Altbestände und schreibt eine atomare Projektion in eine neue IndexedDB. Alte Stores bleiben unangetastet.

1. **Versioniertes Domain Model** in `src/domain/model.ts`: Records für Idee, Master Content, Content Artifact, Publication, Source, Asset-Metadaten, Conversation/Message, Brand Profile, Agent Profile und Topic.
2. **Repository-Verträge** in `src/domain/repositories.ts`: asynchrone CRUD-Schnittstellen je Record-Art.
3. **Lokaler Adapter** in `src/domain/localAdapter.ts`: bestehende App-localStorage-Keys sowie die Konfigurations- und Datei-IndexedDB lesen; Domain-Daten in der getrennten Datenbank `self-marketing-domain` speichern.
4. **Verlustfreie Migration** in `src/domain/migration.ts`: stabile IDs und Beziehungen projizieren; zusätzlich sämtliche gelesenen lokalen Werte als Legacy-Payload erhalten. Migration ist explizit aufzurufen, wiederholbar und schreibt Records, Legacy-Payloads und Manifest in einer IndexedDB-Transaktion. Quelldaten werden nicht gelöscht oder geändert.
5. **Legacy-Inhalte erhalten:** `Übergeben` bleibt der Ideenstatus; es entsteht kein automatischer Master Content. Alte Artefakte behalten ihren direkten Idea-/Topic-Ursprung. Asset-Metadaten verweisen auf die bisherige Datei-ID, Binärdaten bleiben in `self-marketing-files`.
6. **Technische Prüfung:** isolierte Migrationsfixture und TypeScript-Prüfung; der vollständige Produktionsbuild ist zusätzlich zwingendes Abnahmekriterium. Der Nutzer meldet den erfolgreichen Build am Mac (Details in diesem Dokument).

### Akzeptanzkriterien Phase 1

1. Jeder Record-Typ hat stabile ID, Erstellungs-/Änderungsdatum und einen eigenen Status, wo fachlich erforderlich.
2. Eine Idee ist unabhängig von ihren Kindern abrufbar. Ein Idea Record bleibt auffindbar, selbst wenn Master Content oder Artefakte existieren.
3. Ein Master Content besitzt ein primäres Brand Profile, Titel und zentrale Aussage; zusätzliche Sektionen sind optional und beliebig erweiterbar.
4. Ein Master Content verweist auf genau eine Idee. Mehrere Master Contents pro Idee sind möglich; Artefakte übernehmen den Profilbezug ihres Master Contents.
5. Ein Source-Record kann von mehreren Ideen, Master Contents oder Artefakten referenziert werden. Asset-Metadaten und Binärdaten bleiben separat, stabile IDs erhalten.
6. Chatverlauf und strukturiertes Ergebnis werden separat, aber mit derselben Owner-ID und Stufe gespeichert.
7. Alle vorhandenen Daten aus localStorage und IndexedDB bleiben nach Migration erhalten: gleiche Record-IDs, gleiche Anzahl und Zuordnung der Anhänge, Konfigurationsversionen sowie Quellen-/Profilreferenzen.
8. Vorhandene `Übergeben`-Ideen erzeugen keinen Master Content. Bestehende Content Artifacts werden nicht in neue Master Contents umgedeutet.
9. Migration kann nach Unterbrechung sicher erneut gestartet werden. Ein Fehler schaltet nicht auf einen Teilbestand um; das Phase-0-Backup stellt den Ausgangsstand wieder her.
10. Anwendung und Persistenz sind über Interfaces getrennt. Der erste Adapter bleibt lokal und verwendet bestehende Browsertechnologien; die Schnittstelle zwingt keine konkrete spätere Datenbank auf.
11. Die portable Phase-0-Sicherung wurde mit isolierten Daten auf Records, Beziehungen, IDs, Binärdateien, Prüfsummen und Rollback geprüft. Der Nutzer hat den persönlichen Export außerhalb des Repositories bestätigt und den separaten Safari-Profil-Restore-Test ausdrücklich als Risiko akzeptiert.
12. `npm run build` bzw. die äquivalente vollständige TypeScript- und Vite-Produktionsprüfung läuft erfolgreich.

### Abschlussprüfung Phase 1

| # | Kriterium | Ergebnis und Nachweis |
|---|---|---|
| 1 | Stabile IDs, Zeitstempel und Statusfelder nach Bedarf | **Erfüllt.** Gemeinsame Record-Metadaten und erforderliche Statusfelder für Ideen, Master Contents, Artefakte, Publikationen und Profile. |
| 2 | Idee bleibt eigenständig abrufbar | **Erfüllt.** `IdeaRepository` bietet `get` und `list` unabhängig von verknüpften Records. |
| 3 | Master Content mit wenigen Kernfeldern und optionalen Abschnitten | **Erfüllt.** Titel, Profil-ID und zentrale Aussage sind einzeln modelliert; `sections` ist flexibel und leer möglich. |
| 4 | Eine Idee je Master Content, mehrere Master Contents; Artefakte mit Profilbezug | **Erfüllt auf Modellebene.** Jeder Master Content trägt eine einzelne `ideaId` und `primaryBrandProfileId`; Artefakte besitzen einen Master-Content-Ursprung und eine Profilreferenz. |
| 5 | Globale Quellen und getrennte Asset-Metadaten/Binärdaten | **Erfüllt.** Quellen erhalten stabile IDs; Assets referenzieren bestehende Blob-IDs in `self-marketing-files`. |
| 6 | Chat und strukturiertes Ergebnis getrennt, gleicher Owner und Prozessstufe | **Erfüllt auf Modellebene.** Conversation enthält Owner und Stage; Messages sind separate Records und verweisen auf die Conversation. |
| 7 | Bestehende localStorage-/IndexedDB-Daten und Beziehungen bleiben erhalten | **Erfüllt durch nicht-destruktive Migration.** Legacy-Payloads werden mitgeführt, Datei-Binärdaten verbleiben in der Ursprungsdatenbank. Die Migration wurde nicht auf den persönlichen Safari-Datenbestand ausgeführt. |
| 8 | Keine automatische Umdeutung von `Übergeben` oder Legacy-Artefakten | **Erfüllt und mit isolierter Fixture geprüft.** Es wird kein Master Content abgeleitet; direkte Idea-/Topic-Herkunft bleibt erhalten. |
| 9 | Wiederholbare Migration ohne Teilbestand und ohne Quelllöschung | **Erfüllt.** Atomare IndexedDB-Transaktion; identischer Quellbestand führt zum No-op, geänderter Quellbestand wird ohne Überschreiben abgewiesen. |
| 10 | Persistenz ist über austauschbare Interfaces gekapselt | **Erfüllt.** Asynchrone Repository-Verträge und lokaler Adapter; bestehende App-Speicher bleiben über ihre vorhandenen Storage-Module gekapselt. |
| 11 | Backup-/Restore-Prüfung und persönliche Sicherung | **Erfüllt mit akzeptierter Einschränkung.** Isolierte Tests decken IDs, Beziehungen, Binärdaten und Rollback ab. Persönliches Backup ist laut Nutzer extern gesichert; separater Safari-Profil-Restore wurde bewusst ausgelassen. |
| 12 | Vollständiger Produktionsbuild | **Erfüllt laut Nutzer.** Node.js 26.15.0, npm 11.21.3, TypeScript-Prüfung erfolgreich, Vite 6.4.6, 1.619 Module, 798 ms, keine Fehler. |

Der Build wurde vom Nutzer im Projektverzeichnis ausgeführt und gemeldet; Codex hat ihn in dieser Ausführung nicht erneut gestartet. Die persönlichen Browserdaten wurden nicht migriert oder verändert. Damit ist Phase 1 abgeschlossen. Phase 2 bleibt bis zu einem gesonderten Startauftrag unberührt.

## Phase 2 – Repository und gemeinsamer Idea Workspace

1. Repository-Ansicht als Einstieg in Ideen und verknüpfte Arbeitsergebnisse; Ideen bleiben über alle Entwicklungsstufen sichtbar.
2. Gemeinsamer Idea Workspace mit dauerhaft sichtbarer Lifecycle-Navigation zu mehreren Master Contents, Artefakten und Publikationen.
3. Chat und bearbeitbares strukturiertes Ergebnis bleiben getrennte, unmittelbar verbundene Bereiche desselben Owners und derselben Prozessstufe.
4. Vorhandene Komponenten und Gestaltung schrittweise an die neuen Repository-Verträge anbinden; keine KI-Anbindung in Phase 2.

### Umsetzung

- Die Hauptnavigation enthält ein zentrales **Repository**. Es zeigt alle vorhandenen Ideen, durchsuchbar und nach Ideenstatus filterbar. Von jeder Zeile aus öffnet sich der Idea Workspace.
- Die bestehenden Ideenbank- und Themenwerkstatt-Detailansichten bieten ebenfalls den direkten Einstieg in den Workspace.
- Der Idea Workspace zeigt dauerhaft die Idee sowie sämtliche verknüpften Master Contents, Content Artifacts und Publications. Die Listen sind nicht auf ein Ergebnis je Stufe begrenzt; Legacy-Artefakte mit direktem Ideenbezug bleiben als solche verknüpft.
- Der Workspace verwendet eine Lifecycle-Leiste links, den Dialog in der Mitte und ein direkt editierbares Arbeitsergebnis rechts. Auf schmalen Displays werden die Bereiche gestapelt.
- Dialoge und Nachrichten werden als getrennte Records über `ConversationRepository` und `MessageRepository` gespeichert. Es wird keine KI-Ausgabe vorgetäuscht; der Chat ist als nutzbare lokale Gesprächsnotiz gekennzeichnet, bis Phase 4 eine echte KI-Anbindung erhält.
- Bestehende Ideen werden im bisherigen localStorage weitergeführt. Änderungen an Ideen werden zusätzlich über den Phase-1-Adapter gespeichert, sobald die ausdrücklich nutzergestartete Migration erfolgt ist. Master Contents, Artefakte und Publikationen werden über ihre Domain-Repositories gelesen und bearbeitet.
- Brand-Profile-Auswahl im Master-Content-Ergebnis verwendet die vorhandene Brand Foundation. Themen- und Asset-Verwaltung werden nicht dupliziert.
- Der erste Aufruf der Repository-Seite startet keine Migration automatisch. Der Nutzer kann die Datenübernahme bewusst starten; die vorhandenen Browser-Speicher bleiben unangetastet.

### Akzeptanzkriterien Phase 2

| # | Kriterium | Ergebnis und Nachweis |
|---|---|---|
| 1 | Zentrales Repository ist als eigener Arbeitsbereich erreichbar | **Erfüllt.** Neue Repository-Navigation und Such-/Statusfilter, die alle aktuellen Ideen auflisten. |
| 2 | Idee bleibt über den gesamten Lifecycle erreichbar | **Erfüllt.** Jede Idee ist über Repository, Ideenbank/Detail und Workspace-Lifecycle erreichbar. |
| 3 | Workspace zeigt Idee und alle verknüpften Ergebnisse über Stufen hinweg | **Erfüllt.** Master Contents, Artefakte und Publikationen werden je Idee gruppiert; mehrere Einträge je Typ werden als eigene Navigationseinträge dargestellt. |
| 4 | Chat und strukturiertes Ergebnis sind parallel und getrennt nutzbar | **Erfüllt.** Dreispaltiger Workspace; Chatdaten werden separat und mit Owner/Stufe gespeichert. |
| 5 | Ergebnis ist direkt editierbar und lokale Änderungen werden gespeichert | **Erfüllt.** Idee wird in bestehendem Speicher und nach Migration über den Domain-Adapter persistiert; andere vorhandene Domänenrecords werden direkt über die passenden Repositories gespeichert. |
| 6 | Brand Profile kommen aus der zentralen Brand Foundation | **Erfüllt.** Master-Content-Profilwahl greift auf vorhandene aktive Profile der Konfiguration zu. |
| 7 | Bestehende Daten und Einstellungen bleiben erhalten; Migration bleibt kontrolliert | **Erfüllt.** Keine Migration beim Start. Der explizite Phase-1-Migrationsaufruf kopiert in den getrennten Domain-Speicher und löscht keine Legacy-Daten. Änderungen der bisherigen Bereiche nutzen weiter ihre bestehenden Speicherfacaden. |
| 8 | Keine KI, Phase 3 oder umfassende Agentenkonfiguration vorgezogen | **Erfüllt.** Kein KI-Service oder neues Master-Content-/Publishing-Erstellverfahren implementiert; Phase 3 wurde nicht begonnen. |
| 9 | Vollständiger TypeScript- und Produktionsbuild | **Erfüllt.** `npm run build`: TypeScript ohne Fehler; Vite 6.4.6, 1.625 Module, Build in 834 ms. |

### Abschluss und Grenzen

Der Produktionsbuild lief in dieser Codex-Ausführung erfolgreich. Ein interaktiver Browser-Smoke-Test war nicht möglich: Der lokale Dev-Server konnte in der Umgebung wegen `listen EPERM` keinen Port öffnen. Die persönlichen Safari-Daten wurden nicht geöffnet, migriert oder verändert. Vor Nutzung der neuen Domain-Ansichten auf dem eigenen Browserbestand kann der Nutzer die unter Einstellungen → Datensicherung erstellte Sicherung beibehalten und die Datenübernahme im Repository bewusst starten.

Phase 2 ist abgeschlossen. Phase 3 ist nicht begonnen und benötigt einen eigenen Startauftrag.

## Phase 4 – verbindlicher erster KI-Anwendungsfall

1. Nutzer gibt eine Idee ein.
2. Agent interpretiert und bewertet sie.
3. Strukturiertes Ergebnis erscheint neben dem Chat.
4. Nutzer diskutiert und korrigiert die Interpretation.
5. Ergebnis wird unmittelbar aktualisiert.
6. Idee und Gespräch werden dauerhaft gespeichert.
7. Idee lässt sich später mit Dialog und Ergebnis wieder öffnen.

## Risiken und Schutzmaßnahmen

| Risiko | Schutzmaßnahme |
|---|---|
| Browserdaten oder Dateien werden versehentlich überschrieben | Nutzer hat externes Backup bestätigt; separate Safari-Restore-Probe bewusst ausgelassen und Risiko akzeptiert. Migration löscht keine Quelldaten und schreibt zunächst in einen separaten Speicher. |
| Legacy-Inhalte werden falsch klassifiziert | Keine automatischen Master-Content-Erzeugungen; Herkunft explizit bewahren |
| Datenbankwechsel erzeugt UI-Kopplung | Asynchrone Repository-Interfaces; Web-Speicher nur im Adapter |
| Profilwechsel verändert unbemerkt eine Perspektive | Content Studio übernimmt Profil; Änderungen durchlaufen Themenwerkstatt |
| Frühe KI-Wahl bindet das Produkt an einen Provider | Provider/Modell/Architektur bleiben eigenständige spätere Entscheidung |

## Sicherung nach jeder Entwicklungsphase

Git-Commits und Pushes führt der Nutzer manuell aus. Nach Abschluss jeder Phase werden konkrete Terminalbefehle für Commit und Push auf `feature/repository-architecture` ausgegeben. Vor Push bleiben Geheimnisse, Nutzdaten-Backups und lokale Browserdaten ausgeschlossen.
