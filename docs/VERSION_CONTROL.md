# Versionsverwaltung und GitHub-Verbindung

**Stand:** 11. Dezember 2026

## Geplanter Repository-Umfang

Git soll Quellcode, Abhängigkeitssperre, Konfiguration ohne Geheimnisse und die Projektdokumentation sichern. Die `.gitignore` schließt Build-Artefakte, Abhängigkeiten, Zugangsdaten, Environment-Dateien, lokale Datenbanken, Browserdaten, Backups, Exporte sowie klar benannte persönliche und vertrauliche Datenordner aus.

Browserdaten liegen außerhalb des Projektordners und werden nicht durch Git oder `.gitignore` gesichert. Siehe [LOCAL_DATA_BACKUP.md](LOCAL_DATA_BACKUP.md).

## Tatsächlicher Einrichtungsstatus

- Das lokale Repository ist initialisiert. `main` ist der Hauptbranch.
- `main` und `origin/main` zeigen auf `82162fb` (`Initial baseline before architecture refactoring`).
- `origin` verweist auf `https://github.com/Basisbauer/self-marketing-os.git`.
- Der Entwicklungsbranch `feature/repository-architecture` existiert lokal, verfolgt `origin/feature/repository-architecture` und steht aktuell auf `db56ad8` (`Update version control documentation`).
- Der aktive Branch ist `feature/repository-architecture` und verfolgt `origin/feature/repository-architecture`.
- Der Branch war bei der vorherigen Statusprüfung gegenüber seinem Upstream sauber. Die Datensicherungsfunktion und zugehörigen Dokumentationsänderungen dieses Auftrags sind jetzt uncommittete Worktree-Änderungen.
- Das Phase-1-Refactoring wurde noch nicht begonnen.

## Schreibrechte in der aktuellen Codex-Ausführung

Git-Metadaten und Status lassen sich lesen, aber `.git` ist in dieser Ausführung nicht beschreibbar. Ein unveränderlicher Schreibtest in `.git` ist fehlgeschlagen. Daher kann Codex die Git-Indexdatei oder Referenzen nicht aktualisieren. Die Änderungen an Projektdokumentation und Phase-0-Vorbereitung bleiben bis zum manuellen Commit uncommittete Worktree-Änderungen.

## Sicherheit und Browserdaten

Die Einrichtung und der initiale Push wurden außerhalb von Codex abgeschlossen. Die Remote-URL ist eingetragen. Nutzerdaten aus dem Browser liegen außerhalb des Projektordners und sind nicht Bestandteil des Git-Repositories. Die portable Backup- und Restore-Funktion ist implementiert. Der erste Export der persönlichen Safari-Daten und dessen Prüfung im getrennten Testprofil stehen noch aus; siehe [LOCAL_DATA_BACKUP.md](LOCAL_DATA_BACKUP.md).

Der aktuelle Dateiumfang enthält Anwendungscode, Konfiguration ohne lokale Nutzdaten und Projektdokumentation. Ein gezielter Scan der getrackten Dateien auf gängige API-Key-, GitHub-Token-, AWS-Key- und Private-Key-Muster ergab keine Treffer. Das ist eine Musterprüfung und ersetzt keine inhaltliche Prüfung jeder neuen Datei. Backup-Dateien werden durch generische Backup-Regeln und die spezifischen Muster `self-marketing-backup-*.json` und `self-marketing-vor-wiederherstellung-*.json` von Git ausgeschlossen.

Zugangsdaten gehören nicht in die Remote-URL oder Projektdateien. Änderungen an der Repository-Architektur beginnen erst nach ausdrücklicher Freigabe der Spezifikation und des Plans.
