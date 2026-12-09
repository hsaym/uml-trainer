# Im Microsoft Store veröffentlichen

Apps aus dem Microsoft Store werden von Microsoft signiert. Dadurch gibt es beim Installieren **keine Warnungen** von SmartScreen oder Smart App Control.

**Voraussetzung:** Die App ist schon über GitHub Pages online (siehe [ANLEITUNG-GITHUB.md](ANLEITUNG-GITHUB.md)).

## 1. Entwicklerkonto (kostenlos für Einzelpersonen)

1. **storedeveloper.microsoft.com** öffnen → „Get started for free“.
2. **Individual developer** wählen.
3. Mit einem **privaten** Microsoft-Konto anmelden (kein Schul- oder Arbeitskonto) und die Angaben ausfüllen.

## 2. App-Namen reservieren

1. Im **Partner Center** → „Apps und Spiele“ → **„Neues Produkt“ → „MSIX- oder PWA-App“**.
2. Namen reservieren, z. B. `UML-Trainer` (falls vergeben: z. B. `UML-Trainer FIAE`).
3. Unter **„Produktverwaltung“ → „Produktidentität“** diese drei Werte notieren:
   - Package/Identity/Name
   - Package/Identity/Publisher
   - Package/Properties/PublisherDisplayName

## 3. Paket erstellen mit PWABuilder

1. **pwabuilder.com** öffnen.
2. Die GitHub-Pages-Adresse eingeben, z. B. `https://DEIN-NAME.github.io/uml-trainer/` → „Start“.
3. PWABuilder prüft Manifest, Icons und Service Worker (alles ist im Projekt vorhanden).
4. **„Package For Stores“ → „Windows“**.
5. Die drei Werte aus Schritt 2 eintragen → **„Download Package“**.
6. Im heruntergeladenen ZIP liegt eine `.msixbundle`-Datei.

## 4. Einreichen

1. Im Partner Center bei der reservierten App → **„Übermittlung starten“**.
2. **Preise:** kostenlos. **Eigenschaften:** Kategorie „Bildung“.
3. **Altersfreigabe:** Fragebogen ausfüllen.
4. **Pakete:** die `.msixbundle`-Datei hochladen.
5. **Store-Einträge:** Beschreibung (Text aus der README) und Screenshots aus `docs/` hochladen.
6. **Datenschutzerklärung:** Der Store verlangt eine Adresse. Im Projekt liegt dafür schon `datenschutz.html`. Die Adresse lautet dann `https://DEIN-NAME.github.io/uml-trainer/datenschutz.html`. Inhalt:
   > „Der UML-Trainer speichert alle Daten nur lokal im Browser. Es werden keine Daten an den Entwickler übertragen. Nur wenn die freiwillige KI-Prüfung genutzt wird, werden Aufgabentext und Zeichnung an die selbst gewählte KI gesendet (lokal an Ollama auf dem eigenen PC, an einen selbst eingetragenen KI-Dienst oder an Anthropic).“
7. **„An den Store übermitteln“**.

Die Prüfung durch Microsoft dauert meist einige Tage. Danach ist die App im Store auffindbar und kann ohne Warnung installiert werden.
