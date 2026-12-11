# UX-Spezifikation

**Stand:** 11. Dezember 2026  
**Status:** Zielbild; Layoutdetails sind Vorschläge zur Prüfung.

## Navigation

- **Dashboard** – offene Arbeit, zuletzt geänderte Records und Einstiege in die vier Stufen.
- **Repository** – stufenübergreifende Suche und Filter auf Ideen, Master Contents, Content Artifacts und Publikationen.
- **Workflow** – Ideenbank, Themenwerkstatt, Content Studio, Publikation.
- **Ressourcen** – Event Sammler, Asset Library.
- **Einstellungen** – Brand Profiles, Themenfelder, Agenten, globale technische Einstellungen.

Das Menü soll nicht mit Agentennamen um die Rolle einer Prozessnavigation konkurrieren. Agenten bleiben über die jeweilige Arbeitsbereichssteuerung erreichbar.

## Listen- und Repository-Ansichten

Jede Stufe öffnet zunächst eine Liste relevanter Records. Die Liste ist eine gespeicherte oder fest definierte Sicht auf das zentrale Repository, kein eigener Datenbestand. Sie soll bieten:

- Volltextsuche über Titel, Kernaussage, Inhalte und Quellenmetadaten.
- Filter nach Themenfeld, Brand Profile, Objektstatus und Erstellungs-/Änderungsdatum.
- Sortierung nach Aktualität, Erstellungsdatum und Titel.
- Eine aussagekräftige Vorschau des stufenspezifischen aktuellen Ergebnisses.
- Erstellen und Öffnen von Records, ohne Kopieren zwischen Stufen.

Repository-Ansicht und Stufenlisten müssen die Beziehungen eines Eintrags sichtbar machen (Ursprungsidee, Ausarbeitungen, Artefakte, Publikationen). Eine Kanban-Ansicht ist ein späterer Ausbau.

## Workspace

Der Workspace besteht grundsätzlich aus drei Bereichen:

1. **Links:** Hauptnavigation und optional die Liste der Records dieser Stufe.
2. **Mitte:** Chatdialog mit der zuständigen Agentenfunktion.
3. **Rechts:** aktuell gespeichertes, editierbares strukturiertes Ergebnis.

Chat und Ergebnis sind getrennt und über Record-ID sowie Version verknüpft. Nutzeränderungen am Ergebnis sind beim nächsten Agentenschritt als aktueller Stand verfügbar. Spaltenbreiten sollen anpassbar sein. Auf mobilen und schmalen Displays werden Chat und Ergebnis zwischen Ansichten umgeschaltet, statt unlesbar nebeneinander zu stehen.

### Stufenspezifische Ergebnisbereiche

| Stufe | Dauerhaft sichtbares Ergebnis |
|---|---|
| Ideenbank | Arbeitstitel, Originaleingabe, Kerngedanke, Themenfelder, kurze Bewertung/Potenzial, Quellen und Assets |
| Themenwerkstatt | Brand Profile, Kontext, zentrale Aussage/These, eigener Standpunkt, Argumentation, Gegenperspektiven, Schlussfolgerung, Quellen/Belege, offene Fragen |
| Content Studio | Profil, Kanal, Format, Zielgruppe, live aktualisierte Textvorschau, Assets und Versionsverlauf |
| Publikation | freigegebene Textvorschau, Kanal/Konto, Termin, Freigabe- und Publikationsstatus, URL und Assets |

## Interaktion je Stufe

### Ideenbank

Der Einstieg bleibt ein schnelles Eingabefeld für Text oder Link sowie optionale Datei-/Bild-/Audioeingabe. Ein kurzer Vorschlag kann Titel, Kerngedanke, Themenfeld und Potenzial strukturieren. Nutzer können direkt speichern, ändern oder zurückgehen. Profilzuordnung ist optional; tiefe Recherche und lange Ausarbeitung gehören nicht in diesen Capture-Schritt.

### Themenwerkstatt

Die erste Ansicht lädt die ausgewählte Idee, bietet Profilwahl und einen dialogischen Arbeitsmodus. Strukturierte Felder bleiben editierbar. Der Agent kennzeichnet Behauptungen, die Recherche brauchen, und Quellen mit Herkunft. Der Nutzer kann eine Idee zu mehreren Master-Content-Ausarbeitungen entwickeln.

### Content Studio

Nutzer wählen ein Master Content, Profil, Kanal und Format. Die aktuelle Fassung bleibt neben dem Chat sichtbar und wird bei Änderungen aktualisiert. Inhaltliche Änderungen werden kenntlich gemacht; Rücksprung zur Themenwerkstatt bleibt verfügbar. Mehrere Artefakte können vom selben Master Content abgeleitet werden.

### Publikation

Ein Artefakt kann für mehrere Veröffentlichungen eingeplant werden. Freigabe, Termin und tatsächliche Veröffentlichung sind einzelne Publikationsdaten. Die aktuelle Phase verwaltet diese Daten intern und veröffentlicht nicht extern.

## Assistierte und automatische Vorschläge

Der Modus wird pro Arbeitsbereich sichtbar gewählt. Bei automatischen Vorschlägen sieht der Nutzer Ergebnis, Änderungen und verwendete Quellen, bevor er sie übernimmt. Verwerfen darf bestehende Inhalte nicht löschen. Keine Automatisierung überspringt Zustimmung, Freigabe oder Publikationsschritte.

## Barrierefreiheit und Erhalt bestehender Muster

Vorhandene responsive Sidebar, hell/dunkel Darstellung, Tastaturbedienung und Komponentenstile sind zu prüfen und wo passend weiterzuverwenden. Der aktuelle Capture-Flow ist eine gute Grundlage für die niedrigschwellige Ideenaufnahme; aktuelle Modals und Detailpaneele sind auf die Workspace-Aufteilung hin zu evaluieren.
