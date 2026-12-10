# Lokale KI für den UML-Trainer (freiwillig)

Die KI-Prüfung ist **freiwillig** und standardmäßig **aus**. „Lösung prüfen“ funktioniert immer – ohne KI, ohne Konto und ohne Internet.
Dieser Ordner oder eine laufende lokale KI schaltet die KI **nicht** ein. Das passiert nur, wenn du in der App unter **KI** die Option **Lokal** auswählst und speicherst.

## Was liegt hier?

| Datei/Ordner | Inhalt |
|---|---|
| `ollama/` | Ollama v0.40.21 für Windows (x64), portable Fassung ohne Installation. Quelle: offizielle Veröffentlichung auf github.com/ollama/ollama (`ollama-windows-amd64.zip`). Die SHA-256-Prüfsumme wurde mit `sha256sum.txt` aus derselben Veröffentlichung verglichen. Lizenz: MIT. Die Lizenzen der enthaltenen Bibliotheken liegen in `ollama/lib/ollama/`. |
| `modelle/` | Entsteht beim ersten Modell-Download. Hier speichert Ollama die Modelle. |
| `ollama-starten.cmd` | Startet die lokale KI. Das Fenster bleibt offen; wenn du es schließt, wird die KI beendet. |
| `modell-laden.cmd` | Lädt ein Modell einmalig aus dem Internet in `modelle/` (Ollama muss dafür laufen). |
| `gguf/` + `modell-aus-ordner.cmd` | Ohne Internet: Modelldateien (`.gguf`) in `gguf/` legen und `modell-aus-ordner.cmd` doppelklicken. Sie werden nach `modelle/` übernommen und erscheinen in der App. |
| `download/` | Prüfsummenliste des Downloads. |

Ist ein Modell einmal in `modelle/`, läuft die lokale KI **komplett ohne Internet**. Den ganzen Ordner `lokale-ki` kannst du auch auf einen anderen PC kopieren (z. B. per USB-Stick) – Programm und Modelle sind dann sofort da.

**Nicht im Git:** `ollama/`, `modelle/`, `gguf/` und `download/` sind groß (Programm ca. 2,3 GB, ein Modell 1–5 GB) und stehen in `.gitignore`. Ins Repository und damit auf die Webseite kommen nur diese Anleitung und die beiden `.cmd`-Dateien.

## Einrichtung (Windows, einmalig)

1. **Programm** – Fehlt der Ordner `ollama/`, zum Beispiel nach `git clone`:
   `ollama-windows-amd64.zip` von https://github.com/ollama/ollama/releases herunterladen, die Prüfsumme mit `sha256sum.txt` derselben Version vergleichen (`certutil -hashfile ollama-windows-amd64.zip SHA256`) und den Inhalt nach `lokale-ki/ollama/` entpacken.
   Unter macOS und Linux stattdessen Ollama von https://ollama.com installieren.
2. **Starten** – Doppelklick auf `ollama-starten.cmd`. Fragt die Windows-Firewall nach, reicht „Privates Netzwerk“. Die KI ist nur von diesem PC aus erreichbar (`127.0.0.1`).
3. **Modell laden** – Doppelklick auf `modell-laden.cmd` und einen Modellnamen eingeben. Zum Beispiel:
   - `qwen3:1.7b` – ca. 1,4 GB, für PCs mit wenig Arbeitsspeicher
   - `qwen3:4b` – ca. 2,5 GB, läuft mit 8 GB Arbeitsspeicher
   - `qwen3:8b` – ca. 5 GB, genauer, braucht 16 GB Arbeitsspeicher
   **Geschwindigkeit** (gemessen auf einem Notebook mit i7-6820HQ, nur Prozessor): `qwen3:1.7b` ca. 30 s pro Prüfung, `qwen3:4b` ca. 80 s. Prüfst du dieselbe Aufgabe erneut, geht es schneller, weil die KI nur die geänderte Zeichnung neu liest.
   `ollama-starten.cmd` rechnet standardmäßig nur mit dem Prozessor (`NUR_PROZESSOR=1`). Ältere Grafikkarten sind oft langsamer oder stürzen ab. Mit einer modernen Grafikkarte (z. B. NVIDIA ab RTX 20) `NUR_PROZESSOR=0` setzen. Das ist dann deutlich schneller.
