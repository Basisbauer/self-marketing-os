# Self-Marketing OS – Arbeitsgrundlage für Codex

Vor Änderungen an der Anwendung zuerst die maßgebliche Projektdokumentation lesen:

- [Produktspezifikation](docs/PRODUCT_SPEC.md)
- [Architektur](docs/ARCHITECTURE.md)
- [Datenmodell](docs/DATA_MODEL.md)
- [UX-Spezifikation](docs/UX_SPEC.md)
- [Entwicklungsplan](docs/DEVELOPMENT_PLAN.md)
- [Entscheidungsprotokoll](docs/DECISION_LOG.md)

Die Dokumentation unterscheidet verbindliche Anforderungen von Vorschlägen und offenen Entscheidungen. Offene Produktentscheidungen nicht eigenmächtig als festgelegt behandeln.

## Arbeitsregeln

- Die Anwendung wird um ein zentrales Repository und den Lifecycle Ideenbank → Themenwerkstatt → Content Studio → Publikation ausgerichtet.
- Bestehende, geeignete Komponenten, Profile, Themenfelder, Daten und Designprinzipien erhalten und schrittweise migrieren.
- Vor Persistenz- oder Schemaänderungen Speicherorte und bestehende Daten berücksichtigen; keine stillschweigende Datenlöschung oder verlustbehaftete Migration.
- Agentenprofile enthalten keine redundanten Markeninhalte und definieren nicht den Workflow oder das zentrale Datenmodell.
- KI-Ausführung, externe Datenbank und Publishing-Integration sind nicht automatisch Teil eines Auftrags; hier zuerst vorhandene Freigabe und Projektumfang beachten.
- Ein grundlegendes Refactoring beginnt erst nach ausdrücklicher Freigabe der Spezifikation und des Plans.
- `docs/agent-configuration.md` bleibt eine Beschreibung des vorhandenen Konfigurationsstands und ist zusammen mit den Zielarchitekturdokumenten zu lesen.
