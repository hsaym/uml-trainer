/* =====================================================================
   Aufgaben, Musterlösungen und Prüfregeln
   Knoten: [id, art, spalte, zeile, text, stichwörter, extra]
   Kanten: [von, nach, beschriftung, extra]  extra.lk = Stichwortgruppen für die Beschriftung
   ===================================================================== */
const TASKS = [
/* ======================= AKTIVITÄTSDIAGRAMM ======================= */
{ id:'akt1', type:'activity', level:1, title:'Kaffee kochen',
  text:`Modelliere den Ablauf „Kaffee kochen“ mit einer Kaffeemaschine:
• Zuerst wird Wasser in die Maschine gefüllt.
• Dann wird ein Filter mit Kaffeepulver eingesetzt.
• Danach wird die Maschine eingeschaltet.
• Ist der Kaffee durchgelaufen, wird er in eine Tasse gegossen.
Danach ist der Ablauf beendet.`,
  hints:['Du brauchst einen Startpunkt, vier Aktionen und einen Endpunkt.',
    'Aktionen sind Rechtecke mit runden Ecken. Schreibe in jede Aktion einen kurzen Schritt mit Verb, z. B. „Wasser einfüllen“.',
    'Verbinde alles der Reihe nach mit Ablaufpfeilen: Start → Aktion 1 → Aktion 2 → … → Ende.'],
  explain:'Ein einfacher Ablauf ohne Verzweigung: ein Startpunkt, vier Aktionen in der richtigen Reihenfolge und ein Endpunkt. Weil nichts entschieden wird, braucht man keine Raute.',
  alts:'Die Aktionen dürfen anders formuliert sein, solange die wichtigen Wörter vorkommen (z. B. „Wasser“, „Filter“, „einschalten“, „Tasse“).',
  nodes:[['s','start',1,0],
    ['a1','action',1,1,'Wasser einfüllen',['wasser']],
    ['a2','action',1,2,'Filter mit Kaffeepulver einsetzen',['filter','pulver']],
    ['a3','action',1,3,'Maschine einschalten',['einschalt','anschalt','maschine an','starten','anmach']],
    ['a4','action',1,4,'Kaffee in Tasse gießen',['tasse','giess','einschenk','abfuell']],
    ['e','end',1,5]],
  edges:[['s','a1'],['a1','a2'],['a2','a3'],['a3','a4'],['a4','e']] },

{ id:'akt2', type:'activity', level:2, title:'Geld abheben am Geldautomaten',
  text:`Ein Kunde hebt am Geldautomaten Geld ab:
• Der Kunde steckt seine Karte ein und gibt die PIN ein.
• Der Automat prüft die PIN.
• Ist die PIN richtig, gibt der Kunde den Betrag ein und der Automat zahlt das Geld aus.
• Ist die PIN falsch, wird kein Geld ausgezahlt.
• In beiden Fällen wird am Schluss die Karte ausgegeben. Dann endet der Ablauf.`,
  hints:['Nach „PIN prüfen“ gibt es zwei Möglichkeiten. Dafür brauchst du eine Entscheidung (Raute).',
    'Beschrifte die beiden Pfeile, die aus der Raute herausgehen, mit Bedingungen in eckigen Klammern: [PIN richtig] und [PIN falsch].',
    'Beide Wege laufen vor „Karte ausgeben“ wieder zusammen. Dafür eignet sich eine Zusammenführung (ebenfalls eine Raute).'],
  explain:'Nach „PIN prüfen“ verzweigt der Ablauf an einer Entscheidung. Die ausgehenden Pfeile tragen Bedingungen in eckigen Klammern. Die beiden Wege werden mit einer Zusammenführung wieder vereint, bevor die Karte ausgegeben wird.',
  alts:'Die Wege dürfen auch ohne Zusammenführungs-Raute direkt in „Karte ausgeben“ münden. Die Bedingungen dürfen anders heißen, z. B. [ja]/[nein] oder [gültig]/[ungültig].',
  nodes:[['s','start',1,0],
    ['a1','action',1,1,'Karte einstecken',['einsteck','einfueh','einschieb','karte ein']],
    ['a2','action',1,2,'PIN eingeben',['pin ein','pin eintipp','geheimzahl ein','pin eingabe']],
    ['a3','action',1,3,'PIN prüfen',['pruef','kontrollier','check','validier']],
    ['d1','decision',1,4],
    ['a4','action',1,5,'Betrag eingeben',['betrag','summe','hoehe']],
    ['a5','action',1,6,'Geld auszahlen',['auszahl','geld aus','geld ausgeb']],
    ['m1','merge',1,7],
    ['a6','action',1,8,'Karte ausgeben',['karte aus','karte zurueck','auswerf','karte rueckgab','karte entnehm']],
    ['e','end',1,9]],
  edges:[['s','a1'],['a1','a2'],['a2','a3'],['a3','d1'],
    ['d1','a4','[PIN richtig]',{lk:[['richtig','korrekt','gueltig','ja','ok','stimmt','true']]}],
    ['a4','a5'],['a5','m1'],
    ['d1','m1','[PIN falsch]',{lk:[['falsch','nein','ungueltig','inkorrekt','nicht','false']],pts:[[2,4],[2,7]]}],
    ['m1','a6'],['a6','e']] },

{ id:'akt3', type:'activity', level:2, title:'Bestellung im Internetladen',
  text:`Modelliere den Bestellvorgang in einem Internetladen:
• Der Kunde legt einen Artikel in den Warenkorb.
• Möchte er weitere Artikel kaufen, legt er den nächsten Artikel in den Warenkorb (das kann sich beliebig oft wiederholen).
• Sonst geht er zur Kasse und gibt seine Lieferadresse ein.
• Danach wählt er eine Zahlungsart.
• Ist die Zahlung erfolgreich, wird eine Bestellbestätigung per E-Mail gesendet und der Ablauf endet.
• Schlägt die Zahlung fehl, wählt der Kunde erneut eine Zahlungsart.`,
  hints:['Es gibt zwei Entscheidungen: „weitere Artikel?“ und „Zahlung erfolgreich?“.',
    'Ein Pfeil darf auch nach oben zurückführen – so entsteht eine Schleife. Der Pfeil „[weitere Artikel]“ führt zurück zu „Artikel in den Warenkorb legen“.',
    'Wo ein Rückweg wieder in den Ablauf mündet, setzt man eine Zusammenführung (Raute) davor, z. B. vor „Zahlungsart wählen“.'],
  explain:'Zwei Schleifen: Nach „Artikel in den Warenkorb legen“ führt [weitere Artikel] zurück. Nach „Zahlungsart wählen“ führt [Zahlung fehlgeschlagen] zurück. Die Rückwege münden über Zusammenführungen (Rauten) wieder in den Ablauf.',
  alts:'Die Rückwege dürfen auch ohne Zusammenführung direkt in die Aktion führen. Bedingungen dürfen anders heißen, z. B. [ja]/[nein].',
  nodes:[['s','start',1,0],['m0','merge',1,1],
    ['a1','action',1,2,'Artikel in den Warenkorb legen',['warenkorb','artikel']],
    ['d1','decision',1,3],
    ['a2','action',1,4,'Zur Kasse gehen',['kasse','checkout']],
    ['a3','action',1,5,'Lieferadresse eingeben',['adresse','anschrift']],
    ['m1','merge',1,6],
    ['a4','action',1,7,'Zahlungsart wählen',['zahlungsart','zahlart','bezahlart','zahlungsmethode','bezahlmethode','zahlungsmittel']],
    ['d2','decision',1,8],
    ['a5','action',1,9,'Bestellbestätigung per E-Mail senden',['bestaetig','mail']],
    ['e','end',1,10]],
  edges:[['s','m0'],['m0','a1'],['a1','d1'],
    ['d1','m0','[weitere Artikel]',{lk:[['weitere','ja','mehr','noch']],pts:[[-0.2,3],[-0.2,1]]}],
    ['d1','a2','[keine weiteren Artikel]',{lk:[['kein','nein','fertig','genug','nicht']]}],
    ['a2','a3'],['a3','m1'],['m1','a4'],['a4','d2'],
    ['d2','a5','[Zahlung erfolgreich]',{lk:[['erfolg','ja','ok','bezahlt','gueltig','akzeptiert','geklappt']]}],
    ['d2','m1','[Zahlung fehlgeschlagen]',{lk:[['fehl','nein','nicht','abgelehnt','gescheitert','ungueltig','fehler']],pts:[[2,8],[2,6]]}],
    ['a5','e']] },

{ id:'akt4', type:'activity', level:3, title:'Pizzabestellung bearbeiten',
  text:`Ein Pizza-Lieferdienst bearbeitet eine Bestellung:
• Zuerst wird die Bestellung angenommen.
• Danach werden die Zutaten geprüft.
• Fehlen Zutaten, wird der Kunde informiert und der Ablauf endet.
• Sind alle Zutaten vorhanden, laufen zwei Tätigkeiten GLEICHZEITIG (parallel): Die Pizza wird gebacken und die Rechnung wird erstellt.
• Erst wenn beides fertig ist, wird die Pizza ausgeliefert. Dann endet der Ablauf.`,
  hints:['Nach „Zutaten prüfen“ kommt eine Entscheidung mit den Bedingungen [Zutaten fehlen] und [alle Zutaten vorhanden].',
    'Für gleichzeitige Tätigkeiten brauchst du eine Gabelung: einen schwarzen Balken mit einem Pfeil hinein und zwei Pfeilen hinaus.',
    'Vor „Pizza ausliefern“ steht eine Vereinigung (zweiter schwarzer Balken): zwei Pfeile hinein, einer hinaus. Für „Kunde informieren“ gibt es einen eigenen Endpunkt.'],
  explain:'Die Entscheidung trennt die Fälle „Zutaten fehlen“ und „alle Zutaten vorhanden“. Parallele Tätigkeiten werden mit Gabelung und Vereinigung (schwarze Balken) dargestellt. Die Vereinigung wartet, bis Backen UND Rechnung erstellen fertig sind.',
  alts:'Es darf auch einen gemeinsamen Endpunkt für beide Wege geben. Die Reihenfolge von „Pizza backen“ und „Rechnung erstellen“ (links/rechts) spielt keine Rolle.',
  nodes:[['s','start',1,0],
    ['a1','action',1,1,'Bestellung annehmen',['annehm','aufnehm','entgegen']],
    ['a2','action',1,2,'Zutaten prüfen',['zutat','pruef']],
    ['d1','decision',1,3],
    ['a3','action',2.3,3,'Kunde informieren',['informier','benachrichtig','bescheid','mitteil','absag','kunde']],
    ['e2','end',2.3,4],
    ['f1','bar',1,4,'',[],{w:330}],
    ['a4','action',0.5,5,'Pizza backen',['back','zubereit']],
    ['a5','action',1.5,5,'Rechnung erstellen',['rechnung','quittung','beleg']],
    ['j1','bar',1,6,'',[],{w:330}],
    ['a6','action',1,7,'Pizza ausliefern',['liefer','zustell','bringen']],
    ['e','end',1,8]],
  edges:[['s','a1'],['a1','a2'],['a2','d1'],
    ['d1','a3','[Zutaten fehlen]',{lk:[['fehl','nein','nicht','unvollstaendig','kein']]}],
    ['a3','e2'],
    ['d1','f1','[alle Zutaten vorhanden]',{lk:[['vorhanden','ja','alle','vollstaendig','ok','genug','da']]}],
    ['f1','a4'],['f1','a5'],['a4','j1'],['a5','j1'],['j1','a6'],['a6','e']] },

/* ======================= ZUSTANDSDIAGRAMM ======================= */
{ id:'zst1', type:'state', level:1, title:'Schreibtischlampe',
  text:`Eine Schreibtischlampe ist entweder aus oder an.
• Am Anfang ist die Lampe aus.
• Drückt man den Schalter, geht sie an.
• Drückt man noch einmal den Schalter, geht sie wieder aus.
• Wird der Stecker gezogen, während die Lampe aus ist, endet der Lebenszyklus.`,
  hints:['Du brauchst zwei Zustände: „Aus“ und „An“, dazu einen Startzustand und einen Endzustand.',
    'Ein Übergang (Pfeil) wird mit dem Ereignis beschriftet, das ihn auslöst, z. B. „Schalter drücken“.',
    'Zwischen „Aus“ und „An“ gibt es zwei Pfeile – einen in jede Richtung. Ziehe einen Pfeil, damit er einen Bogen macht und die Pfeile sich nicht überdecken.'],
  explain:'Die Lampe hat zwei Zustände. Das Ereignis „Schalter drücken“ wechselt hin und her. Der Startzustand zeigt auf „Aus“. Vom Zustand „Aus“ führt „Stecker ziehen“ zum Endzustand.',
  alts:'Zustände dürfen z. B. „ausgeschaltet“/„eingeschaltet“ heißen. Ereignisse dürfen anders formuliert sein (z. B. „Schalter betätigen“).',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Aus',['aus','ausgeschaltet','off','dunkel']],
    ['z2','state',3,1,'An',['an','ein','eingeschaltet','on','leuchtet','hell']],
    ['e','end',1,2.2]],
  edges:[['s','z1'],
    ['z1','z2','Schalter drücken',{lk:[['schalter','drueck','tast','klick','betaetig','einschalt','knopf']],pts:[[2,0.7]]}],
    ['z2','z1','Schalter drücken',{lk:[['schalter','drueck','tast','klick','betaetig','ausschalt','knopf']],pts:[[2,1.3]]}],
    ['z1','e','Stecker ziehen',{lk:[['stecker','zieh','strom','trenn']]}]] },

