# Agent Configuration

> **Bestandsdokumentation:** Dieser Text beschreibt die vorhandene Agentenkonfiguration und gespeicherten Weiterverarbeitungen. Das bestätigte Zielmodell ist schlanker: Agentenprofile enthalten Name, Beschreibung, Icon, Status, Instructions und Zugriff auf globale Ressourcen. Alte Handover-, I/O- und technische Felder werden bei der späteren Migration erhalten und erst nach gesicherter Übernahme reduziert. Siehe [ARCHITECTURE.md](ARCHITECTURE.md) und [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md).

Im Arbeitsbereich öffnet **Agent-Profil** die vier Reiter **Allgemein**, **Anweisungen**, **Kontext & Wissenszugriff** und **Erweitert**. Der bestehende Profildialog, die Agentenliste und die gemeinsame lokale Speicherung bleiben die Grundlage. Versionen entstehen beim Speichern und sind unter **Allgemein** abrufbar.

## Anweisungen und Migration

Ältere Konfigurationen werden beim Laden oder Import in Schema 5 überführt. Purpose, Aufgaben, Verhalten sowie die fachlichen Input- und Output-Beschreibungen werden mit ihren bisherigen Bezeichnungen in **Agent Instructions** übernommen. Ein bereits vorhandener Prompt bleibt auch dann erhalten, wenn er bewusst geleert wurde. Historische Agententypen, technische Schnittstellendaten und frühere Übergabekonfigurationen bleiben für Versionen und JSON-Exporte gespeichert.

Brand Profiles bleiben in der Brand Foundation. **Profilzugriff** ist standardmäßig ausgeschaltet. Erst die aktivierte Checkbox und ein ausgewähltes aktives Profil geben dem Agenten Zugriff auf dieses eine Profil. Frühere Profillisten und Standardprofile erteilen keine automatische Freigabe. Die Rechte für einzelne Bereiche der Brand Foundation greifen innerhalb des freigegebenen Profils. Die manuelle Wahl eines Absenders für ein Content-Artefakt betrifft weiterhin dessen Metadaten.

Agenten erben globale Modell- und Toolstandards. Unter **Erweitert** lassen sich individuelle Abweichungen hinterlegen. Globale Toolstandards stehen unter **Einstellungen → Versionen & JSON**. Werkzeuge und KI-Anbieter sind derzeit nicht verbunden.

## Weiterverarbeiten

Ideen und Content-Artefakte können über **Weiterverarbeiten** als Ausgangsergebnisse für einen lokalen Entwurf ausgewählt werden. Die Auswahl der Ziele wird aus den anderen aktiven Agenten gebildet. Kontext, Quellen und lokale Assets werden nach den Freigaben des Zielagenten angeboten und ausdrücklich ausgewählt. Originale bleiben erhalten. Entwürfe speichern Verweise auf Arbeitsergebnisse, Assets und den Zielagenten sowie den Arbeitsauftrag.

Gespeicherte Weiterverarbeitungen sind über das Posteingangssymbol auf dem Dashboard und in den beteiligten Arbeitsbereichen erreichbar. Die Oberfläche speichert Entwürfe zur späteren Verarbeitung. Automatische Agentenausführung, externe Integrationen und eine globale Asset-Bibliothek sind weiterhin künftige Ausbauschritte.

## Prüfung

TypeScript-Prüfung und Produktionsbuild. Modelltests für Anweisungsmigration, Profilfreigaben, JSON-Rundlauf, Werkzeugvererbung und die Rechteprüfung bei der Weiterverarbeitung. Im Browser wurden die vier Reiter, das Sperren und Entsperren der Profilauswahl sowie ein nach Neuladen verfügbarer Entwurf mit zwei Originalreferenzen und einer freigegebenen Quelle geprüft.
