@echo off
chcp 65001 >nul
rem Liest Modelldateien (.gguf) aus dem Ordner "gguf" ein – ohne Internet.
rem Vorher ollama-starten.cmd ausführen und das Fenster offen lassen.
setlocal
set "KI=%~dp0"
if not exist "%KI%ollama\ollama.exe" (
  echo Die Datei ollama\ollama.exe fehlt. Siehe README.md.
  pause
  exit /b 1
)
if not exist "%KI%gguf\*.gguf" (
  echo Im Ordner "gguf" liegt keine .gguf-Datei.
  pause
  exit /b 1
)
for %%F in ("%KI%gguf\*.gguf") do (
  echo Lese %%~nxF ein ...
  echo FROM "%%~fF"> "%KI%gguf\%%~nF.Modelfile"
  "%KI%ollama\ollama.exe" create "%%~nF" -f "%KI%gguf\%%~nF.Modelfile"
)
echo Fertig. In der App unter KI → Lokal → „Modelle laden“ erscheinen die Modelle.
pause
