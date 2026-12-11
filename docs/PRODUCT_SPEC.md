# Self-Marketing OS – Produktspezifikation

**Stand:** 11. Dezember 2026  
**Status:** Zielbild und Produktentscheidungen bestätigt; Phase 0, Phase 1 und Phase 2 sind abgeschlossen. Phase 3 hat noch nicht begonnen.

## Produktvision

Self-Marketing OS ist ein zentrales, persistentes Repository zur Entwicklung von Ideen bis zu publizierten Inhalten. Ein durchgängiger Workspace führt von der Ideenbank über Themenwerkstatt und Content Studio bis zur Publikationsverwaltung. Agenten helfen innerhalb dieser Arbeitsbereiche; die Daten und ihre Beziehungen bleiben Eigentum des Repositories.

Die Anwendung unterstützt Personal und Corporate Brand Profiles, globale Themen, Quellen und Assets. Nutzer können assistiert arbeiten oder strukturierte Agentenvorschläge prüfen und übernehmen. Veröffentlichungen erfolgen in der zunächst geplanten Publikationsphase nicht automatisch.

## Bestätigte Produktentscheidungen

- Ideen bleiben unabhängig vom Entwicklungsstand in der Ideenbank sichtbar. Filter können Ideen ohne weitere Ausarbeitung anzeigen.
- Eine Idee kann mehrere Master Contents besitzen. Jeder Master Content hat genau ein primäres Brand Profile.
- Ein Master Content benötigt nur Titel, Brand Profile und zentrale Aussage. Weitere Inhalte sind optionale, flexibel ergänzbare Abschnitte. Unvollständige Entwürfe sind jederzeit speicherbar.
- Unterschiedliche persönliche oder unternehmensbezogene Perspektiven entstehen als separate Master Contents derselben Idee.
- Das Content Studio übernimmt das Brand Profile des Master Contents. Ein Profilwechsel erfordert eine erneute inhaltliche Prüfung in der Themenwerkstatt.
- Freigaben und Stufenübergänge sind einfache Nutzerentscheidungen, keine komplexen Freigabeworkflows.
- Publikationsmetadaten beschränken sich zunächst auf Brand Profile, Kanal, Publikationskonto, Veröffentlichungsdatum, Status und URL.
- Quellen sind eigenständige, global referenzierbare Objekte. Assets werden global verwaltet; vorhandene lokale Binärspeicherung kann weiterverwendet werden.
- Persistenz wird über austauschbare Schnittstellen abstrahiert. Ein späterer zentraler Datenspeicher und geräteübergreifende Nutzung müssen möglich bleiben.
- Agentenprofile enthalten Name, Beschreibung, Icon, Status, Instructions und Zugriff auf globale Ressourcen. Technische Einstellungen werden möglichst zentral gepflegt.
- Alle bestehenden Nutzerdaten werden erhalten. Bestehende unfertige Inhalte werden nicht automatisch als fertige Master Contents interpretiert.

## Prozessstufen

### 1. Ideenbank – „Worüber könnte ich schreiben?“

Spontane Gedanken, Beobachtungen, Erlebnisse, Links, Bilder, Dokumente und Spracheingaben werden mit wenigen Schritten festgehalten. Der Agent interpretiert und bewertet die Idee knapp, schlägt Titel, Kerngedanke und Themenfelder vor und weist auf mögliche Verbindungen hin. Die ursprüngliche Eingabe bleibt erhalten. Umfangreiche Recherche und fertige Texte gehören nicht in diesen Capture-Schritt.

**Ergebnis:** Idea Record mit Originaleingabe, Arbeitstitel, Kerngedanke, optionaler Bewertung, Themen- und Quellen-/Asset-Referenzen sowie Erstellungs- und Änderungsdatum.

### 2. Themenwerkstatt – „Was möchte ich zu diesem Thema tatsächlich sagen?“

Nutzer und Agent entwickeln eine klare, profilspezifische Aussage. Der Agent ist kritischer Sparringspartner und unterstützt These, Standpunkt, Argumentation, Gegenperspektiven, Recherche und Faktenprüfung. Er berücksichtigt das gewählte Brand Profile und seine bestehenden Points of View und weist Übereinstimmungen oder Widersprüche aus.

