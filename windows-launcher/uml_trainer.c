/*
 * UML-Trainer – Windows-Programm (Installer + Starter), geschrieben in C.
 *
 * Doppelklick auf UML-Trainer-Setup.exe:
 *   - installiert das Programm nach %LOCALAPPDATA%\UML-Trainer (keine Admin-Rechte nötig)
 *   - legt Verknüpfungen auf dem Desktop und im Startmenü an
 *   - trägt das Programm unter "Apps & Features" ein (zum Deinstallieren)
 *   - startet den UML-Trainer in einem eigenen Fenster
 *
 * Die Oberfläche (Zeichenfläche, Drag & Drop) ist als HTML in diese .exe eingebaut und
 * wird mit Microsoft Edge im App-Modus angezeigt (auf jedem Windows 10/11 vorhanden).
 *
 * Aufrufparameter:
 *   /uninstall   Programm entfernen
 *   /silent      ohne Rückfragen installieren (bzw. mit /uninstall ohne Rückfragen entfernen), nicht starten
 */
#define COBJMACROS
#ifndef UNICODE
#define UNICODE
#endif
#ifndef _UNICODE
#define _UNICODE
#endif
#include <windows.h>
#include <shlobj.h>
#include <shobjidl.h>
#include <objbase.h>
#include <shellapi.h>
#include <wchar.h>
#include <stdio.h>

#include "html_data.h" /* const unsigned char HTML_DATA[]; const unsigned int HTML_SIZE; */

#define APP_NAME L"UML-Trainer"
#define APP_VERSION L"1.2"
#define UNINST_KEY L"Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\UML-Trainer"

static void path_join(wchar_t *out, size_t n, const wchar_t *a, const wchar_t *b) {
    swprintf(out, n, L"%ls\\%ls", a, b);
}

static int write_html(const wchar_t *path) {
    HANDLE h = CreateFileW(path, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, FILE_ATTRIBUTE_NORMAL, NULL);
    if (h == INVALID_HANDLE_VALUE) return 0;
    DWORD written = 0;
    BOOL ok = WriteFile(h, HTML_DATA, HTML_SIZE, &written, NULL);
    CloseHandle(h);
    return ok && written == HTML_SIZE;
}

static HRESULT make_link(const wchar_t *target, const wchar_t *args, const wchar_t *lnk,
                         const wchar_t *desc, const wchar_t *workdir) {
    IShellLinkW *psl = NULL;
    HRESULT hr = CoCreateInstance(&CLSID_ShellLink, NULL, CLSCTX_INPROC_SERVER, &IID_IShellLinkW, (void **)&psl);
    if (SUCCEEDED(hr)) {
        IShellLinkW_SetPath(psl, target);
        if (args) IShellLinkW_SetArguments(psl, args);
        IShellLinkW_SetDescription(psl, desc);
        IShellLinkW_SetWorkingDirectory(psl, workdir);
        IShellLinkW_SetIconLocation(psl, target, 0);
        IPersistFile *ppf = NULL;
        hr = IShellLinkW_QueryInterface(psl, &IID_IPersistFile, (void **)&ppf);
        if (SUCCEEDED(hr)) {
            hr = IPersistFile_Save(ppf, lnk, TRUE);
            IPersistFile_Release(ppf);
        }
        IShellLinkW_Release(psl);
    }
    return hr;
}

/* Wandelt einen Windows-Pfad in eine file:///-Adresse um (UTF-8, Prozent-kodiert) */
static void file_url(const wchar_t *path, wchar_t *out, size_t n) {
    char utf8[4096];
    int len = WideCharToMultiByte(CP_UTF8, 0, path, -1, utf8, sizeof(utf8), NULL, NULL);
    size_t o = 0;
    o += swprintf(out + o, n - o, L"file:///");
    for (int i = 0; i < len - 1 && o + 4 < n; i++) {
        unsigned char c = (unsigned char)utf8[i];
        if (c == '\\') { out[o++] = L'/'; continue; }
        if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') ||
            c == '/' || c == ':' || c == '.' || c == '-' || c == '_' || c == '~') {
            out[o++] = (wchar_t)c;
        } else {
            o += swprintf(out + o, n - o, L"%%%02X", c);
        }
    }
    out[o] = 0;
}