{ id:'zst2', type:'state', level:2, title:'Lebenszyklus einer Bestellung',
  text:`Eine Bestellung in einem Internetladen durchläuft mehrere Zustände:
• Nach dem Anlegen ist die Bestellung „Offen“.
• Wenn die Zahlung eingeht, ist sie „Bezahlt“.
• Wenn das Paket an den Versand übergeben wird, ist sie „Versendet“.
• Wird das Paket zugestellt, ist sie „Zugestellt“ und der Lebenszyklus endet.
• Solange die Bestellung offen ist, kann der Kunde sie stornieren. Dann ist sie „Storniert“ und der Lebenszyklus endet ebenfalls.`,
  hints:['Zustände: Offen, Bezahlt, Versendet, Zugestellt, Storniert.',
    'Beschrifte jeden Übergang mit dem Ereignis, z. B. „Zahlung eingegangen“.',
    'Es gibt zwei Wege zum Ende: über „Zugestellt“ und über „Storniert“. Du darfst zwei Endzustände zeichnen oder einen gemeinsamen.'],
  explain:'Die Bestellung wechselt durch Ereignisse von Zustand zu Zustand. Von „Offen“ gibt es zwei mögliche Übergänge: Zahlung eingegangen → „Bezahlt“ oder stornieren → „Storniert“.',
  alts:'Ein gemeinsamer Endzustand ist genauso richtig wie zwei Endzustände. Der Start-Übergang braucht keine Beschriftung.',
  nodes:[['s','start',1,0],
    ['z1','state',1,1,'Offen',['offen','neu','angelegt','erstellt']],
    ['z2','state',1,2,'Bezahlt',['bezahlt','gezahlt']],
    ['z3','state',1,3,'Versendet',['versendet','verschickt','versandt','unterwegs']],
    ['z4','state',1,4,'Zugestellt',['zugestellt','geliefert','angekommen']],
    ['e','end',1,5],
    ['z5','state',2.6,1,'Storniert',['storniert','abgebrochen','storno']],
    ['e2','end',2.6,2]],
  edges:[['s','z1'],
    ['z1','z2','Zahlung eingegangen',{lk:[['zahlung','bezahl','geld','zahlt']]}],
    ['z2','z3','an Versand übergeben',{lk:[['versand','uebergeb','verschick','versend','paket']]}],
    ['z3','z4','Paket zugestellt',{lk:[['zugestellt','zustell','angekommen','geliefert','ankunft','empfang','erhalten']]}],
    ['z4','e'],
    ['z1','z5','stornieren',{lk:[['storn','abbrech','abbruch','widerruf']]}],
    ['z5','e2']] },

