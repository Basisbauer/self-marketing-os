# Lokale Anwendungsdaten – Backup und Wiederherstellung

**Stand:** 11. Dezember 2026
**Status:** Die anwendungsinterne Backup- und Restore-Funktion ist implementiert und mit isolierten Daten geprüft. Der Nutzer bestätigt den Export der tatsächlichen Anwendungsdaten und die Ablage außerhalb des Git-Repositories. Auf den zusätzlichen manuellen Restore-Test in einem separaten Safari-Profil wird auf ausdrücklichen Nutzerwunsch verzichtet; dieses verbleibende Risiko ist bewusst akzeptiert.

## Gesicherter Bestand

Die Anwendung speichert lokal und hat derzeit kein Backend. Der Backup-Dienst erfasst dynamisch alle `localStorage`-Schlüssel mit Präfix `self-marketing-` sowie alle vorhandenen IndexedDB-Datenbanken mit diesem Präfix. Aktuell sind dies:

| Store | Inhalte | aktuelle Struktur |
|---|---|---|
| `localStorage` | Workspace-Ideen, Themen, Darstellung, Content Artifacts, Event-Kontext, Weiterverarbeitungsentwürfe | unter anderem `self-marketing-workspace-v2`, `self-marketing-dark`, `self-marketing-artifacts-v1`, `self-marketing-event-context-v1`, `self-marketing-rework-drafts-v1` |
| IndexedDB `self-marketing-configuration` | Brand Profiles, Agenten, Referenzen, Einstellungen und Versionshistorien | Store `configuration`, Key `workspace`; Konfigurationsschema 5 |
| IndexedDB `self-marketing-files` | lokale Binärdateien und Dateianhänge | Store `files`; Schlüssel referenziert durch `Idea.files` |

Der Export enthält Datenbank- und Store-Schemata, Primärschlüssel, Indizes, Versionsnummern und Datensätze. `Blob`- und `File`-Werte werden in die einzelne JSON-Datei eingebettet; Dateiname, MIME-Type, Änderungszeit, Größe und SHA-256-Prüfsumme bleiben erhalten. Dazu kommen Backup-Zeitpunkt, Formatversion, Anwendungsdatenversion und ein Bestandsüberblick.

Zugangsdatenfelder, die als API-Key, Token, Secret, Passwort, Credential oder Authorization erkennbar sind, werden nicht exportiert. Erkennt der Dienst in freiem Text oder in einer Anlage ein typisches Zugangsdatenmuster, bricht er den Export vorsichtshalber ab. Dateien, deren Name nach Credentials/Secrets/Tokens oder `.env` aussieht, werden ebenfalls nicht exportiert. Die vorhandenen Model- und Tool-Einstellungen speichern derzeit keine API-Zugangsdaten.

## Backup erstellen

1. Self-Marketing OS im selben Safari-Profil öffnen, in dem die Daten bisher verwendet wurden.
2. Zu **Einstellungen → Datensicherung** wechseln.
3. **Vollständiges Backup erstellen** wählen.
4. Den Download `self-marketing-backup-JJJJ-MM-TT.json` in Safari bestätigen bzw. in der Downloadliste prüfen.
5. Die Datei an einem geschützten Ort außerhalb des Repositorys ablegen. Die Datei enthält persönliche Inhalte und Anhänge. Sie darf nicht nach Git/GitHub übertragen werden.

Die Datei kann in einem verschlüsselten Gerätebackup mitgesichert werden. `.gitignore` schließt die üblichen Backup-Dateinamen zusätzlich aus, falls eine Datei versehentlich in den Projektordner kopiert wird.

## Backup prüfen und wiederherstellen

1. Unter **Einstellungen → Datensicherung** auf **Backup-Datei prüfen** klicken und die JSON-Datei auswählen.
2. Vor dem Import zeigt die Anwendung Datum, Format- und Anwendungsdatenversion, Anzahl der localStorage-Einträge, Datenbanken, Stores, Datensätze und Binärdaten.
3. **Datenbestand wiederherstellen** zeigt eine ausdrückliche Bestätigungsabfrage. Erst nach Bestätigung wird der Import gestartet.
4. Unmittelbar vor dem Überschreiben erstellt die Anwendung einen vollständigen Sicherheits-Snapshot des aktuellen Bestands und startet dessen Download `self-marketing-vor-wiederherstellung-…json`.
5. Die Datei wird vor jeder Änderung validiert. Datenbanken werden mit Stores und Indizes neu aufgebaut, Datensätze und Binärdateien mit ursprünglichen Schlüsseln eingespielt und die aktuellen App-`localStorage`-Einträge ersetzt. Danach wird die Anwendung neu geladen.
6. Schlägt das Schreiben fehl, versucht die Anwendung, den zuvor erfassten Stand automatisch zurückzuspielen. Die Sicherheitskopie wird für eine manuelle Wiederherstellung zusätzlich heruntergeladen. Weitere geöffnete App-Tabs können Datenbankänderungen blockieren; diese zuerst schließen und dann erneut versuchen.

Die Wiederherstellung ist für dieselbe Anwendung und denselben App-Origin vorgesehen. Sie liest keine Cookies, Passwörter oder Browserdaten anderer Websites. Die bestehenden Datenmodelle, Produktfunktionen und Persistenzpfade werden durch den Backup-Dienst nicht migriert.

## Prüfung mit isolierten Testdaten

Der Backup-Dienst wurde außerhalb des Safari-Profils mit künstlichen lokalen Datenbeständen geprüft:

- Alle namespaced localStorage-Einträge wurden exportiert; ein nicht zur App gehörender Schlüssel blieb außen vor.
- Mehrere App-IndexedDB-Datenbanken, Store-Datensätze, IDs und Beziehungen wurden exportiert und wiederhergestellt.
- Eine künstliche `File`-Anlage kam mit unverändertem Namen, MIME-Type, Zeitstempel und Bytefolge zurück.
- Eine geänderte Binärdatei wurde wegen nicht passender Prüfsumme vor dem Schreiben abgewiesen.
- Ein simulierter Schreibfehler führte zur automatischen Rücksicherung des vorherigen Testbestands.

Der Test lief gegen vollständig isolierte Fake-Stores und verwendete keine produktiven Browserdaten. Für Phase 1 ist ein vollständiger Produktionsbuild als Abschlussprüfung vorgeschrieben. Die TypeScript-Prüfung läuft fehlerfrei; der Vite-Build konnte in dieser Ausführungsumgebung wegen einer macOS-Code-Signaturabweichung des nativen Rollup-Moduls nicht fertiggestellt werden. Der Phase-1-Status dazu steht in `DEVELOPMENT_PLAN.md`.

## Phase-0-Abschluss und akzeptierte Einschränkung

Der Nutzer hat den tatsächlichen Datenexport und die externe Ablage bestätigt. Die isolierten technischen Prüfungen decken Export/Import, IDs, Beziehungen, Binärdaten, Prüfsummenvalidierung und Fehler-Rollback ab. Eine zusätzliche Wiederherstellung in einem separaten Safari-Profil wurde nicht durchgeführt. Der Nutzer hat ausdrücklich entschieden, diese Probe vorerst auszulassen und das daraus entstehende Restrisiko zu akzeptieren.

Codex hat die persönliche Backup-Datei nicht eingesehen und kann daher weder ihren konkreten Inhalt noch die Wiederherstellung persönlicher Safari-Daten unabhängig bestätigen. Für die Phase-1-Migration bleiben die Original-Stores unangetastet; die neue Projektion liegt separat in `self-marketing-domain`.