static int launch(const wchar_t *html_path) {
    wchar_t url[8192], args[8400];
    file_url(html_path, url, 8192);
    swprintf(args, 8400, L"--app=\"%ls\" --window-size=1440,900", url);
    /* 1. Microsoft Edge im App-Modus (eigenes Fenster ohne Adressleiste) */
    if ((INT_PTR)ShellExecuteW(NULL, L"open", L"msedge.exe", args, NULL, SW_SHOWMAXIMIZED) > 32) return 1;
    /* 2. Google Chrome im App-Modus */
    if ((INT_PTR)ShellExecuteW(NULL, L"open", L"chrome.exe", args, NULL, SW_SHOWMAXIMIZED) > 32) return 1;
    /* 3. Standard-Browser */
    if ((INT_PTR)ShellExecuteW(NULL, L"open", html_path, NULL, NULL, SW_SHOWMAXIMIZED) > 32) return 1;
    MessageBoxW(NULL, L"Der UML-Trainer konnte nicht geöffnet werden, weil kein Browser gefunden wurde.\n\n"
                      L"Bitte installiere Microsoft Edge, Google Chrome oder Firefox.",
                APP_NAME, MB_ICONERROR);
    return 0;
}

static void reg_set(HKEY k, const wchar_t *name, const wchar_t *val) {
    RegSetValueExW(k, name, 0, REG_SZ, (const BYTE *)val, (DWORD)((wcslen(val) + 1) * sizeof(wchar_t)));
}

static int install(const wchar_t *self, const wchar_t *dir, const wchar_t *exe, const wchar_t *html) {
    wchar_t desk[MAX_PATH], progs[MAX_PATH], lnk[MAX_PATH * 2], uninst[MAX_PATH * 2];
    SHCreateDirectoryExW(NULL, dir, NULL);
    if (!CopyFileW(self, exe, FALSE)) {
        /* Falls die installierte Version gerade läuft, nicht abbrechen */
        if (GetFileAttributesW(exe) == INVALID_FILE_ATTRIBUTES) return 0;
    }
    if (!write_html(html)) return 0;

    if (SUCCEEDED(SHGetFolderPathW(NULL, CSIDL_DESKTOPDIRECTORY, NULL, 0, desk))) {
        path_join(lnk, MAX_PATH * 2, desk, APP_NAME L".lnk");
        make_link(exe, NULL, lnk, L"UML-Diagramme üben (IHK FIAE)", dir);
    }
    if (SUCCEEDED(SHGetFolderPathW(NULL, CSIDL_PROGRAMS, NULL, 0, progs))) {
        path_join(lnk, MAX_PATH * 2, progs, APP_NAME L".lnk");
        make_link(exe, NULL, lnk, L"UML-Diagramme üben (IHK FIAE)", dir);
    }
    HKEY k;
    if (RegCreateKeyExW(HKEY_CURRENT_USER, UNINST_KEY, 0, NULL, 0, KEY_WRITE, NULL, &k, NULL) == ERROR_SUCCESS) {
        swprintf(uninst, MAX_PATH * 2, L"\"%ls\" /uninstall", exe);
        reg_set(k, L"DisplayName", APP_NAME L" – UML-Lernprogramm");
        reg_set(k, L"DisplayVersion", APP_VERSION);
        reg_set(k, L"Publisher", APP_NAME);
        reg_set(k, L"DisplayIcon", exe);
        reg_set(k, L"InstallLocation", dir);
        reg_set(k, L"UninstallString", uninst);
        DWORD one = 1;
        RegSetValueExW(k, L"NoModify", 0, REG_DWORD, (const BYTE *)&one, sizeof(one));
        RegSetValueExW(k, L"NoRepair", 0, REG_DWORD, (const BYTE *)&one, sizeof(one));
        RegCloseKey(k);
    }
    return 1;
}

static int g_silent = 0;
static void uninstall(const wchar_t *dir) {
    if (!g_silent && MessageBoxW(NULL, L"Soll der UML-Trainer von diesem PC entfernt werden?\n\n"
                          L"(Deine gespeicherten Zeichnungen im Browser bleiben erhalten.)",
                    APP_NAME, MB_YESNO | MB_ICONQUESTION) != IDYES) return;
    wchar_t p[MAX_PATH], lnk[MAX_PATH * 2], cmd[MAX_PATH * 3];
    if (SUCCEEDED(SHGetFolderPathW(NULL, CSIDL_DESKTOPDIRECTORY, NULL, 0, p))) { path_join(lnk, MAX_PATH * 2, p, APP_NAME L".lnk"); DeleteFileW(lnk); }
    if (SUCCEEDED(SHGetFolderPathW(NULL, CSIDL_PROGRAMS, NULL, 0, p))) { path_join(lnk, MAX_PATH * 2, p, APP_NAME L".lnk"); DeleteFileW(lnk); }
    RegDeleteKeyW(HKEY_CURRENT_USER, UNINST_KEY);
    /* Die laufende .exe kann sich nicht selbst löschen: das erledigt kurz danach ein Hilfsbefehl. */
    swprintf(cmd, MAX_PATH * 3, L"cmd.exe /c ping 127.0.0.1 -n 3 > nul & rmdir /s /q \"%ls\"", dir);
    STARTUPINFOW si = { sizeof(si) };
    PROCESS_INFORMATION pi;
    if (CreateProcessW(NULL, cmd, NULL, NULL, FALSE, CREATE_NO_WINDOW, NULL, NULL, &si, &pi)) {
        CloseHandle(pi.hThread); CloseHandle(pi.hProcess);
    }
    if (!g_silent) MessageBoxW(NULL, L"Der UML-Trainer wurde entfernt.", APP_NAME, MB_ICONINFORMATION);
}