{ id:'zst3', type:'state', level:2, title:'Getränkeautomat',
  text:`Beschreibe einen Getränkeautomaten:
• Nach dem Einschalten ist der Automat „Bereit“.
• Wirft man eine Münze ein, wechselt er in den Zustand „Geld eingeworfen“.
• Weitere Münzen können eingeworfen werden – der Zustand bleibt dabei gleich.
• Drückt man eine Getränketaste und das Guthaben reicht aus, wechselt der Automat in den Zustand „Ausgabe“.
• Drückt man die Abbruchtaste, gibt der Automat das Geld zurück und ist wieder „Bereit“.
• Wurde das Getränk entnommen, ist der Automat wieder „Bereit“.
Der Automat läuft immer weiter – er wird in dieser Aufgabe nie beendet.`,
  hints:['Zustände: Bereit, Geld eingeworfen, Ausgabe. Ein Endzustand wird nicht gebraucht.',
    '„Weitere Münzen einwerfen“ ist ein Selbstübergang: ein Pfeil, der vom Zustand „Geld eingeworfen“ zu sich selbst zurückführt.',
    'Bedingungen stehen in eckigen Klammern hinter dem Ereignis: „Getränketaste [Guthaben >= Preis]“. Aktionen stehen nach einem Schrägstrich: „Abbruch / Geld zurückgeben“.'],
  explain:'Drei Zustände, kein Endzustand (der Automat läuft immer). Der Selbstübergang „Münze einwerfen“ bleibt im Zustand „Geld eingeworfen“. Die Beschriftung folgt dem Muster Ereignis [Bedingung] / Aktion.',
  alts:'Zustandsnamen dürfen abweichen (z. B. „Wartend“ statt „Bereit“). Bei „Getränketaste [Guthaben >= Preis]“ müssen Ereignis UND Bedingung erkennbar sein.',
  noEndWhy:'Laut Aufgabe läuft der Automat immer weiter.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Bereit',['bereit','warte','wartend','leerlauf','ruhe']],
    ['z2','state',3,1,'Geld eingeworfen',['eingeworfen','guthaben','geld','muenz']],
    ['z3','state',2,2.6,'Ausgabe',['ausgabe','ausgeben','gibt']]],
  edges:[['s','z1'],
    ['z1','z2','Münze einwerfen',{lk:[['muenz','geld','einwerf','einwurf']],pts:[[2,0.6]]}],
    ['z2','z2','Münze einwerfen',{lk:[['muenz','geld','einwerf','einwurf']]}],
    ['z2','z1','Abbruchtaste / Geld zurückgeben',{lk:[['abbruch','abbrech','storn','zurueck','cancel']],pts:[[2,1.3]]}],
    ['z2','z3','Getränketaste [Guthaben >= Preis]',{lk:[['taste','getraenk','waehl','auswahl','drueck'],['guthaben','preis','reicht','genug','betrag']]}],
    ['z3','z1','Getränk entnommen',{lk:[['entnomm','entnehm','genommen','fertig','abgeholt','herausgenommen']]}]] },

