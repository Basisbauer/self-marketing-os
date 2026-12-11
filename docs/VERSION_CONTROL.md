# Versionsverwaltung und GitHub-Verbindung

**Stand:** 11. Dezember 2026

## Geplanter Repository-Umfang

Git soll Quellcode, Abhängigkeitssperre, Konfiguration ohne Geheimnisse und die Projektdokumentation sichern. Die `.gitignore` schließt Build-Artefakte, Abhängigkeiten, Zugangsdaten, Environment-Dateien, lokale Datenbanken, Browserdaten, Backups, Exporte sowie klar benannte persönliche und vertrauliche Datenordner aus.

Browserdaten liegen außerhalb des Projektordners und werden nicht durch Git oder `.gitignore` gesichert. Siehe [LOCAL_DATA_BACKUP.md](LOCAL_DATA_BACKUP.md).

## Tatsächlicher Einrichtungsstatus

- Das lokale Repository ist initialisiert. `main` ist der Hauptbranch.
- Der initiale Commit ist `82162fb` (`Initial baseline before architecture refactoring`).
- `origin` verweist auf `https://github.com/Basisbauer/self-marketing-os.git`.
- Der Entwicklungsbranch `feature/repository-architecture` existiert lokal und verfolgt `origin/feature/repository-architecture`.
- Zum Prüfzeitpunkt zeigen `main`, `feature/repository-architecture`, `origin/main` und `origin/feature/repository-architecture` auf den initialen Commit `82162fb`.
- Der aktive Branch ist `feature/repository-architecture`. Vor dieser Dokumentationsaktualisierung war der Arbeitsbaum sauber; aktuell ist nur diese Datei geändert.
- Das Refactoring wurde noch nicht begonnen.

## Schreibrechte in der aktuellen Codex-Ausführung

Git-Metadaten und Status lassen sich lesen, aber `.git` ist in dieser Ausführung nicht beschreibbar. Ein unveränderlicher Schreibtest in `.git` ist fehlgeschlagen. Daher kann Codex die Git-Indexdatei oder Referenzen aktuell nicht aktualisieren. Die Änderung an dieser Dokumentation bleibt bis zur Wiederherstellung der Schreibrechte eine nicht committete Worktree-Änderung.

## Sicherheit und Browserdaten

Die Einrichtung und der Push wurden außerhalb von Codex abgeschlossen. Die Remote-URL ist eingetragen. Browserdaten liegen außerhalb des Projektordners und sind nicht Bestandteil des Git-Repositories. Siehe [LOCAL_DATA_BACKUP.md](LOCAL_DATA_BACKUP.md) für Speicherorte, den begrenzten Konfigurationsexport und separate Sicherungswege.

Zugangsdaten gehören nicht in die Remote-URL oder Projektdateien. Änderungen an der Repository-Architektur beginnen erst nach ausdrücklicher Freigabe der Spezifikation und des Plans.
