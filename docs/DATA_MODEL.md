# Datenmodell und Migrationsanforderungen

**Stand:** 11. Dezember 2026  
**Status:** Produktentscheidungen bestätigt. Kern-Recordtypen, Repository-Verträge, lokaler Adapter und Migration in `src/domain/` sind umgesetzt; Phase 1 und Phase 2 sind abgeschlossen. Die tatsächlichen Browserdaten wurden in dieser Ausführung nicht migriert. Die neuen Domain-Ansichten verwenden die Domain-Repositories; bestehende App-Bereiche bleiben bis zu ihrer späteren Umstellung in Phase 3 bei ihren vorhandenen Speicherfacaden.

## Kernbeziehungen

```mermaid
erDiagram
  IDEA ||--o{ MASTER_CONTENT : develops
  MASTER_CONTENT ||--o{ CONTENT_ARTIFACT : shapes
  CONTENT_ARTIFACT ||--o{ PUBLICATION : scheduled_as
  IDEA ||--o{ CONVERSATION : has
  MASTER_CONTENT ||--o{ CONVERSATION : has
  CONTENT_ARTIFACT ||--o{ CONVERSATION : has
  BRAND_PROFILE ||--o{ MASTER_CONTENT : primary_profile
  SOURCE }o--o{ IDEA : supports
  SOURCE }o--o{ MASTER_CONTENT : supports
  ASSET }o--o{ IDEA : attached_to
```

Jedes Objekt hat eine stabile ID. Ein Idea Record bleibt erhalten und kann beliebig viele Master Contents besitzen. Jeder Master Content hat genau ein primäres Brand Profile. Ein Master Content kann mehrere Content Artifacts, ein Artifact mehrere Publications haben.

## Entitäten

| Entität | Pflichtfelder | Optionale bzw. gemeinsame Felder |
|---|---|---|
| `Idea` | `id`, `originalInput` oder entsprechender Originalinhalt | Titel, Kerngedanke, Bewertung, Themen-IDs, Quelle-/Asset-Referenzen, Zeitstempel, Archivierungs-/Arbeitsstatus |
| `MasterContent` | `id`, `ideaId`, `title`, `primaryBrandProfileId`, `centralStatement` | Kontext und frei erweiterbare Abschnitte, Quellen, Asset-Referenzen, Status, Revisionen, Zeitstempel |
| `ContentArtifact` | `id`, `masterContentId`, `brandProfileId`, `channel`, `format`, `body` | Titel, Status, Variantenbezug, Asset-/Quellenreferenzen, Profilversion und Zeitstempel |
| `Publication` | `id`, `contentArtifactId`, `brandProfileId`, `channel`, `account`, `publicationDate`, `status` | `url`, Zeitstempel |
| `Source` | `id` | URL oder Herkunftsreferenz, Titel, Autor/Herausgeber, Datum, Abrufzeit, Notiz/Beleg, Metadaten |
| `Asset` | `id`, `name`, `kind` | MIME-Type, Metadaten, `blobRef`/Speicherreferenz, Zeitstempel |
| `Conversation` / `Message` | stabile IDs, Owner-Referenz und Prozessstufe; Message-Text und Reihenfolge | Rolle, Zeitstempel, Agent-/Modellmetadaten soweit später erforderlich |
| `RecordVersion` | ID, Objektart/-ID, Versionsnummer, Snapshot | Änderungszeit und knappe Änderungsbeschreibung |
| `BrandProfile` | bestehende Profil-ID und Inhalte | Bestehende Profilversionen und Referenzen |
| `AgentProfile` | ID, Name, Beschreibung, Icon, Status, Instructions | Ressourcenfreigabe; keine duplizierten Brand-Inhalte |

Master-Content-Abschnitte sollen flexibel bleiben, beispielsweise `sections: [{id, label, content, position}]`. Fachlich bekannte Abschnitte wie Argumentation, Belege und Gegenperspektiven können in der UI angeboten werden, bleiben aber optional und dürfen unvollständiges Speichern nicht verhindern.

## Status und Übergänge

Ideen bleiben unabhängig von nachgelagerten Objekten in der Ideenbank sichtbar. Die Liste bietet Filter wie „ohne Master Content“; der Entwicklungsstand wird aus verknüpften Records bzw. deren eigenem Status abgeleitet und nicht als einziger globaler Ideenstatus gespeichert.

Stufenübergänge sind einfache Nutzerentscheidungen. Die Statuswerte sollen klein und je Entität geführt werden; die endgültigen Werte werden in Phase 1 festgelegt. Für Publications genügt ein einfacher Status, etwa geplant/veröffentlicht/abgebrochen. Es gibt keinen mehrstufigen Freigabeworkflow.

## Profilbindung

`MasterContent.primaryBrandProfileId` ist genau eine aktive Profilreferenz. Content Artifacts übernehmen dieses Profil. Für Nachvollziehbarkeit soll die verwendete Profilversion referenzierbar sein. Ein Profilwechsel im Content Studio wird nicht als einfacher Metadatenwechsel behandelt: Er erfordert Rückkehr in die Themenwerkstatt und eine inhaltliche Prüfung.