**Ergebnis:** Master Content mit drei Pflichtfeldern: Titel, genau einem primären Brand Profile und zentraler Aussage. Alle weiteren Abschnitte wie Kontext, Standpunkt, Argumente, Belege, Gegenperspektiven, Schlussfolgerung und offene Fragen sind optional. Der Master Content ist kanalneutral und darf unfertig gespeichert werden.

### 3. Content Studio – „Wie kommuniziere ich diese Aussage bestmöglich?“

Das Studio formt den Master Content anhand von Tonalität, Editorial Guidelines, Referenztexten, Format, Kanal, Zielgruppe und Assets in ein Content Artifact. Das Brand Profile wird vom Master Content übernommen. Bei gewünschtem Profilwechsel wird die Arbeit zur inhaltlichen Prüfung in die Themenwerkstatt zurückgeführt; das Studio ändert keine Perspektive unbemerkt.

Aus einem Master Content können mehrere Artefakte entstehen. Eine Idee mit mehreren Master Contents kann dadurch mehrere Perspektiven und Textreihen tragen.

### 4. Publikation – „Wann und wo wird der Content veröffentlicht?“

Publikationsdatensätze verwalten Brand Profile, Kanal, Publikationskonto, Veröffentlichungsdatum, einfachen Status und URL. Ein Artefakt kann mehrere Publikationen erhalten. Externes Publishing und ein komplexer Freigabeworkflow sind nicht Teil dieser frühen Umsetzung.

## Durchgängiger Idea Workspace

Im Workspace einer Idee bleibt der gesamte Lifecycle ständig sichtbar. Der Nutzer navigiert von dort direkt zu Ideenaufnahme, beliebigen Master Contents, Content-Artefakten und Publikationen, ohne zur Listenansicht zurückkehren zu müssen. Mehrere Ergebnisse pro Stufe werden als getrennte, verknüpfte Einträge angezeigt.

Chatdialog und strukturiertes Arbeitsergebnis bleiben getrennt, aber direkt verbunden. Nutzeränderungen sind unmittelbar im Ergebnisbereich möglich. Spätere Agentenänderungen erscheinen ebenfalls dort, mit nachvollziehbarer Speicherung.

## Erste KI-Anbindung (Phase 4)

Der erste vollständige KI-Anwendungsfall gehört zur Ideenbank:

1. Nutzer äußert eine Idee.
2. Agent interpretiert und bewertet sie.
3. Strukturiertes Ergebnis erscheint neben dem Chat.
4. Nutzer diskutiert und korrigiert die Interpretation.
5. Ergebnis wird aktualisiert.
6. Idee und Dialog werden dauerhaft gespeichert.
7. Idee lässt sich später öffnen und weiterbearbeiten.

Diese Interaktion bildet die technische Grundlage für weitere Stufen. Provider, Modell und KI-Architektur werden in einem separaten Auftrag ausgewählt. Phase 1 bis 3 kommen ohne echte KI-Anbindung aus.

## Umfang und Abgrenzung

Der Bereich **Einstellungen → Datensicherung** exportiert App-localStorage und App-IndexedDB als eine portable Datei einschließlich Binärdateien und Beziehungen. Eine validierte Datei kann nach expliziter Bestätigung wiederhergestellt werden; davor wird der aktuelle Bestand gesichert. Erkennbare Zugangsdaten und API-Keys werden ausgelassen.

Das Produktbild und die übrigen hier aufgeführten Entscheidungen sind bestätigt. Phase 0 umfasste Versionsverwaltung, eine nutzbare Sicherungs- und Wiederherstellungsfunktion sowie Migrationsvorbereitung. Der Nutzer bestätigt die externe Sicherung der tatsächlichen Nutzerdaten und akzeptiert ausdrücklich, auf den zusätzlichen Restore-Test in einem separaten Safari-Profil zu verzichten. Phase 1 und Phase 2 sind abgeschlossen. Phase 2 stellt Repository-Ansicht und gemeinsamen Idea Workspace bereit; die bestehenden Safari-Daten wurden dabei nicht migriert. Phase 3 ist noch nicht begonnen. Konkrete Provider-, Modell- und Architekturwahl für KI bleiben dem separaten Auftrag vorbehalten.
