#!/usr/bin/env python3
"""Erzeugt dist/UML-Trainer.html: eine einzelne Datei mit allem CSS und JavaScript.

Diese Datei läuft ohne Server per Doppelklick im Browser und wird auch
vom Windows-Starter (windows-launcher/) eingebettet.

Aufruf (im Projektordner):  python3 tools/build-standalone.py
"""
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf-8')

# Stylesheet einbetten
html = html.replace('<link rel="stylesheet" href="css/style.css">',
                    '<style>\n' + (root / 'css/style.css').read_text(encoding='utf-8') + '\n</style>')

# Skripte einbetten
def inline(match):
    src = match.group(1)
    return '<script>\n' + (root / src).read_text(encoding='utf-8') + '\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)

# PWA-Teile entfernen, die als Einzeldatei nicht funktionieren
html = re.sub(r'\s*<link rel="(manifest|icon|apple-touch-icon)"[^>]*>', '', html)

out = root / 'dist' / 'UML-Trainer.html'
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding='utf-8')
print(f'{out.relative_to(root)} erstellt ({out.stat().st_size // 1024} KB)')
