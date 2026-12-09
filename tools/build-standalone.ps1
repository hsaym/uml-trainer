# Erzeugt dist/UML-Trainer.html: eine einzelne Datei mit allem CSS und JavaScript.
# Gleiches Ergebnis wie build-standalone.py, aber ohne Python (nur Windows-PowerShell).
#
# Aufruf (im Projektordner):  powershell -ExecutionPolicy Bypass -File tools\build-standalone.ps1

$root = Split-Path -Parent $PSScriptRoot
$enc = New-Object System.Text.UTF8Encoding $false
$html = [IO.File]::ReadAllText((Join-Path $root 'index.html'), $enc)

# Stylesheet einbetten
$css = [IO.File]::ReadAllText((Join-Path $root 'css\style.css'), $enc)
$html = $html.Replace('<link rel="stylesheet" href="css/style.css">', "<style>`n$css`n</style>")

# Skripte einbetten
$einbetten = [System.Text.RegularExpressions.MatchEvaluator] {
    param($m)
    $js = [IO.File]::ReadAllText((Join-Path $root $m.Groups[1].Value), (New-Object System.Text.UTF8Encoding $false))
    "<script>`n$js`n</script>"
}
$html = [regex]::Replace($html, '<script src="([^"]+)"></script>', $einbetten)

# Teile entfernen, die als Einzeldatei nicht funktionieren
$html = [regex]::Replace($html, '\s*<link rel="(manifest|icon|apple-touch-icon)"[^>]*>', '')

$ziel = Join-Path $root 'dist\UML-Trainer.html'
New-Item -ItemType Directory -Force (Split-Path $ziel) | Out-Null
[IO.File]::WriteAllText($ziel, $html, $enc)
Write-Output ("dist\UML-Trainer.html erstellt ({0} KB)" -f [int]((Get-Item $ziel).Length / 1024))
