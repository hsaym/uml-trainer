# Projekt auf GitHub hochladen und online stellen

Diese Anleitung geht komplett im Browser, ohne Git-Programm.

## 1. Konto und Repository

1. Auf **github.com** ein kostenloses Konto anlegen (falls noch nicht vorhanden).
2. Oben rechts **„+“ → „New repository“**.
3. **Repository name:** `uml-trainer`
4. **Public** auswählen (für GitHub Pages im kostenlosen Konto nötig).
5. **Keine** README, .gitignore oder Lizenz hinzufügen (die sind schon im Projekt).
6. **„Create repository“** klicken.

## 2. Dateien hochladen

1. Die ZIP-Datei entpacken (Rechtsklick → „Alle extrahieren“).
2. Im neuen Repository auf **„uploading an existing file“** klicken.
3. Den **Inhalt** des Ordners `uml-trainer` (nicht den Ordner selbst) in das Browserfenster ziehen. Die Unterordner (`css`, `js`, `docs` …) werden mit hochgeladen.
4. Unten bei **„Commit changes“** eine Nachricht eingeben, z. B. `Erste Version`.
5. **„Commit changes“** klicken.

## 3. Online stellen mit GitHub Pages

1. Im Repository auf **„Settings“** → links **„Pages“**.
2. Bei **„Source“**: „Deploy from a branch“.
3. Bei **„Branch“**: `main` und Ordner `/ (root)` wählen → **„Save“**.
4. Nach 1–2 Minuten erscheint oben die Adresse, z. B.
   `https://DEIN-NAME.github.io/uml-trainer/`

Diese Adresse kannst du überall öffnen und weitergeben. In Edge oder Chrome kannst du die Seite über das Menü als **App installieren** – dann hat sie ein eigenes Fenster und Symbol und läuft auch offline.

## 4. Den Link in die README eintragen

In der `README.md` unter „Benutzen“ die eigene Adresse eintragen, z. B.:

```markdown
- **Online:** https://DEIN-NAME.github.io/uml-trainer/
```

## Änderungen hochladen

Geänderte Dateien einfach wieder über **„Add file“ → „Upload files“** hochladen. Gleichnamige Dateien werden ersetzt.

Wenn du an `js/` oder `css/` etwas änderst, die Einzeldatei neu bauen (in VS Code: Menü „Terminal“ → „Neues Terminal“, dann eingeben):

```powershell
powershell -ExecutionPolicy Bypass -File tools\build-standalone.ps1
```

und in `sw.js` die Versionsnummer (z. B. `uml-trainer-v1.3` → `uml-trainer-v1.4`) erhöhen, damit Browser die neue Version laden.
