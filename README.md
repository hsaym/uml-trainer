# UML-Trainer

Ein Lernprogramm zum Üben von UML-Diagrammen für die Abschlussprüfung **Fachinformatiker/in – Anwendungsentwicklung**.
Man bekommt eine Aufgabe, zeichnet das passende Diagramm auf einer Zeichenfläche und lässt es automatisch kontrollieren oder vergleicht es mit einer Musterlösung.

Läuft komplett im Browser, ohne Installation, ohne Server und auch offline.

![Zeichenfläche mit Aktivitätsdiagramm](docs/screenshot-zeichnen.png)

## Funktionen

- **5 Diagrammarten:** Anwendungsfall-, Aktivitäts-, Klassen-, Sequenz- und Zustandsdiagramm
- **20 Übungsaufgaben** von leicht bis schwer, mit Beispielen aus dem Alltag und der Softwareentwicklung
- **Gemischte Aufgaben:** Man muss selbst erkennen, welche Diagrammart passt
- **Zeichenfläche:** Elemente mit der Maus hineinziehen und frei verschieben, Größe ändern, Text direkt bearbeiten, Rückgängig/Wiederholen, Vergrößern/Verkleinern
- **Verbindungen:** Start und Ziel frei wählbar, beschriften, umkehren, mit Knickpunkten verschieben, an andere Elemente umhängen; Verbindungen wandern beim Verschieben mit
- **Kontrolle:** prüft Elemente, Verbindungen, Beschriftungen, Multiplizitäten und im Sequenzdiagramm die Reihenfolge – mit Erklärung in einfacher Sprache und farbiger Markierung auf der Zeichenfläche
- **Musterlösung** neben der eigenen Zeichnung, die eigene Zeichnung bleibt erhalten
- **Hinweise** Schritt für Schritt, ohne die ganze Lösung zu verraten
- **Eigene Aufgaben:** Aufgabentext einfügen (z. B. aus alten Prüfungen), Musterlösung einmal selbst zeichnen, danach beliebig oft üben und kontrollieren lassen
- **Speichern:** Zeichnung als PNG-Bild oder Datei, komplette Sicherung, Aufgaben exportieren/importieren
- **Freiwillige KI-Prüfung** („Mit KI prüfen“): standardmäßig **aus**. Wählbar sind **Lokal** (Ollama auf dem eigenen PC, Einrichtung in [`lokale-ki/README.md`](lokale-ki/README.md)) oder **Eigener Dienst** (OpenAI-kompatible Schnittstelle mit API-Schlüssel, Benutzername/Passwort oder E-Mail-Anmeldung). „Lösung prüfen“ funktioniert immer ohne KI.
- **Hell oder dunkel:** Mit einem Knopf oben rechts umschaltbar, die Wahl wird gespeichert
- **Seitenleisten anpassbar:** Werkzeugleiste und Infoleiste in der Breite ziehbar und per Symbol zuklappbar
- **Pfeile wie in Zeichenprogrammen:** runde Pfeil-Knöpfe an allen vier Seiten (ziehen = verbinden, klicken = neues verbundenes Element), feste Andockpunkte, rechtwinklige Linien, verschiebbare Beschriftungen und eine kleine Leiste direkt am Pfeil
- **Als App installierbar** und ohne Internet nutzbar

| Kontrolle | Musterlösung |
|---|---|
| ![Ergebnis der Kontrolle](docs/screenshot-kontrolle.png) | ![Musterlösung neben der eigenen Zeichnung](docs/screenshot-musterloesung.png) |

| Dunkles Aussehen |
|---|
| ![Klassendiagramm im dunklen Aussehen](docs/screenshot-dunkel.png) |

## Unterstützte UML-Elemente

| Diagramm | Elemente | Verbindungen |
|---|---|---|
| Anwendungsfall | Akteur, Anwendungsfall (mit Erweiterungspunkten), Systemgrenze | Assoziation, «include», «extend», Generalisierung |
| Aktivität | Start, Ende, Ablaufende, Aktion, Objektknoten, Entscheidung, Zusammenführung, Gabelung/Vereinigung, Aktivitätsbereich (Schwimmbahn), Signal senden, Ereignis empfangen, Zeitereignis, Aktivitätsrahmen | Kontroll-/Objektfluss mit Bedingungen |
| Klasse | Klasse (Attribute, Methoden, abstrakt, Stereotyp), Schnittstelle, Aufzählung, Paket | Assoziation, gerichtete Assoziation, Vererbung, Realisierung, Aggregation, Komposition, Abhängigkeit, Assoziationsklasse; Multiplizitäten und Rollennamen |
| Sequenz | Akteur und Objekt mit Lebenslinie, Aktivierungsbalken, Zerstörung, kombinierte Fragmente (alt, opt, loop, par, break, ref, …) | synchron, asynchron, Antwort, «create» |
| Zustand | Start, Ende, Zustand (entry/do/exit), zusammengesetzter Zustand, Auswahlpunkt, Kreuzung, Gabelung/Vereinigung, Historie H/H*, Ein-/Austrittspunkt, Beendigung (X) | Übergang mit Ereignis [Bedingung] / Aktion |

