# Entscheidungsprotokoll

**Stand:** 11. Dezember 2026

## Festgelegte Anforderungen aus dem Produktauftrag

| ID | Entscheidung | Konsequenz |
|---|---|---|
| D-001 | Produktzentrum sind Ideen und deren Entwicklung, nicht Agentenkonfigurationen. | Repository und fachliche Records bestimmen Navigation und Prozess. |
| D-002 | Der Lifecycle besteht aus Ideenbank → Themenwerkstatt → Content Studio → Publikation. | Vier getrennte Ergebnisarten mit Rückkehrmöglichkeit. |
| D-003 | Ein Ursprungsobjekt bleibt erhalten und wird um verknüpfte Ergebnisse ergänzt. | Keine isolierten Agenten-Handover als primärer Speicher. |
| D-004 | Eine Idee kann mehrere Master Contents, ein Master Content mehrere Artefakte und ein Artefakt mehrere Publikationen haben. | Beziehungen sind 1:n und jede Entität hat eigene ID und Status. |
| D-005 | Nutzer entscheidet über Weiterentwicklung und Übergänge. | Vorschläge können geprüft, geändert, übernommen oder verworfen werden. |
| D-006 | Globale Brand Profiles, Themenfelder, Assets und Wissensbestände werden zentral gepflegt. | Fachbereiche halten Referenzen statt isolierter Kopien. |
| D-007 | Themenwerkstatt erarbeitet Inhalt; Content Studio bearbeitet Sprache und Kanal. | Inhaltliche Position wird nicht unbemerkt im Studio ersetzt. |
| D-008 | Externe Veröffentlichung und KI-Ausführung sind nicht Teil dieser Entwicklungsphase. | Keine API-/Publishing-Integration im aktuellen Umsetzungsschritt. |
| D-009 | Bestehende passende Komponenten und Daten müssen erhalten bleiben. | Refactoring und Migration statt kompletter Neuentwicklung. |
| D-010 | Erst Spezifikation und Plan, danach ausdrückliche Freigabe des Refactorings. | Dieses Dokumentationspaket führt noch keine grundlegende Codeänderung aus. |

## Beobachtungen zum Bestand

- Der Projektordner enthält keinen Git-Arbeitsbaum. Ein Commit oder Branch konnte daher nicht angelegt werden; ein lokales Ausgangsarchiv wurde unter `/tmp/self-marketing-baseline-2026-12-11.tar.gz` erstellt.
- Vorhanden sind React/TypeScript/Vite, lokales `localStorage` und IndexedDB, Ideen, Brand Profiles, Agentenprofile, Content-Artefakte, Weiterverarbeitungsentwürfe und Konfigurationsversionen.
- Ein eigenständiges Master-Content-Objekt, Publication-Objekt, zentrale Asset Library und Chat-Runtime sind nicht vorhanden.
- `docs/agent-configuration.md` dokumentiert bestehende Agentenkonfiguration und lokale Entwürfe; es bleibt eine Bestandsreferenz.

## Vorschläge, noch nicht als Produktentscheidung bestätigt

- Neue Entitätstypen, Feldlisten und Statuswerte aus [DATA_MODEL.md](DATA_MODEL.md).
- Profilversions-Snapshots an Master Content und Content Artifact.
- Benannte Navigation/Routen und Repository-Schnittstellen.
- Etappenfolge des Refactorings und Details zu Revisionen, Quellenmodell und Asset-Speicherung.

## Offene Produktentscheidungen

1. Soll „Ideenbank“ Ideen nach Start der Ausarbeitung weiterhin standardmäßig anzeigen, oder gilt sie als Capture-/Inbox-Ansicht mit eigener Archivierung?
2. Welche Felder sind für einen Master Content zwingend, und wie frei darf seine Argumentationsstruktur sein?
3. Kann eine Master-Content-Ausarbeitung mehreren Brand Profiles zugeordnet werden, oder braucht jedes Profil eine eigene Variante?
4. Welche konkreten Review-/Freigabeschritte gelten pro Content Artifact und Publication?
5. Welche Veröffentlichungsmetadaten (Konto, Zeitzone, Kampagne, UTM, Zielgruppe) werden für die erste Planungsansicht benötigt?
6. Werden Quellen als vollständige Entitäten mit Abruf-/Belegnotiz geführt, oder zunächst als URL plus Beschreibung?
7. Welche Dateitypen und Größen sind für eine globale Asset Library relevant; sollen bestehende Dateien im Browser verbleiben?
8. Wo sollen Chatverläufe und Content langfristig gespeichert werden, wenn mehr als ein Gerät genutzt wird? Lokale Browser-Persistenz ist heute der Stand; ein Backend ist nicht entschieden.
9. Welche minimale Agentenkonfiguration bleibt für spätere KI-Ausführung und technische Freigaben erforderlich?
10. Wie sollen vorhandene `Übergeben`-Ideen und heutige Content-Artefakte beim ersten Schemawechsel konkret auf neue Records abgebildet werden?

## Offene technische Risiken

- Keine Git-Historie im aktuellen Verzeichnis; Archiv sichert den derzeit sichtbaren Ausgangsstand, ersetzt aber keine künftige Versionskontrolle.
- Lokale Browserdaten liegen außerhalb der Projektdateien und sind durch das Archiv nicht enthalten.
- Derzeit existieren mehrere voneinander unabhängige Speicherbereiche; ein Schemawechsel muss sie gemeinsam berücksichtigen.
- Bei der aktuellen Dateiverwaltung liegen Blobs in IndexedDB, während Ideen und Artefakte nur Referenzen in `localStorage` halten.
- Das Agentenschema enthält Legacy- und Handover-Informationen; ihr Umfang und ihre Rückwärtskompatibilität müssen vor einer Bereinigung geklärt werden.
