#!/bin/bash
# Baut UML-Trainer-Setup.exe und UML-Trainer-Portable.exe.
# Voraussetzung: MinGW-w64 (x86_64-w64-mingw32-gcc, x86_64-w64-mingw32-windres)
# Zuerst im Projektordner: python3 tools/build-standalone.py
set -e
cd "$(dirname "$0")"
python3 - <<'PY'
data = open('../dist/UML-Trainer.html', 'rb').read()
with open('html_data.h', 'w') as f:
    f.write('static const unsigned char HTML_DATA[] = {\n')
    for i in range(0, len(data), 24):
        f.write(','.join(str(b) for b in data[i:i + 24]) + ',\n')
    f.write('};\nstatic const unsigned int HTML_SIZE = %d;\n' % len(data))
PY
CC=x86_64-w64-mingw32-gcc
x86_64-w64-mingw32-windres app.rc -O coff -o app.res
LIBS="-lole32 -luuid -lshell32 -ladvapi32 -luser32 -mwindows"
$CC -O2 -Wall -o UML-Trainer-Setup.exe uml_trainer.c app.res $LIBS
$CC -O2 -Wall -DPORTABLE -o UML-Trainer-Portable.exe uml_trainer.c app.res $LIBS
echo "Fertig: UML-Trainer-Setup.exe und UML-Trainer-Portable.exe"