4. **In der App** – oben auf **KI** klicken → **Lokal** wählen. Die App zeigt die geladenen Modelle an. Modell auswählen → **Speichern**.
5. **Prüfen** – In einer Aufgabe auf **Mit KI prüfen** klicken. Eine lokale KI braucht je nach PC 20 Sekunden bis 3 Minuten.

Ist Ollama schon installiert, läuft es oft bereits im Hintergrund. Dann ist Port 11434 belegt und `ollama-starten.cmd` meldet einen Fehler. In dem Fall das installierte Ollama benutzen, die Adresse in der App bleibt gleich.

### Freigabe für den Browser

Ollama nimmt Anfragen nur von erlaubten Webseiten an.

- **App über `http://localhost` oder `http://127.0.0.1`** (zum Beispiel Live Server): Das ist schon erlaubt, du musst nichts tun.
- **Internet-Version (GitHub Pages):** In `ollama-starten.cmd` die Zeile mit `OLLAMA_ORIGINS` aktivieren und die Adresse der Seite eintragen, zum Beispiel `https://name.github.io`.
- **Einzeldatei `dist/UML-Trainer.html` per Doppelklick:** Hier geht nur `OLLAMA_ORIGINS=*`. Dann darf jede Webseite deine lokale KI benutzen, solange sie läuft. Das ist nicht empfehlenswert. Nutze lieber eine der beiden anderen Arten.

Fragt der Browser „Zugriff auf Geräte im lokalen Netzwerk erlauben?“, klicke auf **Zulassen**.

## Eigener Dienst

Unter **KI → Eigener Dienst** kannst du jeden Server eintragen, der die OpenAI-kompatible Schnittstelle anbietet (`/v1/models`, `/v1/chat/completions`), zum Beispiel einen Server deiner Schule oder LM Studio (`http://localhost:1234/v1`; dort im Bereich „Developer“ den Server starten und „CORS“ einschalten).

| Anmeldung | Was die App sendet |
|---|---|
| Keine Anmeldung | nichts |
| API-Schlüssel | `Authorization: Bearer <Schlüssel>` |
| Benutzername und Passwort | HTTP-Basic-Anmeldung, zum Beispiel für einen Server hinter einem Anmelde-Proxy |
| E-Mail-Adresse und Passwort | Anmeldung über eine Open-WebUI-kompatible Schnittstelle (`/api/v1/auths/signin`). Als Adresse die Startadresse des Servers eintragen, zum Beispiel `https://ki.schule.example`. |

Erlaubt der Server neue Konten (`/api/config` meldet `enable_signup`), zeigt die App den Link **Registrieren**. Er öffnet die Registrierungsseite des Servers. Danach meldest du dich in der App mit E-Mail-Adresse und Passwort an.

Viele Online-Dienste erlauben keinen Zugriff direkt aus dem Browser (CORS). „Verbindung testen“ zeigt das sofort.

### Sicherheit

- **Passwörter** speichert die App nicht. Sie bleiben nur bis zum Neuladen der Seite im Arbeitsspeicher. Die Felder sind so gekennzeichnet, dass der Passwort-Manager deines Browsers sie ausfüllen und speichern kann.
- Der **API-Schlüssel** und der **Benutzername** werden nur in diesem Browser gespeichert, die **E-Mail-Adresse** nur, wenn du „E-Mail-Adresse auf diesem PC merken“ ankreuzt. Diese Angaben stehen nie in Sicherungen, Exporten oder Fehlermeldungen. „Zugangsdaten löschen“ entfernt sie.
- An die KI gesendet werden nur der Aufgabentext, die Diagrammart, eine Textbeschreibung deiner Zeichnung und die Musterlösung. Namen oder Dateien werden nicht gesendet.

## Meldungen im Dialog

| Meldung | Bedeutung |
|---|---|
| Verbindung erfolgreich | Server erreichbar, Modelle gefunden |
| Server nicht erreichbar | Programm läuft nicht, Adresse falsch, oder Zugriff aus dem Browser nicht freigegeben (siehe „Freigabe für den Browser“) |
| Kein Modell gefunden | Ollama läuft, aber es ist noch kein Modell geladen (Schritt 3) |
| Anmeldung fehlgeschlagen | Schlüssel, Benutzername, E-Mail-Adresse oder Passwort falsch |
| Zugriff verweigert | Der Server lehnt den Zugriff ab, zum Beispiel weil die Freigabe fehlt oder dein Konto keine Berechtigung hat |
| Modell nicht gefunden | Der eingetragene Modellname existiert auf dem Server nicht |
