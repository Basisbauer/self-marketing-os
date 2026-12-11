# Versionsverwaltung und GitHub-Verbindung

**Stand:** 11. Dezember 2026

## Geplanter Repository-Umfang

Git soll Quellcode, Abhängigkeitssperre, Konfiguration ohne Geheimnisse und die Projektdokumentation sichern. Die `.gitignore` schließt Build-Artefakte, Abhängigkeiten, Zugangsdaten, Environment-Dateien, lokale Datenbanken, Browserdaten, Backups, Exporte sowie klar benannte persönliche und vertrauliche Datenordner aus.

Browserdaten liegen außerhalb des Projektordners und werden nicht durch Git oder `.gitignore` gesichert. Siehe [LOCAL_DATA_BACKUP.md](LOCAL_DATA_BACKUP.md).

## Einrichtungsstatus

Git ist lokal installiert, aber es gibt keine globale `user.name`- oder `user.email`-Konfiguration. Die gewünschte Commit-Identität wurde vom Nutzer bereitgestellt und soll ausschließlich lokal für dieses Projekt konfiguriert werden. GitHub CLI (`gh`) ist nicht installiert und es wurde keine GitHub-Anmeldung gefunden.

Der Nutzer hat `https://github.com/Basisbauer/self-marketing-os.git` als gewünschtes privates Remote benannt. Die Privacy-Einstellung des Repositories konnte mangels GitHub-Authentifizierung noch nicht geprüft werden. Der Projektordner ist durch die aktuelle Ausführungsumgebung für Schreibzugriffe auf `.git` gesperrt; `git init -b main` konnte deshalb nicht ausgeführt werden. Es gibt noch keinen initialen Commit, kein `origin` und keinen Branch `feature/repository-architecture`.

Die Vertraulichkeitsprüfung der Projektdateien ergab keine erkannten API-Schlüssel, Zugangsdaten, Environment-Dateien, Kundendaten oder vertraulichen Unternehmensinformationen. In `src/components/Sidebar.tsx` war der persönliche Vorname als UI-Platzhalter hinterlegt; die nicht-funktionale Anzeige wurde auf „Profil“ neutralisiert. Das Projekt enthält außerdem generische Beispieldatensätze.

Sobald Schreibzugriff auf `.git` möglich ist, ist die vorgesehene Reihenfolge:

1. `gh auth login --web --git-protocol https` ausführen und die angezeigte Anmeldung im Browser abschließen; anschließend `gh auth status` prüfen.
2. `gh repo view Basisbauer/self-marketing-os --json visibility -q .visibility` ausführen und nur fortfahren, wenn `PRIVATE` zurückkommt.
3. Repository mit `git init -b main` initialisieren und Commit-Name sowie Commit-E-Mail mit `git config --local user.name` und `git config --local user.email` konfigurieren.
4. Projektdateien stagen, `git diff --cached --check` sowie die vertraulichen Inhalte der gestagten Dateien prüfen und den initialen Commit erstellen.
5. Das Remote als `origin` eintragen und mit `git ls-remote origin` prüfen, ob bereits Remote-Inhalte existieren, bevor ein Push erwogen wird.
6. `feature/repository-architecture` von `main` abzweigen.

Ein erster Push wurde noch nicht ausgeführt oder autorisiert. Zugangsdaten gehören nicht in die Remote-URL oder Projektdateien.
