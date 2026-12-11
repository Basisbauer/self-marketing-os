# Self-Marketing OS – Arbeitsgrundlage für Codex

Die Produktentscheidungen und Reihenfolge sind bestätigt. Phase 0, Phase 1 und Phase 2 sind abgeschlossen. Phase 2 hat einen erfolgreichen Produktionsbuild; der interaktive Browser-Smoke-Test war in der Codex-Ausführung wegen fehlender Portfreigabe nicht möglich. Phase 3 hat noch nicht begonnen. Vor jeder Anwendungscodeänderung zuerst die maßgebliche Projektdokumentation lesen:

- [Produktspezifikation](docs/PRODUCT_SPEC.md)
- [Architektur](docs/ARCHITECTURE.md)
- [Datenmodell](docs/DATA_MODEL.md)
- [UX-Spezifikation](docs/UX_SPEC.md)
- [Entwicklungsplan](docs/DEVELOPMENT_PLAN.md)
- [Entscheidungsprotokoll](docs/DECISION_LOG.md)
- [Lokale Datensicherung und Wiederherstellung](docs/LOCAL_DATA_BACKUP.md)
- [Versionsverwaltung](docs/VERSION_CONTROL.md)

Die Dokumentation unterscheidet verbindliche Anforderungen von Vorschlägen und offenen Entscheidungen. Offene Produktentscheidungen nicht eigenmächtig als festgelegt behandeln.

## Arbeitsregeln

- Die Anwendung wird um ein zentrales Repository und den Lifecycle Ideenbank → Themenwerkstatt → Content Studio → Publikation ausgerichtet.
- Innerhalb des Idea Workspace bleibt der gesamte Lifecycle sichtbar; Nutzer navigieren direkt zu allen verknüpften Master Contents, Content Artifacts und Publications.
- Bestehende, geeignete Komponenten, Profile, Themenfelder, Daten und Designprinzipien erhalten und schrittweise migrieren.
- Vor Persistenz- oder Schemaänderungen Speicherorte und bestehende Daten berücksichtigen; keine stillschweigende Datenlöschung oder verlustbehaftete Migration.
- Vor einer Datenmigration den Bestand über **Einstellungen → Datensicherung** exportieren. Der Nutzer bestätigt, dass das persönliche Backup außerhalb des Repositories gesichert ist. Auf den separaten manuellen Safari-Restore-Test wurde ausdrücklich verzichtet; dieses Risiko ist akzeptiert und in `docs/LOCAL_DATA_BACKUP.md` dokumentiert.
- Ideen bleiben in der Ideenbank sichtbar. Mehrere Master Contents pro Idee sind erlaubt; jeder hat genau ein primäres Brand Profile. Titel, Profil und zentrale Aussage sind die wenigen Kernfelder; weitere Abschnitte optional.
- Content Artifacts übernehmen das Profil ihres Master Contents. Ein Profilwechsel erfordert eine inhaltliche Prüfung in der Themenwerkstatt.
- Quellen und Assets sind global referenzierbar. Vorhandene lokale Binärspeicherung kann weiterverwendet werden.
- Agentenprofile enthalten keine redundanten Markeninhalte und definieren nicht den Workflow oder das zentrale Datenmodell.
- Erste echte KI-Anbindung ist Phase 4; Provider, Modell und Architektur sind einem separaten Auftrag vorbehalten.
- Phasen in `docs/DEVELOPMENT_PLAN.md` strikt einhalten. Phase 3 nicht ohne gesonderten Startauftrag beginnen.
- Git-Commits und Pushes führt der Nutzer manuell durch. Keine Umgehung der `.git`-Schreibbeschränkung; nach jeder Phase konkrete Terminalbefehle nennen.
- `docs/agent-configuration.md` beschreibt den Bestand und ist kein Zielbild für das spätere Agentenmodell.