int WINAPI WinMain(HINSTANCE hInst, HINSTANCE hPrev, LPSTR lpCmd, int nShow) {
    (void)hInst; (void)hPrev; (void)lpCmd; (void)nShow;
    wchar_t self[MAX_PATH], local[MAX_PATH], dir[MAX_PATH], exe[MAX_PATH * 2], html[MAX_PATH * 2];
    CoInitializeEx(NULL, COINIT_APARTMENTTHREADED);

    GetModuleFileNameW(NULL, self, MAX_PATH);
    if (FAILED(SHGetFolderPathW(NULL, CSIDL_LOCAL_APPDATA, NULL, 0, local))) GetTempPathW(MAX_PATH, local);
    path_join(dir, MAX_PATH, local, APP_NAME);
    path_join(exe, MAX_PATH * 2, dir, L"UML-Trainer.exe");
    path_join(html, MAX_PATH * 2, dir, L"UML-Trainer.html");

    int argc = 0;
    wchar_t **argv = CommandLineToArgvW(GetCommandLineW(), &argc);
    int want_uninstall = 0;
    for (int i = 1; argv && i < argc; i++) {
        if (_wcsicmp(argv[i], L"/silent") == 0 || _wcsicmp(argv[i], L"--silent") == 0) g_silent = 1;
        if (_wcsicmp(argv[i], L"/uninstall") == 0 || _wcsicmp(argv[i], L"--uninstall") == 0) want_uninstall = 1;
    }
    if (want_uninstall) { uninstall(dir); CoUninitialize(); return 0; }
    if (g_silent) {
        int ok = install(self, dir, exe, html);
        CoUninitialize();
        return ok ? 0 : 1;
    }
    for (int i = 1; 0 && i < argc; i++) {
        if (0 || _wcsicmp(argv[i], L"--uninstall") == 0) {
            uninstall(dir);
            CoUninitialize();
            return 0;
        }
    }

#ifdef PORTABLE
    /* Portable Version: nichts installieren, keine Verknüpfungen, sofort starten */
    SHCreateDirectoryExW(NULL, dir, NULL);
    if (0) {
#else
    if (_wcsicmp(self, exe) != 0) {
#endif
        /* Gestartet aus dem Download-Ordner, vom USB-Stick usw. */
        int r = MessageBoxW(NULL,
            L"Willkommen beim UML-Trainer!\n\n"
            L"Ja  = auf diesem PC installieren (Verknüpfung auf dem Desktop und im Startmenü)\n"
            L"Nein = nur jetzt starten, ohne Installation\n\n"
            L"Für die Installation sind keine Administrator-Rechte nötig.",
            APP_NAME L" " APP_VERSION, MB_YESNOCANCEL | MB_ICONQUESTION);
        if (r == IDCANCEL) { CoUninitialize(); return 0; }
        if (r == IDYES) {
            if (!install(self, dir, exe, html)) {
                MessageBoxW(NULL, L"Die Installation hat nicht geklappt. Das Programm wird trotzdem gestartet.", APP_NAME, MB_ICONWARNING);
            } else {
                MessageBoxW(NULL, L"Fertig! Der UML-Trainer ist installiert.\n\n"
                                  L"Du findest ihn ab jetzt auf dem Desktop und im Startmenü.\n"
                                  L"Entfernen: Windows-Einstellungen → Apps → „UML-Trainer“.",
                            APP_NAME, MB_ICONINFORMATION);
            }
        } else {
            SHCreateDirectoryExW(NULL, dir, NULL);
        }
    }
    /* Immer die eingebaute (aktuelle) Oberfläche schreiben */
    if (!write_html(html)) {
        GetTempPathW(MAX_PATH, local);
        path_join(html, MAX_PATH * 2, local, L"UML-Trainer.html");
        write_html(html);
    }
    launch(html);
    if (argv) LocalFree(argv);
    CoUninitialize();
    return 0;
}
