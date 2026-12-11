# Entwicklungs- und Refactoring-Plan

**Stand:** 11. Dezember 2026  
**Status:** Sequenzvorschlag. Die Umsetzung beginnt erst nach ausdrücklicher Freigabe.

## Phase 0 – Grundlagen und Sicherung

- Ist-Architektur, Datenformate, lokale Speicherorte und vorhandene Konfigurationsmigrationen dokumentieren.
- Vorhandene Ideen, Artefakte, Profile, Dateien und Versionen als Test-/Migrationsfixtures sichern, ohne Nutzerdaten zu verändern.
- Git-Verfügbarkeit klären. Der vorliegende Projektordner enthält aktuell kein `.git`; deshalb wurde vor der Dokumentation ein lokales Archiv des Ausgangsstands unter `/tmp/self-marketing-baseline-2026-12-11.tar.gz` erstellt.
- Klären, wie die Anwendung Daten exportiert/importiert und wie Migrationen zurückgerollt werden.

## Phase 1 – Domänenmodell und Adapter

- Zieltypen und Schema-Version festlegen; alte und neue Typen parallel lesen können.
- Persistenzzugriff aus `src/main.tsx` und UI-Komponenten in Repository-/Storage-Adapter verlagern.
- Stabile IDs, gemeinsame Zeitstempel, Beziehungen, Versionen und Validierung einführen.
- Bestehende lokale Daten einmalig und idempotent migrieren; Originaldaten vor Bestätigung erhalten.

## Phase 2 – Repository und Lifecycle-Navigation

- Hauptnavigation von numerischen Seitenindizes auf benannte Routen/Bereiche umstellen.
- Einheitliche Repository-Listen mit Suche, Filtern, Sortierung und Beziehungsvorschau erstellen.
- Bestehenden Ideen-Capture-Flow, Brand Profile, Themenverwaltung, Content-Artefakte und Event Sammler schrittweise integrieren.
- Platzhalterbereiche Publikation und Asset Library als interne Verwaltungsansichten ergänzen.

## Phase 3 – Themenwerkstatt und Master Content

- Eigenständige Master-Content-Entität und Bearbeitungsansicht einführen.
- Bestehende Übergabe-Statuswerte nachvollziehbar auf neue Beziehungen abbilden.
- Dialogverläufe von strukturierten Ergebnissen trennen und pro Record/Stufe referenzieren.
- Quellen, Argumente, Gegenperspektiven, offene Fragen und revisionsfähige Ergebnisse unterstützen.

## Phase 4 – Stage Workspaces und Content Studio

- Drei-Spalten-Workspace mit anpassbaren Bereichen und mobilem Umschalten implementieren.
- Themenwerkstatt-Ergebnis und Content-Vorschau fortlaufend neben dem Chat darstellen.
- Bestehende Content-Studio-Erstellung so umbauen, dass sie von Master Content ausgeht und mehrere Artefakte/Varianten unterstützt.
- Rücksprünge und Herkunftsverfolgung ohne Kopieren realisieren.

## Phase 5 – Publikation und globale Ressourcen

- Publication-Records mit Freigabe, geplantem Datum, Konto-Referenz und Status einführen.
- Asset-Metadaten zentralisieren und bestehende Binärspeicherung kontrolliert anbinden.
- Kalender- und Publishing-Integrationen bleiben separate, spätere Entscheidungen.

## Phase 6 – Agentenmodell vorbereiten

- Agentenprofil auf Name, Beschreibung, Icon, Status, Instructions, globalen Kontextzugriff und optionale technische Overrides reduzieren.
- Alte I/O-, Handover- und Schnittstellenfelder zunächst in Migration/Export bewahren, danach nach bestätigter Übergangsfrist entfernen.
- Kein KI-Provider und keine Agent Runtime in diesem Refactoring anschließen.

## Phase 7 – Qualität und Übergang

- Vorhandene Datenmigration anhand realitätsnaher, anonymisierter Fixtures prüfen.
- Browser-Flows für Erfassen, Weiterentwickeln, Varianten, Versionen und Publikationsplanung durchgehen.
- Export-/Import- und Wiederherstellungspfad prüfen.
- Migrations- und Nutzerhinweise aktualisieren.

## Risiken und Gegenmaßnahmen

| Risiko | Gegenmaßnahme |
|---|---|
| Lokale Daten gehen bei Schemawechsel verloren | Vorab-Export, idempotente Migration, alte Felder erhalten und Wiederherstellung ermöglichen |
| Bestehende `Übergeben`-Ideen werden fälschlich als fertige These behandelt | Übergabestatus als Herkunftssignal migrieren; Master Content nicht ohne inhaltliche Prüfung fingieren |
| Agenten-Schema wird zu früh entfernt | Legacy-Felder versioniert erhalten; schrittweise Migration und Exportkompatibilität |
| Profilinformationen vermischen sich | Profil-ID und Version an Arbeitsergebnissen führen; Zugriffsregeln zentral prüfen |
| Browser-Speicher wächst durch Dateien und Versionen | Metadaten und Binärdaten trennen; Größen- und Aufbewahrungsstrategie vor zentraler Asset Library festlegen |
| UI-Umbau blockiert vorhandene Funktionen | Bereiche schrittweise hinter stabilen Repository-Schnittstellen ablösen |
| Nutzer erwartet sofortige KI oder Veröffentlichung | Oberfläche klar als lokal/assistenzbereit kennzeichnen, bis echte Integration ausdrücklich beauftragt ist |

## Abnahmepunkte pro Phase

Jede Phase erhält vor Beginn konkrete Akzeptanzkriterien. Insbesondere muss eine Migration nachweislich Titel, Originaltexte, Links, Anhänge, Themenzuordnungen, Brand Profile, Versionen und Content-Varianten erhalten. Die Kriterien werden mit dem Nutzer vor Implementierungsbeginn abgestimmt.