{ id:'zst4', type:'state', level:3, title:'Benutzerkonto mit Sperre',
  text:`Beschreibe die Zustände eines Benutzerkontos in einer Internet-Anwendung:
• Nach der Registrierung ist das Konto „Inaktiv“.
• Bestätigt der Benutzer seine E-Mail-Adresse, wird das Konto „Aktiv“.
• Gibt der Benutzer ein falsches Passwort ein und hat er weniger als 3 Fehlversuche, bleibt das Konto aktiv.
• Beim 3. falschen Passwort wird das Konto „Gesperrt“.
• Ein Administrator kann ein gesperrtes Konto entsperren. Dann ist es wieder aktiv.
• Ein aktives oder ein gesperrtes Konto kann gelöscht werden. Dann endet der Lebenszyklus.`,
  hints:['Zustände: Inaktiv, Aktiv, Gesperrt – dazu Startzustand und Endzustand.',
    'Das falsche Passwort bei weniger als 3 Versuchen ist ein Selbstübergang an „Aktiv“ mit Bedingung, z. B. „falsches Passwort [Versuche < 3]“.',
    'Zum Endzustand führen zwei Übergänge „Konto löschen“: einer von „Aktiv“ und einer von „Gesperrt“.'],
  explain:'Dasselbe Ereignis („falsches Passwort“) führt je nach Bedingung in unterschiedliche Zustände: [Versuche < 3] bleibt in „Aktiv“, [Versuche = 3] führt nach „Gesperrt“. Beide Zustände haben einen Übergang „Konto löschen“ zum Endzustand.',
  alts:'Die Bedingung darf anders formuliert sein, z. B. [3. Fehlversuch] oder [fehler == 3]. Für den Selbstübergang reicht das Ereignis „falsches Passwort“.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Inaktiv',['inaktiv','registriert','unbestaetigt','nicht aktiv']],
    ['z2','state',2.6,1,'Aktiv',['aktiv','freigeschaltet','entsperrt','aktiviert']],
    ['z3','state',2.6,2.6,'Gesperrt',['gesperrt','sperre','blockiert']],
    ['e','end',4.4,1]],
  edges:[['s','z1'],
    ['z1','z2','E-Mail bestätigt',{lk:[['mail','bestaetig','aktivier','verifizier']]}],
    ['z2','z2','falsches Passwort [Versuche < 3]',{lk:[['passwort','falsch','fehl','login','anmeld']]}],
    ['z2','z3','falsches Passwort [Versuche = 3]',{lk:[['passwort','falsch','fehl','login','anmeld'],['3','drei','versuch','fehler','zaehler','mal']],pts:[[2.0,1.8]]}],
    ['z3','z2','entsperren',{lk:[['entsperr','admin','freischalt','freigeb']],pts:[[3.2,1.8]]}],
    ['z2','e','Konto löschen',{lk:[['loesch','entfern','kuendig']]}],
    ['z3','e','Konto löschen',{lk:[['loesch','entfern','kuendig']],pts:[[4.4,2.6]]}]] },

/* ======================= ANWENDUNGSFALLDIAGRAMM ======================= */
{ id:'uc1', type:'usecase', level:1, title:'Stadtbibliothek',
  text:`Eine Stadtbibliothek bekommt ein neues Bibliothekssystem.
• Ein Leser kann im System nach Büchern suchen.
• Ein Leser kann Bücher ausleihen.
• Ein Leser kann Bücher zurückgeben.
Zeichne, wer mit dem System arbeitet und was er damit machen kann.`,
  hints:['Du brauchst einen Akteur (Strichmännchen) „Leser“ und drei Anwendungsfälle (Ellipsen).',
    'Die Anwendungsfälle liegen in einer Systemgrenze (Rechteck) mit dem Namen „Bibliothekssystem“. Der Akteur steht außerhalb.',
    'Verbinde den Akteur mit jedem Anwendungsfall durch eine einfache Linie (Assoziation).'],
  explain:'Ein Akteur „Leser“ außerhalb der Systemgrenze ist über einfache Linien mit den drei Anwendungsfällen verbunden. Anwendungsfälle werden als Substantiv + Verb beschriftet.',
  alts:'Der Akteur darf auch „Benutzer“, „Kunde“ oder „Mitglied“ heißen. Die Anwendungsfälle dürfen anders formuliert sein, z. B. „Medium ausleihen“.',
  nodes:[['sys','system',0,0,'Bibliothekssystem',['bibliothek','system'],{box:[280,40,280,370]}],
    ['L','actor',0,2,'Leser',['leser','nutzer','kunde','mitglied','benutzer','besucher']],
    ['u1','usecase',1.6,1,'Buch suchen',['such','recherch','find']],
    ['u2','usecase',1.6,2,'Buch ausleihen',['ausleih','leih']],
    ['u3','usecase',1.6,3,'Buch zurückgeben',['zurueck','rueckgab','abgeb']]],
  edges:[['L','u1'],['L','u2'],['L','u3']] },

{ id:'uc2', type:'usecase', level:2, title:'Bankgeschäfte im Internet',
  text:`Eine Bank bietet ihren Kunden ein Bankportal im Internet an.
• Ein Kunde kann seinen Kontostand abfragen.
• Ein Kunde kann eine Überweisung durchführen.
• Für beides muss sich der Kunde jedes Mal zuerst anmelden. „Anmelden“ ist ein eigener Anwendungsfall, der immer mit ausgeführt wird.
• Ein Bankmitarbeiter kann für neue Kunden ein Konto eröffnen.`,
  hints:['Zwei Akteure: Kunde und Bankmitarbeiter. Vier Anwendungsfälle, einer davon ist „Anmelden“.',
    '„Wird immer mit ausgeführt“ bedeutet «include».',
    'Der «include»-Pfeil zeigt vom Basis-Anwendungsfall (z. B. „Überweisung durchführen“) zu „Anmelden“.'],
  explain:'„Kontostand abfragen“ und „Überweisung durchführen“ binden beide „Anmelden“ per «include» ein, weil die Anmeldung jedes Mal stattfindet. Der Bankmitarbeiter ist ein zweiter Akteur mit eigenem Anwendungsfall.',
  alts:'Eine zusätzliche Linie zwischen Kunde und „Anmelden“ wird ebenfalls akzeptiert.',
  nodes:[['sys','system',0,0,'Bankportal',['bank','portal','online','system'],{box:[300,50,560,400]}],
    ['K','actor',0,1.6,'Kunde',['kunde','kontoinhaber','nutzer','benutzer']],
    ['M','actor',4.4,3.4,'Bankmitarbeiter',['mitarbeiter','angestellt','berater','sachbearbeiter']],
    ['u1','usecase',1.6,1,'Kontostand abfragen',['kontostand','saldo']],
    ['u2','usecase',1.6,2.3,'Überweisung durchführen',['ueberweis']],
    ['u3','usecase',3.2,1.6,'Anmelden',['anmeld','login','einlogg','authentifi']],
    ['u4','usecase',3.2,3.4,'Konto eröffnen',['eroeffn','konto anleg','konto erstell','neues konto']]],
  edges:[['K','u1'],['K','u2'],['M','u4'],
    ['u1','u3','',{k:'include'}],['u2','u3','',{k:'include'}],
    ['K','u3','',{opt:true}]] },