Notizen und Notiz-Verbindungen gibt es in allen Diagrammen. Seltene Elemente sind in der Werkzeugleiste unter „Weitere“ eingeklappt.

## Benutzen

- **Im Internet:** über GitHub Pages (siehe [docs/ANLEITUNG-GITHUB.md](docs/ANLEITUNG-GITHUB.md))
- **Ohne Internet als Einzeldatei:** [`dist/UML-Trainer.html`](dist/UML-Trainer.html) herunterladen und doppelklicken
- **Als App:** Seite in Edge oder Chrome öffnen → Menü → „App installieren“

Die Zeichnungen werden im Browser gespeichert (`localStorage`).

## Technik

- Reines **HTML, CSS und JavaScript** – keine Frameworks, keine externen Bibliotheken
- Diagramme werden als **SVG** gezeichnet
- Offline-Unterstützung über **Service Worker** und Web-App-Manifest
- Optionaler Windows-Starter in **C** (Win32-API) im Ordner [`windows-launcher/`](windows-launcher/)

### Projektstruktur

```
index.html              Seitenaufbau (Kopfzeile, Aufgabenbereich, Werkzeugleiste, Zeichenfläche)
css/style.css           Gestaltung
js/core.js              Elementarten, Geometrie, SVG-Darstellung der Elemente und Pfeile
js/app.js               Bedienung: Ziehen, Verbinden, Größe ändern, Textbearbeitung, Rückgängig, Eigenschaften
js/tasks.js             Aufgaben mit Musterlösungen und Prüfregeln
js/check.js             Kontrolle der Zeichnung
js/extra.js             Eigene Aufgaben, Speichern/Öffnen, PNG-Export, KI-Korrektur
js/ui.js                Aufgabenbereich, Ergebnisanzeige, Musterlösung, Anleitung, Start
sw.js                   Service Worker (offline)
manifest.webmanifest    App-Manifest (PWA)
tools/                  Bauskripte für die Einzeldatei (PowerShell und Python)
dist/                   Fertige Einzeldatei
windows-launcher/       Windows-Starter (C)
lokale-ki/              Freiwillige lokale KI: Anleitung und Startskripte (Programm- und Modelldateien nicht im Git)
```

### Datenmodell

Eine Zeichnung ist ein einfaches Objekt:

```js
{
  type: 'activity',
  nodes: [ { id: 'n1', kind: 'action', x: 120, y: 80, w: 160, h: 54, text: 'PIN prüfen' }, … ],
  edges: [ { id: 'e1', kind: 'flow', from: 'n1', to: 'n2', label: '[ja]', pts: [] }, … ]
}
```

Bei jeder Änderung wird die Zeichnung neu als SVG gerendert. Für Rückgängig/Wiederholen werden Kopien des Zustands auf einem Stapel gespeichert.

### Wie die Kontrolle funktioniert

1. **Elemente zuordnen:** Jedes Element der Musterlösung hat Stichwörter. Texte werden normalisiert (Kleinschreibung, Umlaute → ae/oe/ue, Satzzeichen entfernt) und mit den Stichwörtern verglichen. Die besten Treffer werden zuerst zugeordnet. Deshalb spielt die Position keine Rolle.
2. **Verbindungen vergleichen:**
   - *Aktivitäts- und Zustandsdiagramm:* Es wird geprüft, welches Element auf welches folgt. Rauten und Balken werden dabei „durchlaufen“. Dadurch ist es egal, ob z. B. eine Zusammenführung gezeichnet wurde. Zusätzlich wird geprüft, ob unterwegs eine Entscheidung bzw. Gabelung liegt und ob die Bedingungen passen. Bei `[ja]`/`[nein]` wird auf Verneinungen geachtet.
   - *Klassendiagramm:* Art der Beziehung, Richtung (Dreieck/Raute am Ziel) und Multiplizitäten an beiden Enden (`*` = `0..*`).
   - *Anwendungsfalldiagramm:* Assoziationen ohne Richtung, «include»/«extend»/Generalisierung mit Richtung, Anwendungsfälle innerhalb der Systemgrenze.
   - *Sequenzdiagramm:* Nachrichten nach Absender, Empfänger, Pfeilart und Beschriftung. Die Reihenfolge wird über die längste aufsteigende Teilfolge bewertet. So werden nur die Nachrichten markiert, die wirklich an der falschen Stelle stehen.
3. **Ergebnis:** Jeder Prüfpunkt ist richtig, teilweise richtig oder falsch. Zusätzliche, nicht vorgesehene Verbindungen werden extra gemeldet.

Bei eigenen Aufgaben werden die Stichwörter automatisch aus der gezeichneten Musterlösung erzeugt (Wortstämme ohne Füllwörter).

**Grenze:** Die Kontrolle prüft nur anhand hinterlegter Regeln und Musterlösungen. Sie erkennt nicht jede andere richtige Lösung. Das wird im Programm auch so angezeigt.

### Einzeldatei bauen

Unter Windows ohne zusätzliche Programme:

```powershell
powershell -ExecutionPolicy Bypass -File tools\build-standalone.ps1
```

Oder mit Python:

```bash
python3 tools/build-standalone.py
```

## Lizenz

[MIT](LICENSE)
