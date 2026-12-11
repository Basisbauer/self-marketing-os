# Versionsverwaltung und GitHub-Verbindung

**Stand:** 11. Dezember 2026

## Geplanter Repository-Umfang

Git soll Quellcode, Abhängigkeitssperre, Konfiguration ohne Geheimnisse und die Projektdokumentation sichern. Die `.gitignore` schließt Build-Artefakte, Abhängigkeiten, Zugangsdaten, Environment-Dateien, lokale Datenbanken, Browserdaten, Backups, Exporte sowie klar benannte persönliche und vertrauliche Datenordner aus.

Browserdaten liegen außerhalb des Projektordners und werden nicht durch Git oder `.gitignore` gesichert. Siehe [LOCAL_DATA_BACKUP.md](LOCAL_DATA_BACKUP.md).

## Tatsächlicher Einrichtungsstatus

- Das lokale Repository ist initialisiert. `main` ist der Hauptbranch.
- `main` und `origin/main` zeigen auf `82162fb` (`Initial baseline before architecture refactoring`).
- `origin` verweist auf `https://github.com/Basisbauer/self-marketing-os.git`.
- Der Entwicklungsbranch `feature/repository-architecture` existiert lokal und verfolgt `origin/feature/repository-architecture`. Phase 1 wurde vom Nutzer mit Commit `fada9d1` (`feat: add domain model and local persistence adapter`) gesichert und gepusht.
- Der aktive Branch ist `feature/repository-architecture` und verfolgt `origin/feature/repository-architecture`.
- Die Statusprüfung nach dem Push zeigte `fada9d1` lokal und auf dem Upstream sowie einen sauberen Worktree. Die nachträgliche Dokumentation des Build-Ergebnisses und Phase-1-Abschlusses ist noch uncommittet.
- `.git` wurde in diesem Auftrag nicht verändert. Commit und Push erfolgen manuell durch den Nutzer.

## Schreibrechte in der aktuellen Codex-Ausführung

Git-Metadaten und Status lassen sich lesen, aber `.git` ist in dieser Ausführung nicht beschreibbar. Daher kann Codex die Git-Indexdatei oder Referenzen nicht aktualisieren. Die nach dem manuellen Push vorgenommenen Status- und Abschlussdokumentationen bleiben bis zum nächsten manuellen Commit uncommittete Worktree-Änderungen.

## Sicherheit und Browserdaten

Die Einrichtung und der initiale Push wurden außerhalb von Codex abgeschlossen. Auch der Phase-1-Commit `fada9d1` wurde vom Nutzer gepusht. Die Remote-URL ist eingetragen. Der Nutzer bestätigt, dass die tatsächlichen Browserdaten außerhalb des Repositories gesichert sind; der zusätzliche manuelle Safari-Profil-Restore-Test wurde ausdrücklich ausgelassen und als Risiko akzeptiert. Siehe [LOCAL_DATA_BACKUP.md](LOCAL_DATA_BACKUP.md).

Der aktuelle Dateiumfang enthält Anwendungscode, Konfiguration ohne lokale Nutzdaten und Projektdokumentation. Ein gezielter Scan der getrackten Dateien auf gängige API-Key-, GitHub-Token-, AWS-Key- und Private-Key-Muster ergab keine Treffer. Das ist eine Musterprüfung und ersetzt keine inhaltliche Prüfung jeder neuen Datei. Backup-Dateien werden durch generische Backup-Regeln und die spezifischen Muster `self-marketing-backup-*.json` und `self-marketing-vor-wiederherstellung-*.json` von Git ausgeschlossen.

Zugangsdaten gehören nicht in die Remote-URL oder Projektdateien. Änderungen an der Repository-Architektur beginnen erst nach ausdrücklicher Freigabe der Spezifikation und des Plans.