{ id:'uc3', type:'usecase', level:2, title:'Internetladen mit Stammkunden',
  text:`Für einen Internetladen soll gezeigt werden, wer was mit dem System machen kann:
• Ein Kunde kann Artikel suchen und eine Bestellung aufgeben.
• Zu jeder Bestellung gehört immer das Bezahlen.
• Bei einer Bestellung kann der Kunde optional (nur manchmal) einen Gutschein einlösen.
• Ein Stammkunde ist ein besonderer Kunde: Er kann alles, was ein Kunde kann, und zusätzlich Bewertungen schreiben.`,
  hints:['„Gehört immer dazu“ → «include». „Optional / nur manchmal“ → «extend».',
    'Der «extend»-Pfeil zeigt vom optionalen Fall („Gutschein einlösen“) zum Basis-Fall („Bestellung aufgeben“).',
    '„Ein Stammkunde ist ein Kunde“ → Generalisierung zwischen den Akteuren: Das Dreieck zeigt zum Kunden.'],
  explain:'«include» (Bezahlen) ist immer Teil der Bestellung, «extend» (Gutschein) nur manchmal. Der Stammkunde erbt per Generalisierung alle Anwendungsfälle des Kunden und bekommt zusätzlich „Bewertung schreiben“.',
  alts:'Zusätzliche Linien vom Stammkunden zu „Artikel suchen“ oder „Bestellung aufgeben“ werden akzeptiert (sind aber durch die Generalisierung nicht nötig).',
  nodes:[['sys','system',0,0,'Internetladen',['laden','shop','system'],{box:[300,40,560,400]}],
    ['K','actor',0.2,1.4,'Kunde',['kunde','kaeufer','besteller']],
    ['SK','actor',-0.2,3.3,'Stammkunde',['stammkunde','premium','vip','treu','bestandskunde']],
    ['u1','usecase',1.6,0.8,'Artikel suchen',['such','find','stoebern']],
    ['u2','usecase',1.6,2,'Bestellung aufgeben',['bestell','kauf']],
    ['u3','usecase',1.6,3.3,'Bewertung schreiben',['bewert','rezension','review','kommentar']],
    ['u4','usecase',3.2,2,'Bezahlen',['bezahl','zahl']],
    ['u5','usecase',3.2,0.8,'Gutschein einlösen',['gutschein','rabatt','coupon','code']]],
  edges:[['K','u1'],['K','u2'],['SK','u3'],
    ['u2','u4','',{k:'include'}],['u5','u2','',{k:'extend'}],['SK','K','',{k:'gen'}],
    ['SK','u1','',{opt:true}],['SK','u2','',{opt:true}]] },

{ id:'uc4', type:'usecase', level:3, title:'Kino-Kartensystem',
  text:`Ein Kino führt ein Kartensystem ein:
• Ein Besucher kann sich das Kinoprogramm ansehen, Karten über das Internet buchen und gebuchte Karten stornieren.
• Beim Buchen wählt der Besucher immer einen Sitzplatz und bezahlt immer.
• Die Bezahlung wird über einen externen Zahlungsdienst abgewickelt (ein anderes System, kein Mensch).
• Beim Buchen kann der Besucher optional einen Gutschein einlösen.
• Ein Kassierer kann an der Kinokasse Karten verkaufen. Auch dabei wird immer ein Sitzplatz gewählt.`,
  hints:['Drei Akteure: Besucher, Kassierer und der Zahlungsdienst (ein externes System ist auch ein Akteur).',
    '„Karte buchen“ und „Karte verkaufen“ binden beide „Sitzplatz wählen“ per «include» ein. „Karte buchen“ bindet zusätzlich „Bezahlen“ ein.',
    'Der Zahlungsdienst ist mit „Bezahlen“ verbunden. „Gutschein einlösen“ erweitert „Karte buchen“ per «extend».'],
  explain:'Ein externes System (Zahlungsdienst) wird als Akteur gezeichnet. Gemeinsame Teilschritte (Sitzplatz wählen) werden per «include» von mehreren Anwendungsfällen wiederverwendet. Der Gutschein ist optional → «extend».',
  alts:'Der Zahlungsdienst darf auch „Zahlungssystem“ oder „Bank“ heißen.',
  nodes:[['sys','system',0,0,'Kino-Kartensystem',['kino','karte','ticket','system'],{box:[300,30,560,500]}],
    ['B','actor',0,1.6,'Besucher',['besucher','kunde','zuschauer','gast','kinogaenger']],
    ['KA','actor',0,4.4,'Kassierer',['kassierer','mitarbeiter','verkaeufer','kassenpersonal']],
    ['Z','actor',4.6,1.8,'Zahlungsdienst',['zahlungsdienst','zahlungssystem','bank','paypal','payment','zahlungsanbieter']],
    ['u1','usecase',1.6,0.6,'Programm ansehen',['programm','spielplan','vorstellung','film']],
    ['u2','usecase',1.6,1.8,'Karte buchen',['buchen','reservier']],
    ['u3','usecase',1.6,3,'Karte stornieren',['storn','abbestell']],
    ['u4','usecase',1.6,4.4,'Karte verkaufen',['verkauf']],
    ['u5','usecase',3.2,0.6,'Gutschein einlösen',['gutschein','rabatt','code']],
    ['u6','usecase',3.2,1.8,'Bezahlen',['bezahl','zahl']],
    ['u7','usecase',3.2,3.4,'Sitzplatz wählen',['sitz','platz']]],
  edges:[['B','u1'],['B','u2'],['B','u3'],['KA','u4'],['u6','Z'],
    ['u2','u7','',{k:'include'}],['u4','u7','',{k:'include'}],['u2','u6','',{k:'include'}],['u5','u2','',{k:'extend'}]] },

