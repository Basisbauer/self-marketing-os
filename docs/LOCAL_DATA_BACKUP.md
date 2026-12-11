# Lokale Anwendungsdaten – Speicherorte und Sicherung

**Stand:** 11. Dezember 2026

## Was im Browser gespeichert wird

Die Anwendung hat derzeit kein Backend. Ihre Nutzdaten liegen im Browserprofil und sind nicht Bestandteil des Projektordners oder eines Git-Commits.

| Browser-Speicher | Daten | Bekannte Schlüssel/Stores |
|---|---|---|
| `localStorage` | Ideen, Themenfelder, UI-Präferenz, Content-Artefakte, Event-Kontext, Weiterverarbeitungsentwürfe | `self-marketing-workspace-v2`, `self-marketing-dark`, `self-marketing-artifacts-v1`, `self-marketing-event-context-v1`, `self-marketing-rework-drafts-v1` |
| IndexedDB `self-marketing-configuration` | Brand Profiles, Agenten, Referenzen, globale Einstellungen und Konfigurationsversionen | Object Store `configuration`, Schlüssel `workspace` |
| IndexedDB `self-marketing-files` | Binärdaten der an Ideen angehängten Dateien | Object Store `files`, Schlüssel sind Datei-IDs |

Die Anwendung bietet derzeit unter **Einstellungen → Versionen & JSON** einen JSON-Export der Konfiguration. Dieser umfasst nicht automatisch die Workspace-Ideen, Themen, Content-Artefakte, Event-Kontexte, Weiterverarbeitungsentwürfe oder Dateien.

## Separates Backup heute

1. Konfiguration zusätzlich über **Einstellungen → Versionen & JSON → JSON exportieren** sichern.
2. Für eine vollständige Momentaufnahme das verwendete Browserprofil bei geschlossener Anwendung und beendetem Browser separat sichern. Das erhält sowohl `localStorage` als auch IndexedDB samt Binärdateien. Der Profilpfad hängt von Browser, Betriebssystem und Profil ab.
3. Alternativ können die Werte aus `localStorage` über die Entwicklerwerkzeuge der konkreten App-Origin exportiert werden. Für IndexedDB einschließlich Datei-Blobs ist eine Browserprofilkopie oder ein eigener Export zuverlässiger als ein manueller DevTools-Export.
4. Backups außerhalb des Projektverzeichnisses aufbewahren und wie persönliche bzw. vertrauliche Daten behandeln. Keine Browserprofile, Nutzdatenexporte oder lokalen Backups in Git einchecken.

Vor dem Sichern muss die richtige Browser-Origin ausgewählt werden. Derselbe Browser kann getrennte Datensätze für lokale Entwicklung, Vorschau und veröffentlichte Origins führen.

## Grenze und Empfehlung

Es gibt aktuell keinen vollständigen, einheitlichen Datenexport/-import für alle drei Speicherbereiche. Für verlässliche, portable Sicherungen sollte später eine explizite Backup-/Restore-Funktion alle lokalen Stores in einem versionierten Export bündeln, Blobs einschließen und den Import vor dem Überschreiben prüfen. Das wäre eine funktionale Änderung und ist nicht Teil der aktuellen Versionsverwaltungsinitialisierung.
