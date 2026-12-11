# Self-Marketing OS – Produktspezifikation

**Stand:** 11. Dezember 2026  
**Status:** Zielbild und Anforderungen; noch keine Freigabe für grundlegende Implementierungsänderungen.

## Produktvision

Self-Marketing OS ist ein repository-basiertes Arbeitswerkzeug, das Ideen über eine nachvollziehbare Entwicklung zu publizierbaren Inhalten führt. Es unterstützt persönliche und unternehmensbezogene Kommunikation. Ideen und ihre Arbeitsergebnisse stehen im Zentrum; Agenten unterstützen einzelne Arbeitsschritte.

Die Anwendung verbindet ein zentrales Repository, einen vierstufigen Content-Prozess, dialogbasierte KI-Unterstützung, persistente strukturierte Ergebnisse sowie global gepflegte Brand Profiles, Themenfelder und Assets. KI-Ausführung und Publishing-Integrationen sind im aktuellen Auftrag ausdrücklich nicht umzusetzen.

## Nutzer und zentrale Nutzung

Der Nutzer kann einen spontanen Gedanken möglichst schnell erfassen, eine Idee inhaltlich schärfen, aus einer fundierten Kernaussage kanalbezogene Texte entwickeln und fertige Artefakte für eine spätere Veröffentlichung verwalten. Er entscheidet über die Übergänge zwischen Stufen und kann zu früheren Arbeitsschritten zurückkehren.

Eine Idee bleibt über ihren gesamten Lebenszyklus dasselbe Ursprungsobjekt. Mehrere Master-Content-Ausarbeitungen, Textvarianten und Publikationsvorgänge können parallel mit ihr verknüpft sein.

## Prozessstufen

### 1. Ideenbank

**Leitfrage:** Worüber könnte ich schreiben?

Erfassung von Gedanken, Beobachtungen, Erfahrungen, Links, Bildern, Dokumenten und Spracheingaben. Ein künftiger Ideen-Agent kann Eingaben interpretieren, einen Arbeitstitel und Kerngedanken vorschlagen, Themenfelder empfehlen, ähnliche Ideen erkennen und knapp das Potenzial einschätzen. Die Eingabe bleibt unverändert erhalten. Auch unfertige oder widersprüchliche Gedanken dürfen gespeichert werden. Profilzuordnung bleibt optional.

**Ergebnis:** Idea Record mit Originaleingabe, Arbeitstitel, Kerngedanke, Themenfeldern, kurzer Bewertung, Quellen- und Asset-Referenzen sowie optionaler Brand-Profile-Zuordnung.

### 2. Themenwerkstatt

**Leitfrage:** Was möchte ich zu diesem Thema tatsächlich sagen?

Der Nutzer entwickelt mit einem kritischen Sparringspartner eine These, einen Standpunkt und eine nachvollziehbare Argumentation. Recherche und Quellenprüfung können Kontext liefern. Der Agent berücksichtigt das ausgewählte Brand Profile inhaltlich und strategisch: Identität, Werte, Positionierung, Portfolio, Themenstrategie, Points of View und vorhandenes Wissen. Tonalität und Kanalgestaltung sind hier nachrangig.

**Ergebnis:** Kanalneutraler Master Content mit zentraler Aussage, Standpunkt, Argumentation, Belegen, Gegenperspektiven, Schlussfolgerung, Quellen, offenen Fragen und Versionshistorie. Er ist noch kein fertiger Social-Post oder Artikel.

### 3. Content Studio

**Leitfrage:** Wie kommuniziere ich diese Aussage bestmöglich?

Ein Master Content wird für ein konkretes Brand Profile, einen Kanal, ein Format und eine Zielgruppe redaktionell ausgearbeitet. Tonalität, Editorial Guidelines, Textreferenzen und Assets fließen ein. Der Agent ändert die inhaltliche Position nicht stillschweigend; erforderliche inhaltliche Änderungen werden markiert und können in die Themenwerkstatt zurückgeführt werden.

**Ergebnis:** Ein oder mehrere publizierbare Content Artifacts, zum Beispiel LinkedIn-Post, Fachartikel, Website-Beitrag, Newsletter oder Kommentar. Unterschiedliche Markenpositionen werden als getrennte Master-Content-Varianten abgebildet.

### 4. Publikation

**Leitfrage:** Wann und wo wird der Content veröffentlicht?

Verwaltung von Artefakt, Brand Profile, Kanal, Publikationskonto, geplantem Datum, Freigabe- und Publikationsstatus, tatsächlichem Veröffentlichungsdatum, URL und Assets. Ein Redaktionskalender ist ein späterer Ausbau. Externe Veröffentlichung wird in der aktuellen Entwicklungsphase nicht umgesetzt.

## Arbeitsweisen

- **Assistiert:** Nutzer und Agent entwickeln das Ergebnis dialogbasiert und fortlaufend.
- **Automatischer Vorschlag:** Agent erstellt einen strukturierten Vorschlag für die aktuelle Stufe; der Nutzer prüft, bearbeitet, übernimmt oder verwirft ihn.
- Automatisierung ist keine automatische Veröffentlichung.
- KI-Ausführung erfolgt in einer späteren Phase; die aktuelle Dokumentation beschreibt die Produktanforderung, nicht eine bereits verfügbare Funktion.

## Querschnittsfunktionen

- Zentrales Repository mit Suche, Filtern, Sortierung, Vorschau, Themenfeldern, Profilen, Status und Änderungsdaten.
- Brand Profiles, Themenfelder, Assets und Wissen werden global gepflegt und über IDs referenziert.
- Chatverläufe und strukturierte Ergebnisse bleiben getrennt, aber miteinander verknüpft.
- Quellen, Assets, Herkunft, Versionen, Zeitstempel und Beziehungen bleiben nachvollziehbar.
- Persönliche und unternehmensbezogene Profile dürfen nicht ungewollt vermischt werden.
- Event Sammler bleibt ein ergänzender Bereich; Event-Erkenntnisse können als neue Ideen ins Repository übernommen werden.

## Umfang dieser Spezifikation

Festgelegt sind die vier Stufen, ihre Leitfragen und Ergebnisarten, der zentrale Repository-Ansatz, die Nutzerentscheidung über Übergänge, globale Profile/Themen/Assets sowie die Trennung von Inhaltserarbeitung, redaktioneller Aufbereitung und Veröffentlichung.

Feldlisten, Statuswerte, konkrete Persistenzmigrationen, Versionierungsumfang, Listenfilter und Detailinteraktionen sind im Folgenden als Vorschläge dokumentiert. Sie sind vor der Implementierung anhand des Ist-Zustands und der offenen Entscheidungen zu bestätigen.
