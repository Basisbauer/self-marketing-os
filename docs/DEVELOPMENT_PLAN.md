# Entwicklungsplan und Phase-1-Vorschlag

**Stand:** 11. Dezember 2026  
**Status:** Reihenfolge bestätigt. Die Phase-0-Backup-Funktion ist implementiert und isoliert geprüft. Phase 0 wird nach dem persönlichen Backup-/Restore-Nachweis abgeschlossen; Phase 1 ist noch nicht freigegeben.

## Verbindliche Reihenfolge

| Phase | Ergebnis |
|---|---|
| 0 – Versionsverwaltung, Datensicherung, Migrationsvorbereitung | Verlässlicher Quellcode-Stand, separates vollständiges Browserdaten-Backup, Wiederherstellung und Migrationsinventar |
| 1 – Zentrales Domänenmodell und Persistenzadapter | Fachliche Records und lokale austauschbare Adapter mit verlustfreier Migration |
| 2 – Repository, Lifecycle-Navigation und gemeinsamer Workspace | Repository-Ansichten und Idea Workspace mit dauerhaft sichtbarem Lifecycle, Chat und Ergebnis |
| 3 – Vollständig funktionsfähige Ideenbank | Erfassen, bearbeiten, suchen, filtern, verknüpfen, wieder öffnen und lokal speichern ohne KI |
| 4 – Erste echte KI-Anbindung für die Ideenbank | Vollständiger Dialog von Interpretation bis dauerhaftem Wiederöffnen |
| 5 – Themenwerkstatt mit Profilabgleich und Recherche | Master Contents entwickeln, Quellen verbinden und Brand Profile prüfen |
| 6 – Content Studio | Master Contents in mehrere Artefakte übersetzen, Profil erben, Varianten bearbeiten |
| 7 – Publikationsverwaltung | Schlanke Publishing-Metadaten und mehrere Veröffentlichungen pro Artefakt verwalten |
| 8 – Weitergehende Automatisierung und externe Integrationen | Nur nach gesonderter Produkt- und Sicherheitsentscheidung |

Die Auswahl von KI-Provider, Modell und technischer KI-Architektur erfolgt in einem separaten Auftrag. Phase 1 bis 3 enthalten keine echte KI-Anbindung.

## Phase 0 – aktuelle Vorbereitung

### Bereits erledigt

- GitHub-Repository und Entwicklungsbranch `feature/repository-architecture` sind eingerichtet; initialer Commit `82162fb` ist auf GitHub vorhanden.
- `.gitignore` schließt Build-Artefakte, Abhängigkeiten, Credentials, Environment-Dateien, lokale Datenbanken, Browserdaten, Backups, Exporte und persönliche/vertrauliche Arbeitsordner aus.
- Bestehendes Datenmodell und Speicherorte wurden inventarisiert und in [DATA_MODEL.md](DATA_MODEL.md) dokumentiert.
- Projektvorgaben, Produktentscheidungen und neuer Entwicklungsplan sind aktualisiert. Git-Änderungen werden gemäß Nutzeranweisung manuell gesichert.
- **Einstellungen → Datensicherung** erstellt eine portable, formatierte Datei aus allen App-Namespaced localStorage- und IndexedDB-Daten, inklusive Datei-Blobs, IDs und Beziehungen. Zugangsdatenfelder werden ausgelassen.
- Restore validiert vorab, zeigt den Bestand, verlangt Bestätigung, lädt vor dem Überschreiben ein automatisches Sicherheitsbackup herunter und versucht bei Fehlern eine automatische Rücksicherung.
- Export, Binärdaten, IDs/Beziehungen, Prüfsummenvalidierung und Fehler-Rollback wurden mit isolierten Testdaten geprüft. Die TypeScript-Prüfung war fehlerfrei.

### Noch abzuschließen

