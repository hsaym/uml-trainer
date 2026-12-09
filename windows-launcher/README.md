# Windows-Starter (C)

Kleines Win32-Programm in C, das die Einzeldatei `dist/UML-Trainer.html` in die `.exe` einbettet und in einem eigenen Fenster startet (Microsoft Edge im App-Modus, Ausweichlösung: Chrome bzw. Standardbrowser).

## Zwei Varianten

| Datei | Verhalten |
|---|---|
| `UML-Trainer-Setup.exe` | Fragt beim ersten Start, ob installiert werden soll. Installiert nach `%LOCALAPPDATA%\UML-Trainer` (ohne Admin-Rechte), legt Verknüpfungen auf dem Desktop und im Startmenü an und trägt das Programm unter „Apps“ zum Deinstallieren ein. |
| `UML-Trainer-Portable.exe` | Startet sofort, ohne Installation (Kompilierschalter `-DPORTABLE`). |

Parameter der Setup-Version:

- `/silent` – ohne Rückfragen installieren, nicht starten
- `/uninstall` – entfernen (mit `/silent` ohne Rückfrage)

## Bauen

Voraussetzung: MinGW-w64 (unter Linux z. B. Paket `mingw-w64`, unter Windows z. B. über MSYS2).

```bash
python3 ../tools/build-standalone.py   # erzeugt dist/UML-Trainer.html
./build.sh                             # erzeugt beide .exe-Dateien
```

## Hinweis zu Windows-Warnungen

Die `.exe` ist nicht digital signiert. Windows zeigt deshalb eine SmartScreen-Warnung, und **Smart App Control** (Windows 11) blockiert unsignierte Programme ganz. Ohne Warnung geht es nur mit einem Code-Signing-Zertifikat oder über den Microsoft Store (siehe [../docs/ANLEITUNG-STORE.md](../docs/ANLEITUNG-STORE.md)). Die Web-Version und die Einzeldatei sind davon nicht betroffen.

## Verwendete Windows-API

- `CreateFileW` / `WriteFile` – HTML-Datei schreiben
- `ShellExecuteW` – Edge im App-Modus starten (`--app=file:///…`)
- `IShellLinkW` / `IPersistFile` (COM) – Verknüpfungen anlegen
- `RegCreateKeyExW` – Eintrag unter „Apps & Features“
- `SHGetFolderPathW` – Desktop, Startmenü, AppData finden
