# Lokale Anwendungsdaten – Backup und Wiederherstellung

**Stand:** 11. Dezember 2026
**Phase-0-Status:** Speicherinventar und Wiederherstellungsstrategie dokumentiert; vollständiges Browserdaten-Backup und Restore-Prüfung stehen noch aus.

## Browser-Speicher der aktuellen Anwendung

Die App hat aktuell kein Backend. Daten liegen pro Browser und App-Origin in folgenden Stores:

| Store | Inhalte | Schlüssel/Objektstruktur |
|---|---|---|
| `localStorage` | Workspace-Ideen, Themen, Darstellung, Content Artifacts, Event-Kontext, Weiterverarbeitungsentwürfe | `self-marketing-workspace-v2`, `self-marketing-dark`, `self-marketing-artifacts-v1`, `self-marketing-event-context-v1`, `self-marketing-rework-drafts-v1` |
| IndexedDB `self-marketing-configuration` | Profile, Agenten, Referenzen, globale Einstellungen, Konfigurations- und Profilversionen | Store `configuration`, Key `workspace`; Konfigurationsschema aktuell Version 5 |
| IndexedDB `self-marketing-files` | Binärdateien zu Ideen | Store `files`; Schlüssel entsprechen den IDs in `Idea.files` |

Der bestehende Export **Einstellungen → Versionen & JSON → JSON exportieren** sichert nur das Konfigurationsbundle. Er deckt die anderen `localStorage`-Schlüssel und Datei-Blobs in IndexedDB nicht ab.

## Backup-Ziel und Datenschutz

Das Backup umfasst ausschließlich die Daten der konkreten Self-Marketing-App-Origin, nicht den gesamten Safari-Browserordner. Safari-Profile enthalten Cookies und Anmeldedaten anderer Websites und werden deshalb nicht als Projektbackup kopiert.

Zieldatei ist ein datierter, versionierter Export in einem lokalen, vom Repository getrennten und durch `.gitignore` ausgeschlossenen Verzeichnis, z. B. `private-data/backups/`. Der Export enthält:

- Ursprungs-Origin, Exportzeitpunkt, Schema-/Exportversion.
- Alle oben genannten `localStorage`-Einträge.
- Beide IndexedDB-Datenbanken samt sämtlichen Records, IDs, Keys und Store-Schemata.
- Binärdateien originalgetreu mit MIME-Type, Dateiname und ID.
- Manifest mit Store-/Record-/Blob-Anzahlen und SHA-256-Prüfsummen für die erzeugten Dateien.

Die Nutzdaten selbst dürfen nicht in Git, GitHub oder eine nicht angeforderte Cloudablage übertragen werden. Der Ordner wird lokal aufbewahrt und sollte in die bestehende verschlüsselte Geräte-/Datensicherung aufgenommen werden.

## Erstellen und Verifizieren

Eine vollständige Momentaufnahme muss aus einer Safari-Seite derselben Origin erstellt werden, weil Browser-Speicher durch Origin und Browserprofil isoliert ist. Die App besitzt derzeit keinen vollständigen Export- oder Importbefehl. Ein origin-spezifischer Backup-Helfer muss die fünf localStorage-Keys und beide IndexedDB-Stores auslesen und Blobs verlustfrei serialisieren. Der Helfer darf keine Cookies, Passwörter oder andere Browserdaten lesen.

Nach dem Export werden Dateigröße, Manifest, IDs und Zählwerte geprüft. Eine Wiederherstellung wird in einem getrennten Safari-Profil bzw. isolierten Testprofil auf derselben Origin verifiziert. Originaldaten bleiben unangetastet. Erst wenn Counts, IDs, Referenzen und Blob-Prüfsummen übereinstimmen, gilt Phase 0 als abgeschlossen.

## Wiederherstellungsstrategie

1. App schließen und das Backup-Manifest sowie die Ziel-Origin kontrollieren.
2. Im isolierten Profil die leeren oder bereits vorbereiteten IndexedDB-Stores rekonstruieren und alle Records/Blobs mit ihren ursprünglichen Keys importieren.
3. Die gespeicherten `localStorage`-Werte derselben Origin wiederherstellen.
4. Anwendung laden und prüfen: Ideen, Themen, Artefakte, Einstellungen, Weiterverarbeitungsentwürfe, Agenten/Profile sowie Datei-Downloads.
5. IDs, Anzahl und Verknüpfungen mit dem Manifest abgleichen. Bei Abweichung Testprofil verwerfen und den Vorgang aus dem unveränderten Backup wiederholen.

Vor einem künftigen Schemawechsel wird ein neues Backup erzeugt. Die Migration arbeitet auf einer Kopie bzw. bleibt rückrollbar; die vorhandenen Browserdaten werden erst nach erfolgreicher Abnahme abgelöst.

## Aktueller Ausführungsstand

Die App wurde im vorhandenen Safari-Tab unter `http://127.0.0.1:5173/` geöffnet. Die Speicherinventur der Anwendung ist damit der Origin `http://127.0.0.1:5173` zugeordnet. Ein vollständiger Export wurde in dieser Codex-Ausführung nicht erzeugt: Die Safari-Webkonsole ließ sich nicht zuverlässig bedienen. Es wurde keine Browserdatei kopiert und keine Nutzlast außerhalb des Browsers ausgelesen.

**Erforderlicher manueller Abschluss:** In genau diesem Safari-Profil und auf dieser Origin einen geprüften Export von allen fünf aufgeführten `localStorage`-Schlüsseln sowie beiden IndexedDB-Datenbanken inklusive Blobs erstellen. Die Datei in `private-data/backups/` ablegen, Manifest und SHA-256 erfassen und den Restore in einem getrennten Testprofil verifizieren. Bis dahin sind die lokalen Anwendungsdaten nicht separat gesichert und Phase 0 bleibt offen. Der bestehende JSON-Konfigurationsexport ist kein Ersatz dafür.