/* ======================= KLASSENDIAGRAMM ======================= */
{ id:'cls1', type:'class', level:1, title:'Kunde und Bestellung',
  text:`Modelliere die Klassen für einen kleinen Internetladen:
• Ein Kunde hat einen Namen und eine E-Mail-Adresse.
• Eine Bestellung hat eine Bestellnummer und ein Bestelldatum.
• Eine Bestellung kann ihren Gesamtpreis berechnen.
• Ein Kunde kann beliebig viele Bestellungen aufgeben (auch keine).
• Jede Bestellung gehört zu genau einem Kunden.`,
  hints:['Du brauchst zwei Klassen. Jede Klasse hat drei Bereiche: Name, Attribute, Methoden. Doppelklicke in einen Bereich, um ihn zu bearbeiten.',
    'Attribute schreibt man z. B. so: „- name: String“. Methoden so: „+ berechneGesamtpreis(): double“.',
    'Verbinde die Klassen mit einer Assoziation. Beim Kunden steht 1, bei der Bestellung 0..* (beliebig viele).'],
  explain:'Die Multiplizität steht immer bei der Klasse, deren Anzahl sie beschreibt: Zu EINEM Kunden gehören 0..* Bestellungen (steht bei „Bestellung“), zu EINER Bestellung gehört genau 1 Kunde (steht bei „Kunde“).',
  alts:'Statt 0..* ist auch * richtig. Datentypen und Sichtbarkeiten werden nicht streng geprüft. Statt einer Assoziation wird auch eine gerichtete Assoziation akzeptiert.',
  classes:[['K',0,0,'Kunde',['kunde'],['- name: String','- email: String'],[],{ak:[['name'],['mail']]}],
    ['B',1.3,0,'Bestellung',['bestellung','auftrag','order'],['- bestellnummer: int','- datum: Date'],['+ berechneGesamtpreis(): double'],{ak:[['nummer','nr','id'],['datum','date','zeit']],ok:[['preis','summe','betrag','gesamt']]}]],
  rels:[['K','B','assoc',{sm:'1',tm:'0..*',label:'gibt auf'}]] },

{ id:'cls2', type:'class', level:2, title:'Fahrzeugverleih',
  text:`Ein Fahrzeugverleih vermietet Autos und Motorräder.
• Jedes Fahrzeug hat ein Kennzeichen und einen Tagespreis. Es kann die Miete für eine Anzahl von Tagen berechnen.
• Ein Auto ist ein Fahrzeug und hat zusätzlich eine Anzahl an Türen.
• Ein Motorrad ist ein Fahrzeug und hat zusätzlich die Angabe, ob es einen Beiwagen hat.
• Ein Kunde hat einen Namen. Ein Kunde kann beliebig viele Fahrzeuge mieten. Ein Fahrzeug ist gerade an höchstens einen Kunden vermietet.`,
  hints:['„ist ein“ bedeutet Vererbung. Oberklasse ist „Fahrzeug“, Unterklassen sind „Auto“ und „Motorrad“.',
    'Das Vererbungs-Dreieck zeigt zur Oberklasse. Zeichne also vom Auto zum Fahrzeug.',
    'Geerbte Attribute (Kennzeichen, Tagespreis) schreibt man nicht noch einmal in die Unterklassen. Zwischen Kunde und Fahrzeug: Kunde 0..1, Fahrzeug 0..*.'],
  explain:'Auto und Motorrad erben Kennzeichen, Tagespreis und berechneMiete() von Fahrzeug. In den Unterklassen stehen nur die zusätzlichen Attribute. „Höchstens ein Kunde“ ergibt 0..1 beim Kunden.',
  alts:'Statt 0..* ist auch * richtig. Die Assoziation darf gerichtet sein.',
  classes:[['F',1,0,'Fahrzeug',['fahrzeug','kfz'],['- kennzeichen: String','- tagespreis: double'],['+ berechneMiete(tage: int): double'],{ak:[['kennzeichen'],['preis']],ok:[['miete','kosten','preis','berechne']]}],
    ['A',0.4,1.1,'Auto',['auto','pkw','wagen'],['- anzahlTueren: int'],[],{ak:[['tuer']]}],
    ['M',1.6,1.1,'Motorrad',['motorrad','bike','krad'],['- hatBeiwagen: boolean'],[],{ak:[['beiwagen']]}],
    ['K',2.4,0,'Kunde',['kunde','mieter'],['- name: String'],[],{ak:[['name']]}]],
  rels:[['A','F','gen'],['M','F','gen'],['K','F','assoc',{sm:'0..1',tm:'0..*',label:'mietet'}]] },

{ id:'cls3', type:'class', level:2, title:'Schule mit Räumen und Lehrern',
  text:`Modelliere eine Schule:
• Eine Schule hat einen Namen und eine Adresse.
• Eine Schule besteht aus mindestens einem Klassenraum. Ein Klassenraum hat eine Raumnummer und eine Anzahl an Plätzen. Ein Klassenraum gehört fest zu genau einer Schule und existiert ohne die Schule nicht.
• An einer Schule arbeiten beliebig viele Lehrer. Ein Lehrer hat einen Namen und ein Fach. Ein Lehrer gehört zu genau einer Schule, existiert aber auch ohne die Schule weiter.`,
  hints:['Beide Beziehungen sind „Teil-Ganzes“-Beziehungen. Das Ganze ist die Schule.',
    'Existiert das Teil NICHT ohne das Ganze → Komposition (gefüllte Raute). Existiert es auch allein → Aggregation (leere Raute).',
    'Die Raute sitzt bei der Schule. In diesem Programm sitzt das Symbol am Ziel: Zeichne also vom Klassenraum zur Schule. Multiplizitäten: Schule 1, Klassenraum 1..*, Lehrer 0..*.'],
  explain:'Klassenraum–Schule ist eine Komposition (ohne Schule kein Raum). Lehrer–Schule ist eine Aggregation (der Lehrer existiert weiter). Die Raute sitzt jeweils beim Ganzen (Schule).',
  alts:'Für Lehrer–Schule wird auch eine einfache Assoziation akzeptiert. Statt 0..* ist auch * richtig.',
  classes:[['S',1,0,'Schule',['schule'],['- name: String','- adresse: String'],[],{ak:[['name'],['adresse','anschrift','ort','strasse']]}],
    ['R',0.4,1.1,'Klassenraum',['raum','zimmer'],['- raumnummer: int','- anzahlPlaetze: int'],[],{ak:[['nummer','nr'],['plaetze','platz','sitz','kapazitaet']]}],
    ['L',1.6,1.1,'Lehrer',['lehrer','lehrkraft','dozent'],['- name: String','- fach: String'],[],{ak:[['name'],['fach']]}]],
  rels:[['R','S','comp',{sm:'1..*',tm:'1'}],['L','S','agg',{sm:'0..*',tm:'1',alt:['assoc','dirassoc']}]] },