- Im bisherigen Safari-Profil mit den echten Nutzerdaten **Einstellungen → Datensicherung → Vollständiges Backup erstellen** ausführen und Datei-Download prüfen.
- Die Backup-Datei außerhalb des Git-Repositories geschützt ablegen.
- Datei in einem getrennten Safari-Testprofil mit derselben App-Origin prüfen und wiederherstellen. IDs, Beziehungen, Datensatzanzahlen und Binärdaten prüfen; die Originaldaten im bisherigen Profil nicht überschreiben.
- Phase-1-Akzeptanzkriterien in diesem Dokument vor Beginn gemeinsam prüfen. Erst danach Phase 1 starten.

## Phase 1 – konkreter Implementierungsvorschlag

Ziel: Ein einfaches, verlustfreies Domain Model und ein lokaler Persistenzadapter, ohne sichtbaren Workflow-Umbau und ohne Backend.

1. **Schema festlegen:** Versionierte Typen für Idea, Master Content, Content Artifact, Publication, Source, Asset-Metadaten, Conversation/Message, Brand Profile und Agent Profile. Stabile IDs und Beziehungen; eigenständige Statuswerte je Record.
2. **Speicher kapseln:** asynchrone Repository-Schnittstellen für die Fachobjekte und ein `LocalPersistenceAdapter`, der localStorage und die beiden bestehenden IndexedDB-Datenbanken anspricht. UI-Komponenten greifen nicht direkt auf Browser-Speicher zu.
3. **Migration ergänzen:** alte Schlüssel und `ConfigurationBundle`-Schema lesen, neues Schema einmalig und wiederholbar migrieren. Originaldaten bleiben bis zur verifizierten Abnahme unverändert verfügbar.
4. **Legacy-Inhalte erhalten:** `Übergeben`-Ideen werden Ideen mit diesem bisherigen Status; daraus entsteht kein automatischer Master Content. Bestehende Artefakte bleiben erhalten und behalten ihre direkte Idee-/Thema-Herkunft.
5. **Globale Ressourcen referenzieren:** Source erhält stabile eigene IDs. Asset-Metadaten verweisen auf vorhandene IndexedDB-Blobs, ohne Binärdaten zu verschieben. Brand Profiles und Agenten bleiben global.
6. **Backup/Restore weiterverwenden:** Die in Phase 0 implementierte portable Sicherung bleibt vor Migration verpflichtend. Phase 1 ergänzt nur dann Export-/Restore-Adapter für das neue Domänenmodell, wenn die Migration zusätzliche Daten abbildet; die vorhandene Funktion bleibt nutzbar.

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
11. Der Phase-0-Backup-/Restore-Rundlauf in einem getrennten Browserprofil stellt Records, Beziehungen und Binärdateien mit denselben IDs wieder her; ein Fehler lässt den vorherigen Bestand wiederherstellbar.

Diese Kriterien sind Design- und Abnahmevorgaben; sie bedeuten nicht, dass Phase 1 schon umgesetzt oder getestet wurde.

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
| Browserdaten oder Dateien werden versehentlich überschrieben | Backup vor Codeänderungen, getrennte Restore-Prüfung, keine destruktive Migration |
| Legacy-Inhalte werden falsch klassifiziert | Keine automatischen Master-Content-Erzeugungen; Herkunft explizit bewahren |
| Datenbankwechsel erzeugt UI-Kopplung | Asynchrone Repository-Interfaces; Web-Speicher nur im Adapter |
| Profilwechsel verändert unbemerkt eine Perspektive | Content Studio übernimmt Profil; Änderungen durchlaufen Themenwerkstatt |
| Frühe KI-Wahl bindet das Produkt an einen Provider | Provider/Modell/Architektur bleiben eigenständige spätere Entscheidung |

## Sicherung nach jeder Entwicklungsphase

Git-Commits und Pushes führt der Nutzer manuell aus. Nach Abschluss jeder Phase werden konkrete Terminalbefehle für Commit und Push auf `feature/repository-architecture` ausgegeben. Vor Push bleiben Geheimnisse, Nutzdaten-Backups und lokale Browserdaten ausgeschlossen.
