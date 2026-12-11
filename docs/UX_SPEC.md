# UX-Spezifikation

**Stand:** 11. Dezember 2026  
**Status:** Produktentscheidungen und Lifecycle-Anforderung bestätigt.

**Umsetzungsstand:** Phase 2 bietet Repository-Suche und Statusfilter, Lifecycle-Navigation sowie parallele Dialog-/Ergebnisbereiche. Anlegen neuer Master Contents, ausgebautes Filtern nach vorhandenen Folgeobjekten und die vollständige Ideenbank-Bedienung liegen in den dafür vorgesehenen späteren Phasen; es wird hier kein fertiger Agentenworkflow vorgetäuscht.

## Hauptnavigation

- Dashboard
- Repository
- Workflow: Ideenbank, Themenwerkstatt, Content Studio, Publikation
- Ressourcen: Event Sammler, Asset Library
- Einstellungen: Brand Profiles, Themenfelder, Agenten, globale technische Einstellungen

## Einstellungen: Datensicherung

Ein eigener Bereich **Datensicherung** erstellt eine einzelne portable Backup-Datei mit Backup-Datum, Formatversion und Anwendungsdatenversion. Er zeigt beim Prüfen einer Datei vor dem Import die enthaltenen localStorage-Einträge, IndexedDB-Datenbanken, Stores, Datensätze und Binärdateien.

Eine Wiederherstellung validiert die Datei vor jeder Änderung und verlangt eine ausdrückliche Bestätigung, dass der vorhandene Anwendungsbestand ersetzt wird. Direkt davor wird automatisch ein Download des aktuellen Datenstands als Sicherheitsbackup gestartet. Bei einem Schreibfehler wird die Anwendung versuchen, diesen vorherigen Stand automatisch zurückzuspielen. API-Keys und erkennbare Zugangsdaten werden nicht exportiert.

## Idea Workspace: gesamter Lifecycle auf einen Blick

Der Workspace einer Idee hält den vollständigen Idea Lifecycle dauerhaft sichtbar. Ein Lifecycle-Bereich zeigt die Idee und alle verknüpften Master Contents, Content Artifacts und Publications. Er bleibt erreichbar, während der Nutzer mit Chat und Ergebnis arbeitet.

Der Nutzer kann direkt zwischen den Stufen und einzelnen vorhandenen Ergebnissen wechseln, neue Master-Content-Ausarbeitungen anlegen oder ein vorhandenes Artefakt/eine Publikation öffnen. Er muss dazu nicht erst in die jeweilige Listenansicht zurück. Mehrere Ergebnisse derselben Stufe werden als separate Einträge mit eigenem Status dargestellt.

Die Ideenbank listet eine Idee auch nach Beginn weiterer Ausarbeitung weiter. Filter können „noch keine Master Contents“ bzw. „noch nicht weiterentwickelt“ auswählen.

## Workspace-Aufbau

- **Lifecycle-Navigation:** Idee, Prozessstufen und verknüpfte Ergebnisse; zeigt vorhandene Arbeiten und ermöglicht direkten Wechsel.
- **Chat:** Dialog mit der zuständigen Agentenfunktion, getrennt vom fachlichen Ergebnis.
- **Ergebnis:** dauerhaft sichtbare, direkt editierbare strukturierte Daten des ausgewählten Ergebnisses.

Chat und Ergebnis gehören zu demselben fachlichen Record und derselben Stufe. Nutzeränderungen speichern das Ergebnis. Spätere Agentenänderungen aktualisieren den Ergebnisbereich unmittelbar. Versionen bzw. Änderungen müssen nachvollziehbar bleiben. Bereiche sollen größenanpassbar sein; auf kleinen Displays kann der Nutzer Chat, Lifecycle und Ergebnis umschalten.

## Struktur je Stufe

### Ideenbank

Kurze Texteingabe mit Link-, Datei-, Bild- und Spracheingabe. Ergebnis: Originaleingabe, Arbeitstitel, Kerngedanke, knappe Bewertung, Themen- und Quellen-/Asset-Referenzen. Nutzer kann Vorschläge korrigieren und unvollständig speichern.

### Themenwerkstatt

Master-Content-Editor mit genau einem primären Brand Profile, Titel und zentraler Aussage als einzige Pflichtfelder. Optionale Abschnitte sind frei ergänzbar. Unvollständige Entwürfe können jederzeit gespeichert werden. Verschiedene Markenperspektiven werden als getrennte Master Contents derselben Idee geführt.

### Content Studio

Auswahl eines Master Contents; Brand Profile wird übernommen und ist kein unabhängiger Perspektivwechsel. Kanal, Format und Textvorschau sind editierbar. Ein Profilwechsel führt zurück zur Themenwerkstatt zur inhaltlichen Prüfung. Mehrere Artefakte pro Master Content sind möglich.

### Publikation

Schlanker Eintrag für Brand Profile, Kanal, Publikationskonto, Veröffentlichungsdatum, Status und URL. Keine komplexe Freigabekette.

## Listen und Repository

Listen sind gespeicherte Sichten auf dasselbe Repository. Sie bieten Suche, Status-/Themen-/Profilfilter, Sortierung und Vorschau. Die stufenspezifischen Listen sind nützlich, ersetzen aber nicht die Lifecycle-Navigation im Workspace.

## Interaktionsregeln

- Der Nutzer steuert Übergänge mit einer einfachen Aktion.
- Der Workspace erzeugt keine Master Contents automatisch aufgrund eines Altstatus.
- Agenten bearbeiten Vorschläge und strukturierte Felder; sie überschreiben Nutzereingaben nicht stillschweigend.
- Verwerfen eines Vorschlags löscht weder die Idee noch frühere Versionen.
- Der erste KI-Flow für die Ideenbank speichert Idee und Dialog und lässt sich nach erneutem Öffnen fortsetzen.