{ id:'cls4', type:'class', level:3, title:'Warenkorb und Zahlungsarten',
  text:`Modelliere einen Teil eines Internetladens:
• Ein Kunde hat einen Namen. Jeder Kunde hat höchstens einen Warenkorb. Jeder Warenkorb gehört genau einem Kunden.
• Ein Warenkorb besteht aus beliebig vielen Positionen und kann seine Summe berechnen. Wird der Warenkorb gelöscht, werden auch seine Positionen gelöscht.
• Eine Position hat eine Menge und verweist auf genau einen Artikel. Ein Artikel kann in beliebig vielen Positionen vorkommen. Ein Artikel hat eine Bezeichnung und einen Preis.
• Ein Kunde hat mindestens eine Zahlungsart hinterlegt. Jede Zahlungsart gehört zu genau einem Kunden.
• „Zahlungsart“ ist abstrakt (es gibt keine Objekte davon) und hat die Methode bezahlen(betrag). Konkrete Zahlungsarten sind Kreditkarte (mit Kartennummer) und Lastschrift (mit Kontonummer).`,
  hints:['Sieben Klassen: Kunde, Warenkorb, Position, Artikel, Zahlungsart, Kreditkarte, Lastschrift.',
    '„Wird mit gelöscht“ → Komposition zwischen Position (Teil) und Warenkorb (Ganzes). Kreditkarte und Lastschrift erben von Zahlungsart.',
    'Markiere „Zahlungsart“ rechts als abstrakt. Multiplizitäten: Kunde 1 – 0..1 Warenkorb, Warenkorb 1 – 0..* Position, Position 0..* – 1 Artikel, Kunde 1 – 1..* Zahlungsart.'],
  explain:'Komposition Warenkorb–Position (Positionen werden mitgelöscht), Assoziation Position→Artikel (der Artikel existiert unabhängig), Vererbung von der abstrakten Klasse Zahlungsart (kursiver Name).',
  alts:'Position→Artikel darf gerichtet oder ungerichtet sein. Statt 0..* ist auch * richtig.',
  classes:[['K',0,0,'Kunde',['kunde'],['- name: String'],[],{ak:[['name']]}],
    ['W',1,0,'Warenkorb',['warenkorb','korb','cart'],[],['+ berechneSumme(): double'],{ok:[['summe','gesamt','preis','berechne']]}],
    ['P',2,0,'Position',['position','posten','eintrag','zeile'],['- menge: int'],[],{ak:[['menge','anzahl','stueck']]}],
    ['A',3,0,'Artikel',['artikel','produkt','ware'],['- bezeichnung: String','- preis: double'],[],{ak:[['bezeichnung','name','titel'],['preis']]}],
    ['Z',0.5,1.1,'Zahlungsart',['zahlungsart','zahlungsmittel','bezahlart','zahlart','zahlungsmethode'],[],['+ bezahlen(betrag: double)'],{ok:[['bezahl','zahl']],abstract:true}],
    ['KK',0,2.1,'Kreditkarte',['kredit'],['- kartennummer: String'],[],{ak:[['nummer']]}],
    ['PP',1,2.1,'Lastschrift',['lastschrift','paypal'],['- kontonummer: String'],[],{ak:[['konto','iban']]}]],
  rels:[['K','W','assoc',{sm:'1',tm:'0..1'}],['P','W','comp',{sm:'0..*',tm:'1'}],['P','A','dirassoc',{sm:'0..*',tm:'1',alt:['assoc']}],
    ['K','Z','assoc',{sm:'1',tm:'1..*'}],['KK','Z','gen'],['PP','Z','gen']] },

/* ======================= SEQUENZDIAGRAMM ======================= */
{ id:'seq1', type:'sequence', level:1, title:'Getränk am Automaten kaufen',
  text:`Ein Kunde kauft ein Getränk am Getränkeautomaten:
1. Der Kunde wirft Geld ein.
2. Danach wählt der Kunde ein Getränk aus.
3. Der Automat gibt dem Kunden das Getränk (Antwort an den Kunden).
Zeichne die beiden Beteiligten und die Nachrichten in der richtigen zeitlichen Reihenfolge.`,
  hints:['Zwei Lebenslinien: ein Akteur „Kunde“ und ein Objekt „:Getränkeautomat“.',
    'Die Zeit läuft von oben nach unten: Die erste Nachricht steht oben.',
    'Nachrichten 1 und 2 gehen vom Kunden zum Automaten (durchgezogen, gefüllte Spitze). Nachricht 3 ist eine Antwort (gestrichelt) zurück zum Kunden.'],
  explain:'Zwei Nachrichten vom Kunden an den Automaten, danach eine gestrichelte Antwort zurück. Aktivierungsbalken zeigen, wann der Automat arbeitet.',
  alts:'Die ersten beiden Nachrichten werden auch als asynchrone Nachrichten akzeptiert. Die Nachrichten dürfen anders benannt sein (z. B. „geldEinwerfen()“).',
  lifelines:[['K','lifelineActor',0,'Kunde',['kunde','kaeufer','nutzer','person','benutzer']],
    ['A','lifeline',1.2,':Getränkeautomat',['automat','maschine']]],
  msgs:[['K','A','sync','muenzeEinwerfen(betrag)',{kw:['muenz','geld','einwerf','bezahl'],alt:['async']}],
    ['K','A','sync','getraenkWaehlen(nr)',{kw:['waehl','getraenk','auswahl','taste','drueck'],alt:['async']}],
    ['A','K','ret','getränk',{alt:['async','sync']}]] },

{ id:'seq2', type:'sequence', level:2, title:'Anmeldung auf einer Internetseite',
  text:`Ein Benutzer meldet sich auf einer Internetseite an. Beteiligt sind: der Benutzer, die Anmeldeseite, ein Anmeldedienst und die Datenbank.
1. Der Benutzer meldet sich auf der Anmeldeseite mit Name und Passwort an.
2. Die Anmeldeseite bittet den Anmeldedienst, die Daten zu prüfen.
3. Der Anmeldedienst sucht den Benutzer in der Datenbank.
4. Die Datenbank gibt die Benutzerdaten zurück.
5. Der Anmeldedienst meldet der Anmeldeseite „bestätigt“ zurück.
6. Die Anmeldeseite zeigt dem Benutzer die Startseite (Antwort).`,
  hints:['Vier Lebenslinien von links nach rechts: Benutzer (Akteur), :Anmeldeseite, :Anmeldedienst, :Datenbank.',
    'Die Nachrichten 1–3 sind synchrone Aufrufe (gefüllte Spitze), die Nachrichten 4–6 sind Antworten (gestrichelt).',
    'Achte auf die Reihenfolge von oben nach unten. Du kannst Nachrichten mit der Maus nach oben oder unten ziehen.'],
  explain:'Typisches Muster: Aufrufe gehen von links nach rechts „in die Tiefe“, die Antworten kommen in umgekehrter Reihenfolge zurück. Die Aktivierungsbalken sind ineinander verschachtelt.',
  alts:'Die letzte Nachricht an den Benutzer darf auch als normale Nachricht gezeichnet werden. Objektnamen dürfen abweichen (z. B. „:Prüfdienst“ statt „:Anmeldedienst“, „:DB“ statt „:Datenbank“).',
  lifelines:[['B','lifelineActor',0,'Benutzer',['benutzer','user','nutzer','kunde','anwender']],
    ['L','lifeline',1,':Anmeldeseite',['login','seite','oberflaeche','gui','formular','maske','frontend','ui','webseite']],
    ['S','lifeline',2,':Anmeldedienst',['auth','service','dienst','server','backend','controller']],
    ['D','lifeline',3,':Datenbank',['datenbank','db','database','sql']]],
  msgs:[['B','L','sync','anmelden(name, passwort)',{kw:['anmeld','login','einlogg','eingeb']}],
    ['L','S','sync','pruefen(name, passwort)',{kw:['pruef','check','validier','authentifi','verifizier','anmeld']}],
    ['S','D','sync','findeBenutzer(name)',{kw:['find','such','lade','hole','select','abfrag','lesen','get']}],
    ['D','S','ret','benutzerdaten',{}],
    ['S','L','ret','bestätigt',{}],
    ['L','B','ret','Startseite',{alt:['sync','async']}]] },

