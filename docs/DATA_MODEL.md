# Datenmodell

**Stand:** 11. Dezember 2026  
**Status:** Konkreter Vorschlag; vor Umsetzung mit Bestandsdaten und offenen Entscheidungen abgleichen.

## Beziehungen

```mermaid
erDiagram
  IDEA ||--o{ MASTER_CONTENT : develops_into
  MASTER_CONTENT ||--o{ CONTENT_ARTIFACT : expressed_as
  CONTENT_ARTIFACT ||--o{ PUBLICATION : scheduled_as
  IDEA ||--o{ CONVERSATION : discusses
  MASTER_CONTENT ||--o{ CONVERSATION : discusses
  CONTENT_ARTIFACT ||--o{ CONVERSATION : discusses
  BRAND_PROFILE ||--o{ MASTER_CONTENT : informs
  BRAND_PROFILE ||--o{ CONTENT_ARTIFACT : shapes
  TOPIC ||--o{ IDEA_TOPIC : classifies
  IDEA ||--o{ IDEA_TOPIC : has
```

Alle Hauptobjekte erhalten stabile, nicht aus Titeln abgeleitete IDs. Beziehungen speichern IDs; gelöschte oder archivierte Referenzen dürfen die übrige Historie nicht unlesbar machen.

## Vorgeschlagene Entitäten

| Entität | Wesentliche Felder | Beziehung und Zweck |
|---|---|---|
| `Idea` | `id`, `title`, `originalInput`, `coreIdea`, `assessment`, `potential`, `createdAt`, `updatedAt`, `status`, optionale `primaryProfileId` | Ursprünglicher Gedanke und Quellen; bleibt über alle Stufen erhalten |
| `MasterContent` | `id`, `ideaId`, `title`, `profileId`, `profileVersionId`, `context`, `thesis`, `standpoint`, `arguments[]`, `evidence[]`, `counterperspectives[]`, `conclusion`, `openQuestions[]`, `status`, `version` | Eine Idee kann mehrere unabhängige oder alternative inhaltliche Ausarbeitungen besitzen |
| `ContentArtifact` | `id`, `masterContentId`, `profileId`, `profileVersionId`, `channel`, `format`, `audience`, `title`, `body`, `status`, `variantOf`, `createdAt`, `updatedAt` | Ein Master Content kann mehrere kanal- oder formatbezogene Artefakte hervorbringen |
| `Publication` | `id`, `contentArtifactId`, `profileId`, `channel`, `accountRef`, `plannedAt`, `approvalStatus`, `publicationStatus`, `publishedAt`, `url`, `assetRefs[]` | Ein Artefakt kann mehrere geplante oder erfolgte Veröffentlichungen haben |
| `Conversation` | `id`, `ownerType`, `ownerId`, `stage`, `createdAt`, `updatedAt`, `messages[]` oder Message-Referenzen | Chatdialog bleibt dem fachlichen Objekt und der Stufe zugeordnet |
| `RecordVersion` | `id`, `ownerType`, `ownerId`, `versionNumber`, `createdAt`, `author`, `changeSummary`, `snapshot` | Wiederherstellbare Fassungen strukturierter Ergebnisse |
| `Topic` | `id`, `name`, `description`, `status`, `createdAt`, `updatedAt` | Globale Taxonomie; Beziehungen als IDs statt freier Namensduplikate |
| `Asset` | `id`, `name`, `mediaType`, `kind`, `storageRef`, `metadata`, `createdAt`, `updatedAt`, `sourceRef` | Globale Metadaten und Ablagereferenz für Bild, Dokument, Video, Audio, Link oder Quelle |
| `BrandProfile` | bestehende Identitäts-, Werte-, Positionierungs-, Strategie-, Tone-of-Voice-, Guidelines-, POV- und Referenzdaten plus IDs/Versionen | Globale Quelle für persönliche und Corporate Profiles; keine Kopie in Agenten |
| `AgentProfile` | `id`, `name`, `description`, `icon`, `status`, `instructions`, `contextPolicy`, optionale technische Overrides | Funktionsbeschreibung und begrenzte Kontextfreigabe pro Arbeitsbereich |

## Gemeinsame Felder und Referenzen

Hauptobjekte führen `createdAt` und `updatedAt`; sofern hilfreich zusätzlich `createdBy`/`updatedBy`. Quellen werden als eigene Referenzen mit URL, Titel, Herausgeber, Veröffentlichungsdatum, Abrufdatum und Belegnotiz modelliert oder zunächst als standardisierte `SourceReference` gespeichert. Assets werden per `assetId`, Themen per `topicId`, Profile per `profileId` und Ursprünge über typisierte `artifactRefs` verbunden.

Profilbezug sollte nach Möglichkeit sowohl die stabile Profil-ID als auch die beim Erarbeiten verwendete Profilversion referenzieren. So ist erkennbar, welche Markenbasis eine These oder ein Text verwendet hat. Der genaue Snapshot-Umfang ist noch offen.

## Statusmodelle (Vorschlag)

Statuswerte gelten pro Objekt, nicht als einziger globaler Ideenstatus:

- `Idea`: `captured`, `in_review`, `archived`.
- `MasterContent`: `draft`, `in_progress`, `ready`, `archived`.
- `ContentArtifact`: bestehende Werte `Entwurf`, `In Bearbeitung`, `Freigegeben`, `Archiviert` können zunächst erhalten und später konsistent normalisiert werden.
- `Publication.approvalStatus`: `not_required`, `pending`, `approved`, `rejected`.
- `Publication.publicationStatus`: `planned`, `scheduled`, `published`, `cancelled`, `failed`.

Übergänge der Workflow-Ansichten ergeben sich aus dem Vorhandensein und Status verknüpfter Objekte: Eine Idee kann in der Ideenbank sichtbar bleiben, während eine oder mehrere Master-Content-Ausarbeitungen in Arbeit sind und Artefakte zur Freigabe stehen.

## Versionierung und Dialoge

Jede inhaltlich relevante Änderung am Master Content und Content Artifact soll eine nachvollziehbare Revision ermöglichen; Chatnachrichten selbst ersetzen keine fachliche Version. Versionen verweisen auf Urheber, Zeit, Änderungshinweis und einen wiederherstellbaren Snapshot. Konfigurationsversionen für Brand Profiles und Agenten bleiben von Content-Versionen getrennt.

## Migration und Rückwärtskompatibilität

Vor einer Migration müssen aktuelle lokale Schlüssel und Schema-Versionen dokumentiert und exportierbar sein. Bestehende `Idea`-Records werden ohne Verlust ihrer IDs, Originaltexte, Themen, Links, Dateien, Notizen und Profileinstellungen übernommen. Der bestehende Status `Übergeben` ist ein Migrationssignal für die Themenwerkstatt, kein Ersatz für einen neuen Master Content. Bestehende `ContentArtifact`-Objekte behalten IDs, Texte, Metadaten, Profilversionsbezüge und `variantOf`; ihre Quellen werden nach Möglichkeit einem neuen Master Content zugeordnet oder als nachvollziehbare Legacy-Quelle markiert.

`self-marketing-files` und Konfigurationsspeicher sind separat zu berücksichtigen. Keine Migration darf lokale Binärdaten, Konfigurationsversionen oder Export-/Importfähigkeit stillschweigend verwerfen. Ein persistenter Migrationsstatus und eine Wiederherstellungsstrategie sind vor dem Implementierungsstart festzulegen.
