@echo off
chcp 65001 >nul
rem Lädt ein Modell für die lokale KI. Vorher ollama-starten.cmd ausführen und das Fenster offen lassen.
setlocal
set "KI=%~dp0"
if not exist "%KI%ollama\ollama.exe" (
  echo Die Datei ollama\ollama.exe fehlt. Siehe README.md, Schritt 1.
  pause
  exit /b 1
)
set /p "MODELL=Name des Modells (siehe README.md): "
if "%MODELL%"=="" exit /b 1
"%KI%ollama\ollama.exe" pull "%MODELL%"
pause