{ id:'seq3', type:'sequence', level:2, title:'Bestellung im Restaurant',
  text:`In einem Restaurant sind ein Gast, ein Kellner und ein Koch beteiligt:
1. Der Gast bestellt beim Kellner ein Gericht und wartet auf eine Antwort.
2. Der Kellner gibt die Bestellung an den Koch weiter. Er wartet dabei NICHT, bis der Koch fertig ist.
3. Der Kellner bestätigt dem Gast die Bestellung (Antwort auf Schritt 1).
4. Später meldet der Koch dem Kellner, dass das Essen fertig ist. Auch der Koch wartet nicht auf eine Antwort.
5. Der Kellner serviert dem Gast das Essen.`,
  hints:['Drei Lebenslinien: Gast (Akteur), :Kellner, :Koch.',
    '„Wartet nicht“ bedeutet: asynchrone Nachricht (offene Pfeilspitze). Das gilt für Schritt 2 und Schritt 4.',
    'Schritt 3 ist die Antwort auf Schritt 1 (gestrichelt, vom Kellner zum Gast).'],
  explain:'Synchrone Nachrichten (gefüllte Spitze) erwarten eine Antwort, asynchrone (offene Spitze) nicht. Der Kellner kann sich deshalb sofort wieder um den Gast kümmern, während der Koch arbeitet.',
  alts:'„servieren“ wird auch als asynchrone Nachricht akzeptiert.',
  lifelines:[['G','lifelineActor',0,'Gast',['gast','kunde','besucher']],
    ['K','lifeline',1,':Kellner',['kellner','bedienung','service','servicekraft']],
    ['C','lifeline',2,':Koch',['koch','kueche']]],
  msgs:[['G','K','sync','bestellen(gericht)',{kw:['bestell','order']}],
    ['K','C','async','bestellungWeitergeben(gericht)',{kw:['weiter','auftrag','bestell','zubereit','koch','gericht']}],
    ['K','G','ret','bestätigt',{}],
    ['C','K','async','essenFertig()',{kw:['fertig','abhol','bereit']}],
    ['K','G','sync','servieren(essen)',{kw:['servier','bring','essen','liefer'],alt:['async']}]] },

{ id:'seq4', type:'sequence', level:3, title:'Bestellung mit Lagerprüfung',
  text:`Ein Kunde bestellt in einem Internetladen. Beteiligt sind: Kunde, Bestellsystem, Lager und ein Zahlungsdienst.
1. Der Kunde bestellt einen Artikel beim Bestellsystem.
2. Das Bestellsystem fragt beim Lager nach, ob der Artikel vorrätig ist (Bestand prüfen).
3. Das Lager antwortet mit dem Bestand.
4. Ist der Artikel vorrätig: Das Bestellsystem lässt den Betrag vom Zahlungsdienst abbuchen (bezahlen). Der Zahlungsdienst antwortet mit „bestätigt“. Danach schickt das Bestellsystem dem Kunden eine Bestellbestätigung.
5. Sonst: Das Bestellsystem antwortet dem Kunden „nicht lieferbar“.`,
  hints:['Vier Lebenslinien: Kunde (Akteur), :Bestellsystem, :Lager, :Zahlungsdienst.',
    'Für „entweder … oder …“ gibt es das kombinierte Fragment „alt“. Ziehe es als Rahmen um die Nachrichten aus Schritt 4 und 5.',
    'Oben im Fragment steht die Bedingung [Bestand > 0], unter der gestrichelten Trennlinie [else] mit der Antwort „nicht lieferbar“.'],
  explain:'Das alt-Fragment enthält zwei Bereiche: oben den Fall [Bestand > 0] mit Bezahlung und Bestätigung, unten [else] mit „nicht lieferbar“. Es wird immer nur EIN Bereich ausgeführt.',
  alts:'Die Antworten an den Kunden dürfen auch als normale Nachrichten gezeichnet werden. Die Bedingungen dürfen anders formuliert sein.',
  lifelines:[['K','lifelineActor',0,'Kunde',['kunde','kaeufer','benutzer','nutzer']],
    ['S','lifeline',1,':Bestellsystem',['shop','system','bestellsystem','laden','server']],
    ['L','lifeline',2,':Lager',['lager','bestand','warenwirtschaft','inventar']],
    ['Z','lifeline',3,':Zahlungsdienst',['zahlung','payment','bezahl','bank','paypal']]],
  msgs:[['K','S','sync','bestellen(artikel)',{kw:['bestell','kauf']}],
    ['S','L','sync','pruefeBestand(artikel)',{kw:['pruef','bestand','verfueg','check','vorraet','abfrag']}],
    ['L','S','ret','bestand',{}],
    ['S','Z','sync','bezahlen(betrag)',{kw:['bezahl','zahl','abbuch','belast']}],
    ['Z','S','ret','bestätigt',{}],
    ['S','K','ret','Bestellbestätigung',{kw:['bestaetig','ok','erfolg','bestellt'],alt:['sync','async']}],
    ['S','K','ret','nicht lieferbar',{kw:['nicht','ausverkauft','fehl','leider','kein'],alt:['sync','async']}]],
  frags:[{op:'alt',g1:'[Bestand > 0]',g2:'[else]',from:3,to:6,split:6,ops:['alt']}] },
];

const MIXED_ORDER = ['akt1','uc1','zst1','cls1','seq1','uc2','akt2','seq2','cls2','zst2','zst3','cls3','akt3','seq3','uc3','seq4','akt4','cls4','uc4','zst4'];
const MIXED = MIXED_ORDER.map(id => TASKS.find(t => t.id === id));
const LEVEL_NAME = { 1: 'leicht', 2: 'mittel', 3: 'schwer' };
