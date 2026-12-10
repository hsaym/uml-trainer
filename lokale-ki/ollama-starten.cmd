@echo off
chcp 65001 >nul
rem Startet die lokale KI (Ollama) aus diesem Ordner. Das Fenster offen lassen – Schließen beendet die KI.
setlocal
set "KI=%~dp0"
if not exist "%KI%ollama\ollama.exe" (
  echo Die Datei ollama\ollama.exe fehlt. Siehe README.md, Schritt 1.
  pause
  exit /b 1
)
rem 1 = nur Prozessor (schneller und stabil bei älteren Grafikkarten), 0 = Grafikkarte benutzen (für moderne Grafikkarten)
set "NUR_PROZESSOR=1"
if "%NUR_PROZESSOR%"=="1" (
  set "CUDA_VISIBLE_DEVICES=-1"
  set "GGML_VK_VISIBLE_DEVICES=-1"
)
rem Modelle werden in diesem Ordner gespeichert (Unterordner "modelle").
set "OLLAMA_MODELS=%KI%modelle"
rem Modell 30 Minuten geladen lassen – die nächste Prüfung startet dann sofort.
set "OLLAMA_KEEP_ALIVE=30m"
rem Nur von diesem PC aus erreichbar.
set "OLLAMA_HOST=127.0.0.1:11434"
rem Nur für die Internet-Version (z. B. GitHub Pages): Adresse der Seite eintragen und "rem" davor entfernen.
rem set "OLLAMA_ORIGINS=https://BENUTZERNAME.github.io"
echo Lokale KI läuft auf http://localhost:11434 – zum Beenden dieses Fenster schließen.
"%KI%ollama\ollama.exe" serve