## Quellen, Assets und Dialoge

Quellen sind eigenständige globale Objekte, die von Idee, Master Content und Artefakten gemeinsam referenziert werden können. Assets sind ebenfalls global katalogisiert. Phase 1 kann vorhandene Binärdateien in IndexedDB belassen und im Domain Model nur ihre ID sowie Metadaten führen.

Chatdialoge und strukturierte Ergebnisse sind getrennte Records. Dialoge gehören zu einem Objekt und einer Stufe. Die jeweils letzte Nutzer- oder Agentenänderung wird direkt in das strukturierte Ergebnis übernommen und versioniert; ein Chattranskript allein gilt nicht als gesichertes Arbeitsergebnis.

## Bestand und verlustfreie Migration

Vorhandene Speicher:

- `localStorage`: `self-marketing-workspace-v2`, `self-marketing-dark`, `self-marketing-artifacts-v1`, `self-marketing-event-context-v1`, `self-marketing-rework-drafts-v1`.
- IndexedDB `self-marketing-configuration` / Store `configuration` / Key `workspace`: bestehende Konfigurationsbundle-Daten inkl. Profile-, Agenten- und Konfigurationsversionen.
- IndexedDB `self-marketing-files` / Store `files`: Binärdateien; ihre IDs werden aus den Ideenreferenzen benötigt.

Die Phase-0-Funktion **Einstellungen → Datensicherung** exportiert dynamisch alle App-Namespaced localStorage-Schlüssel und IndexedDB-Datenbanken. Sie speichert Datenbankschemata, Store-/Indexdefinitionen, Keys und Records und serialisiert `Blob`/`File`-Werte samt SHA-256-Prüfsumme. Sie ist ein Transport-/Wiederherstellungsformat für den aktuellen Bestand, kein neues fachliches Datenmodell oder Phase-1-Repository.

Die implementierte Projektion (`src/domain/migration.ts`) erhält alle vom Adapter gelesenen localStorage-Werte, das vorhandene Konfigurationsbundle und IndexedDB-Datei-Metadaten zusätzlich als Legacy-Payload. Die fachliche Projektion bewahrt bekannte Idea-, Artifact-, Brand Profile-, Agent-, Source-, Topic- und Asset-IDs. Datei-Bytes werden nicht kopiert oder verändert; `Asset.blobRef` zeigt auf den bisherigen Dateischlüssel. Es werden derzeit keine Conversations, Messages, Master Contents oder Publications erzeugt, da der Bestand dafür keine eigenständigen Records enthält. Insbesondere wird kein Master Content aus `Übergeben` oder einem Legacy-Artefakt abgeleitet.

Migration muss insbesondere erhalten:

- Jede Idea-ID, Originaltext, Titel, Themenfeld, Status, Notizen, Links, Zeitstempel, Datei-IDs und vorhandene Kontext-/Profilreferenzen.
- Alle Content-Artifact-IDs, Titel, Text, Kanal, Format, Status, Quellen-Snapshot, `variantOf`, Profil- und Profilversionsreferenzen.
- Konfigurationsbundles, Schema-/Versionshistorien, Referenzen, Agenten und Brand Profiles.
- Weiterverarbeitungsentwürfe und ihre Eingabe-, Kontext-, Quellen- und Asset-Referenzen.
- Alle IndexedDB-Dateien einschließlich ihrer ursprünglichen IDs und Metadaten.

Bestehender Ideenstatus `Übergeben` darf nicht automatisch ein Master Content erzeugen. Bestehende Content Artifacts, deren Quelle derzeit direkt eine Idee ist, bleiben als Legacy-Artefakt erhalten und werden nicht mit einem erfundenen Master Content verknüpft. Fehlende Beziehungen werden als Legacy/Ursprungshinweis dokumentiert, bis eine belastbare Zuordnung möglich ist.

## Phase-1-Migrationsschutz

Vor Migration wird über **Einstellungen → Datensicherung** ein vollständiger, wiederherstellbarer Export aller App-Stores angelegt. Der Migrationslauf muss schema-versioniert, wiederholbar oder transaktional und ohne Löschen der Quelle sein. Nach Übernahme werden Counts, IDs, Referenzintegrität und Binärdaten geprüft. Bei Abweichungen wird nicht auf den neuen Bestand umgeschaltet; Wiederherstellung aus dem Backup muss möglich sein.

Die lokale Migration ist ein expliziter Nutzeraufruf über Repository, nicht Teil des App-Starts. Sie schreibt atomar nur in den separaten Domain-Speicher und hinterlässt alle Legacy-Stores unverändert. Eine erneute Ausführung baut die Projektion mit denselben Record-IDs neu auf. Repository und Idea Workspace verwenden die Phase-1-Repository-Verträge. Bestehende Ideenbank- und Einstellungsbereiche verwenden bis Phase 3 weiterhin ihre bisherigen Speicherfacaden; Ideenänderungen im Workspace werden nach erfolgter Migration auch in der Domain-Projektion gespeichert.
