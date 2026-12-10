/* =====================================================================
   Weitere Aufgaben auf Niveau IHK-Abschlussprüfung Teil 2 (AP2, FIAE)
   – Aufgaben mit „src“ sind in eigenen Worten nach dem Muster einer
     IHK-Prüfungsaufgabe des genannten Jahres gestaltet (kein Originaltext).
   Format wie in tasks.js.
   ===================================================================== */
TASKS.push(
/* ======================= AKTIVITÄTSDIAGRAMM ======================= */
{ id:'akt5', type:'activity', level:2, src:'IHK AP2 2021', title:'Online-Terminvergabe in der Arztpraxis',
  text:`Patienten sollen Termine über eine Webseite buchen können. Der Ablauf:
• Der Patient ruft die Terminreservierung auf. Das System zeigt alle Ärzte und Terminarten an.
• Der Patient wählt einen Arzt bzw. eine Terminart aus.
• Das System sucht den ersten freien Termin und zeigt den Monat mit allen freien Terminen an.
• Der Patient wählt einen freien Termin. Das System versucht, den Termin zu blockieren.
• Ist der Termin noch frei, wird er final reserviert und GLEICHZEITIG wird der Patient informiert. Danach endet der Ablauf.
• Ist der Termin inzwischen vergeben, gibt das System eine Meldung aus und sucht erneut den ersten freien Termin.`,
  hints:['Nach „Termin blockieren“ kommt eine Entscheidung: [Termin frei] und [Termin vergeben].',
    '„Erneut suchen“ ist eine Schleife: Der Pfeil von „Meldung ausgeben“ führt zurück zu einer Zusammenführung vor „ersten freien Termin suchen“.',
    '„Gleichzeitig“ heißt parallel: Gabelung (Balken) → „Termin reservieren“ und „Patient informieren“ → Vereinigung (Balken) → Ende.'],
  explain:'Die Schleife entsteht über eine Zusammenführung vor „ersten freien Termin suchen“. Bei freiem Termin laufen Reservierung und Benachrichtigung parallel zwischen Gabelung und Vereinigung.',
  alts:'Die Schleife darf auch direkt in „ersten freien Termin suchen“ münden. Aktivitätsbereiche (Patient | System) sind erlaubt, aber nicht nötig.',
  nodes:[['s','start',1,0],
    ['a1','action',1,1,'Terminreservierung aufrufen',['aufruf','oeffn','reservierung']],
    ['a2','action',1,2,'Ärzte und Terminarten anzeigen',['aerzte','terminarten','liste']],
    ['a3','action',1,3,'Arzt bzw. Terminart auswählen',['arzt','terminart','auswaehl','waehl']],
    ['m1','merge',1,4],
    ['a4','action',1,5,'ersten freien Termin suchen',['such','ermittel','finde']],
    ['a5','action',1,6,'Monat mit freien Terminen anzeigen',['monat','kalender']],
    ['a6','action',1,7,'freien Termin auswählen',['termin waehl','termin auswaehl','auswahl']],
    ['a7','action',1,8,'Termin blockieren',['blockier','sperr','vormerk']],
    ['d1','decision',1,9],
    ['f1','bar',1,10,'',[],{w:330}],
    ['a8','action',0.5,11,'Termin final reservieren',['reservier','buch','final']],
    ['a9','action',1.5,11,'Patient informieren',['informier','benachrichtig','bestaetig','mitteil']],
    ['j1','bar',1,12,'',[],{w:330}],
    ['e','end',1,13],
    ['a10','action',2.3,9,'Meldung ausgeben',['meldung','hinweis','fehler','vergeben']]],
  edges:[['s','a1'],['a1','a2'],['a2','a3'],['a3','m1'],['m1','a4'],['a4','a5'],['a5','a6'],['a6','a7'],['a7','d1'],
    ['d1','f1','[Termin frei]',{lk:[['frei','verfuegbar','ja','ok','erfolgreich']]}],
    ['f1','a8'],['f1','a9'],['a8','j1'],['a9','j1'],['j1','e'],
    ['d1','a10','[Termin vergeben]',{lk:[['vergeben','belegt','nicht','besetzt','nein','weg']]}],
    ['a10','m1','',{pts:[[2.3,4]]}]] },

{ id:'akt6', type:'activity', level:2, src:'IHK AP2 2022', title:'Raumbuchung beim Bildungsträger',
  text:`Ein Kunde möchte bei einem Bildungsträger einen Seminarraum buchen. Abbrüche werden nicht betrachtet.
• Der Kunde erstellt eine Anfrage mit dem gewünschten Zeitraum. Der Bildungsträger prüft den Zeitraum.
• Ist der Zeitraum nicht verfügbar, erstellt der Kunde eine neue Anfrage mit einem anderen Zeitraum.
• Ist er verfügbar, beschreibt der Kunde seine Anforderungen (Ressourcen und Raumgröße). Beides wird GLEICHZEITIG von zwei Abteilungen geprüft.
• Sind beide Anforderungen erfüllbar, wird ein Angebot erstellt, das der Kunde prüft.
• Sind die Anforderungen nicht erfüllbar oder nimmt der Kunde das Angebot nicht an, ändert der Kunde seine Anforderungen (der Zeitraum bleibt).
• Nimmt der Kunde das Angebot an, werden Ressourcen und Raum verbindlich gebucht.`,
  hints:['Es gibt drei Entscheidungen: Zeitraum verfügbar? – Anforderungen erfüllbar? – Angebot angenommen?',
    'Zwei Schleifen: zurück zu „Anfrage erstellen“ und zurück zu „Anforderungen beschreiben“. Vor diesen Aktionen steht jeweils eine Zusammenführung.',
    'Die beiden Prüfungen laufen parallel: Gabelung → „Ressourcen prüfen“ und „Raumgröße prüfen“ → Vereinigung.'],
  explain:'Zwei Rücksprünge über Zusammenführungen und eine Parallelität (Gabelung/Vereinigung). Die beiden „Nein“-Fälle (nicht erfüllbar, nicht angenommen) führen gemeinsam zu „Anforderungen ändern“.',
  alts:'„Anforderungen ändern“ darf direkt in „Anforderungen beschreiben“ münden. Bereiche für Kunde und Bildungsträger sind erlaubt.',
  nodes:[['s','start',1,0],['m1','merge',1,1],
    ['a1','action',1,2,'Anfrage mit Zeitraum erstellen',['anfrage','zeitraum angeb','anfrag']],
    ['a2','action',1,3,'Zeitraum prüfen',['zeitraum pruef','verfuegbarkeit','zeitraum']],
    ['d1','decision',1,4],['m2','merge',1,5],
    ['a3','action',1,6,'Anforderungen beschreiben',['beschreib','anforderung']],
    ['f1','bar',1,7,'',[],{w:330}],
    ['a4','action',0.5,8,'Ressourcen prüfen',['ressourc']],
    ['a5','action',1.5,8,'Raumgröße prüfen',['raumgroess','groesse','raum pruef']],
    ['j1','bar',1,9,'',[],{w:330}],
    ['d2','decision',1,10],
    ['a6','action',1,11,'Angebot erstellen',['angebot erstell','angebot schreib']],
    ['a7','action',1,12,'Angebot prüfen',['angebot pruef','angebot ansehen','angebot lesen']],
    ['d3','decision',1,13],
    ['a8','action',1,14,'Ressourcen und Raum buchen',['buch','verbindlich']],
    ['e','end',1,15],
    ['m3','merge',2.4,11],
    ['a9','action',2.4,8,'Anforderungen ändern',['aender','modifizier','anpass']]],
  edges:[['s','m1'],['m1','a1'],['a1','a2'],['a2','d1'],
    ['d1','m1','[nicht verfügbar]',{lk:[['nicht','belegt','nein','kein']],pts:[[0,4],[0,1]]}],
    ['d1','m2','[verfügbar]',{lk:[['verfuegbar','frei','ja']]}],
    ['m2','a3'],['a3','f1'],['f1','a4'],['f1','a5'],['a4','j1'],['a5','j1'],['j1','d2'],
    ['d2','a6','[erfüllbar]',{lk:[['erfuellbar','erfuellt','ja','moeglich','ok']]}],
    ['d2','m3','[nicht erfüllbar]',{lk:[['nicht','nein','kein','unmoeglich']],pts:[[2.4,10]]}],
    ['a6','a7'],['a7','d3'],
    ['d3','a8','[Angebot angenommen]',{lk:[['angenommen','annehm','ja','akzeptier','zusag']]}],
    ['d3','m3','[nicht angenommen]',{lk:[['nicht','abgelehnt','nein','ablehn']],pts:[[2.4,13]]}],
    ['m3','a9'],['a9','m2','',{pts:[[2.4,5]]}],['a8','e']] },

{ id:'akt7', type:'activity', level:2, src:'IHK AP2 2023', title:'Neue Pflanzung im Park (mit Bereichen)',
  text:`In einem Park wird eine neue Pflanzung angelegt. Beteiligt sind Gartenplanung, Gärtner und Einkauf. Zeichne für jede Rolle einen Aktivitätsbereich (Swimlane).
• Gartenplanung: erteilt den Pflanzauftrag. Am Ende fertigt sie Bilder des neuen Bereichs an.
• Gärtner: stellt die Anforderungen zusammen. Später bringt er die gelieferten Pflanzen in die Quarantäne und prüft sie täglich.
  – Ist eine Pflanze erkrankt, wird sie behandelt und die Quarantäne verlängert.
  – Läuft die Quarantäne noch, wird am nächsten Tag erneut geprüft.
  – Sind alle Pflanzen gesund und ist die Quarantäne abgelaufen, pflanzt er die Pflanzen ein.
• Einkauf: bestellt die Pflanzen und nimmt die Lieferung entgegen. Danach übergibt er die Pflanzen an den Gärtner und bezahlt GLEICHZEITIG die Rechnung.
• Der Vorgang ist abgeschlossen, wenn die Bilder gemacht sind UND die Rechnung bezahlt ist.`,
  hints:['Drei senkrechte Bereiche: Gartenplanung, Gärtner, Einkauf. Jede Aktion liegt in dem Bereich der Rolle, die sie ausführt.',
    'Nach „Lieferung entgegennehmen“: Gabelung → „Pflanzen übergeben“ und „Rechnung bezahlen“. Am Schluss vereinigt ein zweiter Balken „Bilder anfertigen“ und „Rechnung bezahlen“.',
    'Die tägliche Prüfung ist eine Schleife mit einer Entscheidung und drei Ausgängen: [erkrankt], [Quarantäne läuft noch], [alle gesund und Quarantäne abgelaufen].'],
  explain:'Aktivitätsbereiche zeigen, WER etwas tut. Die Gabelung im Einkauf startet zwei parallele Wege. Die Vereinigung am Ende wartet auf beide: Bilder und Bezahlung.',
  alts:'Die Reihenfolge der Bereiche (links/rechts) ist egal. „Pflanze behandeln“ und „Quarantäne verlängern“ dürfen zwei getrennte Aktionen sein.',
  nodes:[['p1','partition',0,0,'Gartenplanung',['garten','planung'],{box:[20,0,220,1180]}],
    ['p2','partition',0,0,'Gärtner',['gaertner'],{box:[240,0,420,1180]}],
    ['p3','partition',0,0,'Einkauf',['einkauf','beschaffung'],{box:[660,0,220,1180]}],
    ['s','start',0.05,0.6],
    ['a1','action',0.05,1.5,'Pflanzauftrag erteilen',['auftrag','erteil']],
    ['a2','action',1.4,2.4,'Anforderungen zusammenstellen',['anforderung','zusammenstell']],
    ['a3','action',3.25,3.3,'Pflanzen bestellen',['bestell']],
    ['a4','action',3.25,4.2,'Lieferung entgegennehmen',['lieferung','entgegen','anliefer','empfang']],
    ['f1','bar',3.25,5.0,'',[],{w:180}],
    ['a5','action',3.25,5.8,'Pflanzen übergeben',['uebergeb','weitergeb']],
    ['a6','action',3.25,7.0,'Rechnung bezahlen',['rechnung','bezahl','zahl']],
    ['a7','action',1.4,6.4,'Pflanzen in Quarantäne bringen',['quarantaene bring','in quarantaene','quarantaenestation']],
    ['m1','merge',1.4,7.3],
    ['a8','action',1.4,8.1,'Pflanzen prüfen',['pflanzen pruef','kontrollier','pruef']],
    ['d1','decision',1.4,9.0],
    ['a9','action',2.2,9.0,'Pflanze behandeln und Quarantäne verlängern',['behandel','verlaenger']],
    ['a10','action',1.4,10.0,'Pflanzen einpflanzen',['einpflanz','pflanzen pflanz','setzen']],
    ['a11','action',0.05,10.9,'Bilder anfertigen',['bild','foto']],
    ['j1','bar',0.05,11.8,'',[],{w:180}],
    ['e','end',0.05,12.6]],
  edges:[['s','a1'],['a1','a2'],['a2','a3'],['a3','a4'],['a4','f1'],['f1','a5'],['f1','a6','',{pts:[[3.78,5.0],[3.78,7.0]]}],
    ['a5','a7'],['a7','m1'],['m1','a8'],['a8','d1'],
    ['d1','a9','[Pflanze erkrankt]',{lk:[['erkrankt','krank','befall']]}],
    ['a9','m1','',{pts:[[2.2,7.3]]}],
    ['d1','m1','[Quarantäne läuft noch]',{lk:[['laeuft','noch','nicht abgelaufen','warten']],pts:[[0.95,9.0],[0.95,7.3]]}],
    ['d1','a10','[alle gesund und Quarantäne abgelaufen]',{lk:[['gesund','abgelaufen','ende','vorbei']]}],
    ['a10','a11'],['a11','j1'],['a6','j1','',{pts:[[3.25,11.8]]}],['j1','e']] },

{ id:'akt8', type:'activity', level:2, src:'IHK AP2 2024', title:'Einladung zur Aktionärsversammlung',
  text:`Ein Unternehmen lädt seine Aktionäre zur Hauptversammlung ein:
• Ein Mitarbeiter verschickt die Einladung GLEICHZEITIG per Post und über die Online-Plattform.
• Hat ein Aktionär einen Zugang zur Plattform, meldet er sich dort an. Dabei wählt er zwischen virtueller Teilnahme und Präsenzteilnahme.
• Ohne Zugang kann der Aktionär nur in Präsenz teilnehmen. Er schickt seine Anmeldung per Post, der Mitarbeiter erfasst sie.
• Bei Präsenzteilnahme (online oder per Post) reserviert das System einen Platz und verschickt dann Platzkarte und Tagesordnung.
• Bei virtueller Teilnahme wird kein Platz reserviert. Das System verschickt die Zugangsdaten und die Tagesordnung.
Danach endet der Ablauf. (Der Fall, dass sich jemand gar nicht anmeldet, wird nicht betrachtet.)`,
  hints:['Am Anfang: Gabelung → „Einladung per Post versenden“ und „Einladung online versenden“ → Vereinigung.',
    'Erste Entscheidung: [Zugang vorhanden] / [kein Zugang]. Zweite Entscheidung nach der Online-Anmeldung: [Präsenz] / [virtuell].',
    'Beide Präsenz-Wege (online und per Post) laufen über eine Zusammenführung zu „Platz reservieren“.'],
  explain:'Parallel versenden (Gabelung/Vereinigung), dann zwei Entscheidungen. Die Zusammenführung vor „Platz reservieren“ vermeidet, dass die Reservierung doppelt gezeichnet wird.',
  alts:'Es dürfen auch zwei Endpunkte verwendet werden. Bereiche (Mitarbeiter | Aktionär | System) sind erlaubt.',
  nodes:[['s','start',1,0],['f1','bar',1,1,'',[],{w:330}],
    ['a1','action',0.5,2,'Einladung per Post versenden',['post vers','per post','brief']],
    ['a2','action',1.5,2,'Einladung online versenden',['online vers','plattform','e mail','digital']],
    ['j1','bar',1,3,'',[],{w:330}],
    ['d1','decision',1,4],
    ['a3','action',1,5,'auf Plattform anmelden',['plattform anmeld','online anmeld','anmelden']],
    ['d2','decision',1,6],
    ['m1','merge',1,7],
    ['a6','action',1,8,'Platz reservieren',['platz','reservier']],
    ['a7','action',1,9,'Platzkarte und Tagesordnung versenden',['platzkarte','eintrittskarte']],
    ['m2','merge',1,10],['e','end',1,11],
    ['a4','action',-0.1,5,'Anmeldung per Post senden',['anmeldung per post','post anmeld','schriftlich','anmeldung schick']],
    ['a5','action',-0.1,6,'Anmeldung erfassen',['erfass','eintrag','eingeb']],
    ['a8','action',2.2,9,'Zugangsdaten und Tagesordnung versenden',['zugangsdaten','login','link']]],
  edges:[['s','f1'],['f1','a1'],['f1','a2'],['a1','j1'],['a2','j1'],['j1','d1'],
    ['d1','a3','[Zugang vorhanden]',{lk:[['zugang','vorhanden','ja','registriert']]}],
    ['d1','a4','[kein Zugang]',{lk:[['kein','nicht','nein','ohne']]}],
    ['a4','a5'],['a5','m1','',{pts:[[-0.1,7]]}],
    ['a3','d2'],
    ['d2','m1','[Präsenz]',{lk:[['praesenz','vor ort','persoenlich']]}],
    ['d2','a8','[virtuell]',{lk:[['virtuell','online','digital','remote']],pts:[[2.2,6]]}],
    ['m1','a6'],['a6','a7'],['a7','m2'],['a8','m2','',{pts:[[2.2,10]]}],['m2','e']] },

{ id:'akt9', type:'activity', level:2, src:'IHK AP2 2025', title:'Visite im Krankenhaus',
  text:`Stelle den Ablauf einer Visite dar:
• Ärzte und Pflegepersonal treffen sich im Stationszimmer, fragen die Laborergebnisse ab und planen die Reihenfolge der Patienten.
• Im Zimmer des Patienten wird zuerst die Patientenakte geöffnet.
• Dann passiert GLEICHZEITIG:
  – Das Pflegepersonal prüft die Vitalwerte und notiert sie.
  – Der Arzt fragt nach Symptomen. Gibt es Symptome, werden sie notiert und der Behandlungsplan wird angepasst und besprochen. Liegen neue Laborergebnisse vor, bespricht der Arzt sie mit dem Patienten.
• Wenn beides erledigt ist, führt der Arzt Untersuchungen durch und notiert den Stand.
• Zum Schluss werden die Änderungen im Stationszimmer in die Software übertragen.`,
  hints:['Nach „Patientenakte öffnen“: Gabelung in zwei parallele Wege (Pflege | Arzt), am Ende eine Vereinigung vor „Untersuchungen durchführen“.',
    'Im Arzt-Weg gibt es zwei Entscheidungen hintereinander: [Symptome vorhanden] / [keine Symptome] und [neue Laborergebnisse] / [keine neuen].',
    'Nach jeder Entscheidung führt eine Zusammenführung die beiden Wege wieder zusammen.'],
  explain:'Parallele Arbeit von Pflege und Arzt wird mit Gabelung/Vereinigung gezeigt. Optionale Schritte („falls …“) sind Entscheidungen, deren „Nein“-Weg direkt zur Zusammenführung läuft.',
  alts:'„Behandlungsplan anpassen“ und „besprechen“ dürfen getrennte Aktionen sein. Bereiche (Pflege | Arzt) sind erlaubt.',
  nodes:[['s','start',1,0],
    ['a1','action',1,1,'Laborergebnisse abfragen',['labor abfrag','laborergebnisse abfrag','ergebnisse abfrag']],
    ['a2','action',1,2,'Reihenfolge der Patienten planen',['reihenfolge','planen']],
    ['a3','action',1,3,'Patientenakte öffnen',['akte oeffn','patientenakte']],
    ['f1','bar',1,4,'',[],{w:560}],
    ['a4','action',0,5,'Vitalwerte prüfen',['vitalwerte pruef','vitalwerte mess','vital']],
    ['a5','action',0,6,'Vitalwerte notieren',['vitalwerte notier','vitalwerte eintrag']],
    ['a6','action',2,5,'nach Symptomen fragen',['symptom frag','nach symptom','befrag']],
    ['d1','decision',2,6],
    ['a7','action',3,6,'Symptome notieren',['symptome notier','symptome eintrag']],
    ['a8','action',3,7,'Behandlungsplan anpassen und besprechen',['behandlungsplan','plan anpass']],
    ['m1','merge',2,8],
    ['d2','decision',2,9],
    ['a9','action',3,9.9,'Laborergebnisse besprechen',['labor bespr','ergebnisse bespr']],
    ['m2','merge',2,10.8],
    ['j1','bar',1,11.7,'',[],{w:560}],
    ['a10','action',1,12.6,'Untersuchungen durchführen',['untersuch']],
    ['a11','action',1,13.5,'Stand notieren',['stand','notier']],
    ['a12','action',1,14.4,'Änderungen in Software übertragen',['software','uebertrag','digital']],
    ['e','end',1,15.3]],
  edges:[['s','a1'],['a1','a2'],['a2','a3'],['a3','f1'],['f1','a4'],['f1','a6'],['a4','a5'],
    ['a6','d1'],
    ['d1','a7','[Symptome vorhanden]',{lk:[['symptom','vorhanden','ja']]}],
    ['d1','m1','[keine Symptome]',{lk:[['keine','nein','ohne','nicht']]}],
    ['a7','a8'],['a8','m1','',{pts:[[3,8]]}],['m1','d2'],
    ['d2','a9','[neue Laborergebnisse]',{lk:[['neue','labor','ja','vorhanden']],pts:[[3,9]]}],
    ['d2','m2','[keine neuen Ergebnisse]',{lk:[['keine','nein','nicht']]}],
    ['a9','m2','',{pts:[[3,10.8]]}],
    ['a5','j1','',{pts:[[0,11.7]]}],['m2','j1'],
    ['j1','a10'],['a10','a11'],['a11','a12'],['a12','e']] },

{ id:'akt10', type:'activity', level:2, src:'IHK AP2 2026', title:'Eingangsrechnungen automatisch prüfen',
  text:`Elektronische Rechnungen werden in zwei Stufen geprüft:
1. Die Rechnung geht ein.
2. Vorvalidierung: Drei Prüfungen laufen GLEICHZEITIG – technische Lesbarkeit, Duplikatprüfung und Bestellungsabgleich.
3. Sind alle drei fertig, wird die Vorvalidierung ausgewertet. Ist sie nicht erfolgreich, wird die Rechnung zur Klärung weitergeleitet und der Ablauf endet.
4. Formale Validierung: Vollständigkeitsprüfung und Plausibilitätsprüfung laufen GLEICHZEITIG.
5. Danach wird die formale Validierung ausgewertet. Ist sie nicht erfolgreich, wird die Rechnung ebenfalls zur Klärung weitergeleitet und der Ablauf endet.
6. Sonst wird die Rechnung bezahlt und als erledigt markiert. Zum Schluss wird sie archiviert.`,
  hints:['Zwei Gabelungen: eine mit DREI parallelen Prüfungen, eine mit ZWEI. Jede endet in einer Vereinigung.',
    'Nach jeder Auswertung steht eine Entscheidung: [erfolgreich] / [nicht erfolgreich].',
    'Beide „nicht erfolgreich“-Wege können über eine Zusammenführung zu EINER Aktion „zur Klärung weiterleiten“ führen.'],
  explain:'Eine Gabelung darf beliebig viele ausgehende Pfeile haben. Die Vereinigung wartet, bis ALLE parallelen Prüfungen beendet sind. Erst dann wird ausgewertet.',
  alts:'„zur Klärung weiterleiten“ darf auch zweimal mit eigenem Endpunkt gezeichnet werden. „bezahlen“ und „als erledigt markieren“ dürfen eine Aktion sein.',
  nodes:[['s','start',1,0],
    ['a1','action',1,1,'Rechnung empfangen',['eingang','empfang','geht ein','erhalt']],
    ['f1','bar',1,2,'',[],{w:560}],
    ['a2','action',0,3,'Lesbarkeit prüfen',['lesbar']],
    ['a3','action',1,3,'Duplikatprüfung durchführen',['duplikat','doppelt']],
    ['a4','action',2,3,'Bestellungsabgleich durchführen',['bestellung','abgleich']],
    ['j1','bar',1,4,'',[],{w:560}],
    ['a5','action',1,5,'Vorvalidierung auswerten',['vorvalidierung']],
    ['d1','decision',1,6],
    ['f2','bar',1,7,'',[],{w:360}],
    ['a6','action',0.5,8,'Vollständigkeit prüfen',['vollstaendig','pflichtangab']],
    ['a7','action',1.5,8,'Plausibilität prüfen',['plausib','summe']],
    ['j2','bar',1,9,'',[],{w:360}],
    ['a8','action',1,10,'formale Validierung auswerten',['formal']],
    ['d2','decision',1,11],
    ['a9','action',1,12,'Rechnung bezahlen',['bezahl','zahl','ueberweis']],
    ['a10','action',1,13,'als erledigt markieren',['erledigt','markier']],
    ['a11','action',1,14,'Rechnung archivieren',['archiv']],
    ['e','end',1,15],
    ['m1','merge',2.6,11],
    ['a12','action',2.6,12,'zur Klärung weiterleiten',['klaerung','weiterleit']],
    ['e2','end',2.6,13]],
  edges:[['s','a1'],['a1','f1'],['f1','a2'],['f1','a3'],['f1','a4'],['a2','j1'],['a3','j1'],['a4','j1'],['j1','a5'],['a5','d1'],
    ['d1','f2','[erfolgreich]',{lk:[['erfolgreich','ok','ja','bestanden','gueltig']]}],
    ['d1','m1','[nicht erfolgreich]',{lk:[['nicht','fehl','nein','ungueltig']],pts:[[2.6,6]]}],
    ['f2','a6'],['f2','a7'],['a6','j2'],['a7','j2'],['j2','a8'],['a8','d2'],
    ['d2','a9','[erfolgreich]',{lk:[['erfolgreich','ok','ja','bestanden','gueltig']]}],
    ['d2','m1','[nicht erfolgreich]',{lk:[['nicht','fehl','nein','ungueltig']]}],
    ['m1','a12'],['a12','e2'],['a9','a10'],['a10','a11'],['a11','e']] },

{ id:'akt11', type:'activity', level:2, title:'Passwort zurücksetzen',
  text:`Ein Nutzer hat sein Passwort vergessen:
• Der Nutzer fordert das Zurücksetzen an. Das System prüft die E-Mail-Adresse.
• Ist die Adresse unbekannt, zeigt das System eine Fehlermeldung an und der Ablauf endet.
• Sonst sendet das System einen Link per E-Mail. Der Nutzer öffnet den Link.
• Ist der Link abgelaufen, zeigt das System einen Hinweis an und der Ablauf endet.
• Ist der Link gültig, gibt der Nutzer ein neues Passwort ein und das System prüft die Passwortregeln.
• Erfüllt das Passwort die Regeln nicht, zeigt das System die Regeln an und der Nutzer gibt erneut ein Passwort ein.
• Sonst wird das Passwort gespeichert. Danach endet der Ablauf.`,
  hints:['Drei Entscheidungen: Adresse bekannt? – Link gültig? – Regeln erfüllt?',
    'Für die beiden vorzeitigen Enden darfst du eigene Endpunkte zeichnen.',
    'Die Wiederholung der Passworteingabe ist eine Schleife: Zusammenführung vor „neues Passwort eingeben“.'],
  explain:'Mehrere Abbruchstellen bekommen eigene Endpunkte. Die Schleife zur erneuten Passworteingabe läuft über eine Zusammenführung.',
  alts:'Ein gemeinsamer Endpunkt für alle Wege ist ebenfalls richtig.',
  nodes:[['s','start',1,0],
    ['a1','action',1,1,'Zurücksetzen anfordern',['anforder','vergessen','zuruecksetz']],
    ['a2','action',1,2,'E-Mail-Adresse prüfen',['adresse pruef','mail pruef','e mail']],
    ['d1','decision',1,3],
    ['a3','action',1,4,'Link per E-Mail senden',['link send','link versend','mail send']],
    ['a4','action',1,5,'Link öffnen',['link oeffn','link klick','link aufruf']],
    ['d2','decision',1,6],
    ['m1','merge',1,7],
    ['a5','action',1,8,'neues Passwort eingeben',['neues passwort','passwort eingeb']],
    ['a6','action',1,9,'Passwortregeln prüfen',['regel pruef','passwortregel','richtlinie']],
    ['d3','decision',1,10],
    ['a7','action',1,11,'Passwort speichern',['speicher','uebernehm']],
    ['e','end',1,12],
    ['a8','action',2.2,3,'Fehlermeldung anzeigen',['fehlermeldung','unbekannt','nicht gefunden']],
    ['e2','end',2.2,4],
    ['a9','action',2.2,6,'Hinweis „Link abgelaufen“ anzeigen',['abgelaufen','ungueltig']],
    ['e3','end',2.2,7],
    ['a10','action',-0.1,10,'Passwortregeln anzeigen',['regeln anzeig','regeln zeig','hinweis regel']]],
  edges:[['s','a1'],['a1','a2'],['a2','d1'],
    ['d1','a3','[Adresse bekannt]',{lk:[['bekannt','gefunden','ja','vorhanden','gueltig']]}],
    ['d1','a8','[Adresse unbekannt]',{lk:[['unbekannt','nicht','nein','kein']]}],
    ['a8','e2'],['a3','a4'],['a4','d2'],
    ['d2','m1','[Link gültig]',{lk:[['gueltig','ok','ja','aktiv']]}],
    ['d2','a9','[Link abgelaufen]',{lk:[['abgelaufen','ungueltig','nicht','nein','alt']]}],
    ['a9','e3'],['m1','a5'],['a5','a6'],['a6','d3'],
    ['d3','a7','[Regeln erfüllt]',{lk:[['erfuellt','ok','ja','gueltig','sicher']]}],
    ['d3','a10','[Regeln nicht erfüllt]',{lk:[['nicht','nein','schwach','unsicher']]}],
    ['a10','m1','',{pts:[[-0.1,7]]}],['a7','e']] },

{ id:'akt12', type:'activity', level:2, title:'Anmeldung mit Kontosperre',
  text:`Ein Nutzer meldet sich an einer Anwendung an:
• Der Nutzer gibt Benutzername und Passwort ein. Das System prüft die Zugangsdaten.
• Sind die Daten korrekt, zeigt das System die Startseite an. Danach endet der Ablauf.
• Sind die Daten falsch, erhöht das System den Zähler der Fehlversuche.
  – Sind es weniger als drei Fehlversuche, erscheint eine Fehlermeldung und der Nutzer gibt die Daten erneut ein.
  – Beim dritten Fehlversuch wird das Konto gesperrt und der Nutzer per E-Mail informiert. Danach endet der Ablauf.`,
  hints:['Die erneute Eingabe ist eine Schleife zurück vor „Zugangsdaten eingeben“ (Zusammenführung).',
    'Zwei Entscheidungen: [Daten korrekt] / [Daten falsch] und [weniger als 3 Versuche] / [3 Versuche erreicht].',
    'Für den Weg mit der Sperre darfst du einen eigenen Endpunkt zeichnen.'],
  explain:'Eine typische Prüfschleife mit Zähler. Die Zusammenführung steht VOR der Eingabe, damit die Schleife an der richtigen Stelle wieder einsteigt.',
  alts:'Ein gemeinsamer Endpunkt ist auch richtig. Die Bedingungen dürfen z. B. [Versuche < 3] / [Versuche = 3] heißen.',
  nodes:[['s','start',1,0],['m1','merge',1,1],
    ['a1','action',1,2,'Zugangsdaten eingeben',['eingeb','eintipp','login']],
    ['a2','action',1,3,'Zugangsdaten prüfen',['pruef','validier','kontrollier']],
    ['d1','decision',1,4],
    ['a3','action',1,5,'Startseite anzeigen',['startseite','anzeig','weiterleit']],
    ['e','end',1,6],
    ['a4','action',2.2,4,'Fehlversuche erhöhen',['erhoeh','zaehl','hochzaehl']],
    ['d2','decision',2.2,5],
    ['a5','action',3.2,5,'Fehlermeldung anzeigen',['fehlermeldung','fehler']],
    ['a6','action',2.2,6,'Konto sperren',['sperr']],
    ['a7','action',2.2,7,'Nutzer per E-Mail informieren',['informier','mail','benachrichtig']],
    ['e2','end',2.2,8]],
  edges:[['s','m1'],['m1','a1'],['a1','a2'],['a2','d1'],
    ['d1','a3','[Daten korrekt]',{lk:[['korrekt','richtig','gueltig','ja','ok']]}],
    ['d1','a4','[Daten falsch]',{lk:[['falsch','nicht','ungueltig','nein']]}],
    ['a3','e'],['a4','d2'],
    ['d2','a5','[weniger als 3 Versuche]',{lk:[['weniger','unter','kleiner','noch nicht']]}],
    ['d2','a6','[3 Versuche erreicht]',{lk:[['erreicht','drei','maximal','gleich','limit']]}],
    ['a5','m1','',{pts:[[3.2,1]]}],['a6','a7'],['a7','e2']] },

{ id:'akt13', type:'activity', level:2, title:'Störungsmeldung an den IT-Support (mit Bereichen)',
  text:`Ein Kunde meldet dem IT-Support eine Störung. Zeichne zwei Aktivitätsbereiche: Kunde und Support.
• Der Kunde meldet die Störung. Der Support erfasst ein Ticket und analysiert das Problem.
• Kann der Support das Problem nicht selbst lösen, leitet er das Ticket an die Fachabteilung weiter. Damit endet der Ablauf für den Support.
• Sonst setzt der Support eine Lösung um. Der Kunde testet die Lösung.
• Ist das Problem behoben, schließt der Support das Ticket. Danach endet der Ablauf.
• Ist das Problem nicht behoben, analysiert der Support das Problem erneut.`,
  hints:['Zwei senkrechte Bereiche: links „Kunde“, rechts „Support“. „Lösung testen“ und die Entscheidung danach liegen beim Kunden.',
    'Die erneute Analyse ist eine Schleife: Zusammenführung vor „Problem analysieren“.',
    'Für „an Fachabteilung weiterleiten“ gibt es einen eigenen Endpunkt.'],
  explain:'Die Pfeile wechseln zwischen den Bereichen – so sieht man, wer gerade handelt. Die Schleife „nicht behoben“ springt vom Kunden zurück zum Support.',
  alts:'Die Entscheidung „behoben?“ darf auch im Bereich des Supports liegen.',
  nodes:[['p1','partition',0,0,'Kunde',['kunde','anwender','nutzer'],{box:[20,0,240,900]}],
    ['p2','partition',0,0,'Support',['support','service','helpdesk','it'],{box:[260,0,440,900]}],
    ['s','start',0.1,0.6],
    ['a1','action',0.1,1.5,'Störung melden',['meld','stoerung']],
    ['a2','action',1.4,2.4,'Ticket erfassen',['erfass','anleg','ticket']],
    ['m1','merge',1.4,3.2],
    ['a3','action',1.4,4.0,'Problem analysieren',['analys','untersuch']],
    ['d1','decision',1.4,4.9],
    ['a4','action',2.4,4.9,'an Fachabteilung weiterleiten',['weiterleit','fachabteilung','eskalier']],
    ['e2','end',2.4,5.8],
    ['a5','action',1.4,5.8,'Lösung umsetzen',['loesung umsetz','beheb','reparier','loesung durchfuehr']],
    ['a6','action',0.1,6.7,'Lösung testen',['test','pruef']],
    ['d2','decision',0.1,7.6],
    ['a7','action',1.4,8.5,'Ticket schließen',['schliess','abschliess']],
    ['e','end',1.4,9.4]],
  edges:[['s','a1'],['a1','a2'],['a2','m1'],['m1','a3'],['a3','d1'],
    ['d1','a4','[nicht lösbar]',{lk:[['nicht','nein','kein']]}],['a4','e2'],
    ['d1','a5','[lösbar]',{lk:[['loesbar','ja','moeglich']]}],
    ['a5','a6'],['a6','d2'],
    ['d2','a7','[behoben]',{lk:[['behoben','geloest','ja','funktion','ok']]}],
    ['d2','m1','[nicht behoben]',{lk:[['nicht','nein','weiterhin','fehl']],pts:[[0.9,7.6],[0.9,3.2]]}],
    ['a7','e']] },

{ id:'akt14', type:'activity', level:2, title:'Retoure im Onlineshop',
  text:`Ein Kunde schickt eine Bestellung zurück:
• Der Kunde meldet die Retoure an. Das System erstellt ein Rücksendeetikett.
• Der Kunde schickt das Paket zurück. Das Lager prüft die Ware.
• Ist die Ware beschädigt, wird der Kunde über den Schaden informiert und der Ablauf endet.
• Ist die Ware in Ordnung, passieren zwei Dinge GLEICHZEITIG: Der Betrag wird erstattet und die Ware wird wieder eingelagert.
• Sind beide erledigt, wird der Kunde benachrichtigt. Danach endet der Ablauf.`,
  hints:['Nach „Ware prüfen“: Entscheidung [Ware in Ordnung] / [Ware beschädigt].',
    'Für „gleichzeitig“: Gabelung → zwei Aktionen → Vereinigung.',
    'Der Weg „beschädigt“ bekommt einen eigenen Endpunkt.'],
  explain:'Entscheidung und Parallelität kombiniert: Nur im Fall „in Ordnung“ starten Erstattung und Einlagerung parallel. Die Vereinigung wartet auf beide.',
  alts:'Ein gemeinsamer Endpunkt ist auch richtig.',
  nodes:[['s','start',1,0],
    ['a1','action',1,1,'Retoure anmelden',['retoure','ruecksendung anmeld','anmeld']],
    ['a2','action',1,2,'Rücksendeetikett erstellen',['etikett','label']],
    ['a3','action',1,3,'Paket zurücksenden',['zuruecksend','zurueckschick','versend']],
    ['a4','action',1,4,'Ware prüfen',['ware pruef','pruef','kontrollier']],
    ['d1','decision',1,5],
    ['f1','bar',1,6,'',[],{w:360}],
    ['a5','action',0.5,7,'Betrag erstatten',['erstatt','zurueckzahl','gutschrift']],
    ['a6','action',1.5,7,'Ware einlagern',['einlager','lager']],
    ['j1','bar',1,8,'',[],{w:360}],
    ['a7','action',1,9,'Kunde benachrichtigen',['benachrichtig','informier','bestaetig']],
    ['e','end',1,10],
    ['a8','action',2.4,5,'Kunde über Schaden informieren',['schaden','beschaedig']],
    ['e2','end',2.4,6]],
  edges:[['s','a1'],['a1','a2'],['a2','a3'],['a3','a4'],['a4','d1'],
    ['d1','f1','[Ware in Ordnung]',{lk:[['ordnung','ok','einwandfrei','unbeschaedigt','gut']]}],
    ['d1','a8','[Ware beschädigt]',{lk:[['beschaedigt','defekt','kaputt','schaden']]}],
    ['a8','e2'],['f1','a5'],['f1','a6'],['a5','j1'],['a6','j1'],['j1','a7'],['a7','e']] },

{ id:'akt15', type:'activity', level:2, title:'Urlaubsantrag (mit Bereichen)',
  text:`Ein Urlaubsantrag wird bearbeitet. Zeichne drei Aktivitätsbereiche: Mitarbeiter, Vorgesetzter, Personalabteilung.
• Der Mitarbeiter stellt einen Urlaubsantrag. Der Vorgesetzte prüft ihn.
• Genehmigt der Vorgesetzte den Antrag, trägt die Personalabteilung den Urlaub ins System ein und aktualisiert den Resturlaub. Danach erhält der Mitarbeiter eine Bestätigung und der Ablauf endet.
• Lehnt der Vorgesetzte ab, begründet er die Ablehnung. Der Mitarbeiter entscheidet dann:
  – Er stellt einen neuen Antrag (für einen anderen Zeitraum) oder
  – er verzichtet. Dann endet der Ablauf.`,
  hints:['Drei senkrechte Bereiche nebeneinander. Jede Aktion gehört in den Bereich der Person, die sie ausführt.',
    'Der neue Antrag ist eine Schleife: Zusammenführung vor „Urlaubsantrag stellen“.',
    'Entscheidungen: [genehmigt] / [abgelehnt] beim Vorgesetzten, [neuer Antrag] / [verzichtet] beim Mitarbeiter.'],
  explain:'Die Bereiche zeigen die Zuständigkeiten. Der Ablauf springt zwischen den Bereichen hin und her. Die Schleife führt zurück in den Bereich des Mitarbeiters.',
  alts:'Es darf auch ein gemeinsamer Endpunkt sein.',
  nodes:[['p1','partition',0,0,'Mitarbeiter',['mitarbeiter','angestellt','antragsteller'],{box:[20,0,240,800]}],
    ['p2','partition',0,0,'Vorgesetzter',['vorgesetzt','chef','leitung','teamleit'],{box:[260,0,240,800]}],
    ['p3','partition',0,0,'Personalabteilung',['personal','hr'],{box:[500,0,240,800]}],
    ['s','start',0.1,0.6],['m1','merge',0.1,1.4],
    ['a1','action',0.1,2.2,'Urlaubsantrag stellen',['antrag stell','beantrag','urlaubsantrag']],
    ['a2','action',1.3,3.1,'Antrag prüfen',['pruef']],
    ['d1','decision',1.3,4.0],
    ['a3','action',2.5,4.9,'Urlaub im System eintragen',['eintrag','erfass','system']],
    ['a4','action',2.5,5.8,'Resturlaub aktualisieren',['resturlaub','aktualisier']],
    ['a5','action',0.1,7.0,'Bestätigung erhalten',['bestaetigung','erhalt']],
    ['e','end',0.1,7.9],
    ['a6','action',1.3,4.9,'Ablehnung begründen',['begruend','ablehnung']],
    ['d2','decision',0.1,4.9],
    ['e2','end',0.1,5.8]],
  edges:[['s','m1'],['m1','a1'],['a1','a2'],['a2','d1'],
    ['d1','a3','[genehmigt]',{lk:[['genehmigt','ja','zugestimmt','ok','akzeptiert']],pts:[[2.5,4.0]]}],
    ['d1','a6','[abgelehnt]',{lk:[['abgelehnt','nein','nicht']]}],
    ['a3','a4'],['a4','a5','',{pts:[[2.5,7.0]]}],['a5','e'],
    ['a6','d2'],
    ['d2','m1','[neuer Antrag]',{lk:[['neuer','neu','erneut','nochmal','wieder']],pts:[[-0.35,4.9],[-0.35,1.4]]}],
    ['d2','e2','[verzichtet]',{lk:[['verzicht','kein','nicht','nein']]}]] },

/* ======================= ZUSTANDSDIAGRAMM ======================= */
{ id:'zst5', type:'state', level:2, src:'IHK AP2 2022', title:'Raumbuchung – Zustände eines Raums',
  text:`Ein Unternehmen verwaltet seine Besprechungsräume mit einer Software. Ein Raum kann folgende Zustände haben:
• Zu Beginn ist ein Raum „Frei“.
• Geht eine Buchungsanfrage ein, ist der Raum „Angefragt“.
• Wird die Anfrage bestätigt, ist der Raum „Gebucht“. Wird sie abgelehnt, ist der Raum wieder frei.
• Ist die gebuchte Nutzungszeit abgelaufen, ist der Raum wieder frei.
• Ein freier Raum kann für eine Wartung „Gesperrt“ werden. Nach der Wartung ist er wieder frei.
Räume werden nie gelöscht – ein Endzustand wird nicht gebraucht.`,
  hints:['Vier Zustände: Frei, Angefragt, Gebucht, Gesperrt – dazu ein Startzustand, aber kein Endzustand.',
    'Zwischen „Frei“ und „Angefragt“ gibt es zwei Übergänge: „Anfrage eingegangen“ hin und „Anfrage abgelehnt“ zurück.',
    'Auch zwischen „Frei“ und „Gesperrt“ gibt es zwei Übergänge: „Wartung beginnt“ und „Wartung beendet“.'],
  explain:'Jeder Übergang wird durch ein Ereignis ausgelöst. Von „Angefragt“ gibt es zwei mögliche Folgezustände – je nachdem, ob die Anfrage bestätigt oder abgelehnt wird.',
  alts:'Die Ereignisse dürfen anders formuliert sein, z. B. „Buchung bestätigt“ statt „Anfrage bestätigt“.',
  noEndWhy:'Laut Aufgabe werden Räume nie gelöscht.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Frei',['frei','verfuegbar','leer']],
    ['z2','state',2.4,1,'Angefragt',['angefragt','anfrage','vorgemerkt']],
    ['z3','state',2.4,2.4,'Gebucht',['gebucht','belegt','reserviert','besetzt']],
    ['z4','state',1,2.4,'Gesperrt',['gesperrt','wartung','blockiert']]],
  edges:[['s','z1'],
    ['z1','z2','Anfrage eingegangen',{lk:[['anfrag','angefragt','buchungswunsch']],pts:[[1.7,0.7]]}],
    ['z2','z1','Anfrage abgelehnt',{lk:[['ablehn','abgelehnt','absag','abgesagt']],pts:[[1.7,1.3]]}],
    ['z2','z3','Anfrage bestätigt',{lk:[['bestaetig','zusag','angenommen','genehmig']]}],
    ['z3','z1','Nutzungszeit abgelaufen',{lk:[['ablauf','abgelaufen','ende','beendet','vorbei','zeit']]}],
    ['z1','z4','Wartung beginnt',{lk:[['wartung','sperr','reparatur','defekt']],pts:[[0.8,1.7]]}],
    ['z4','z1','Wartung beendet',{lk:[['wartung','entsperr','repariert','fertig','freigeb','freigegeben']],pts:[[1.2,1.7]]}]] },

{ id:'zst6', type:'state', level:2, src:'IHK AP2 2023', title:'Warteschlangen-Ampel im Freizeitpark',
  text:`An jeder Attraktion eines Freizeitparks zeigt eine Ampel die Wartezeit an:
• Morgens ist die Attraktion „Geschlossen“. Wird sie geöffnet, zeigt die Ampel „Grün“.
• Steigt die Wartezeit auf 15 Minuten oder mehr, wechselt die Ampel auf „Gelb“. Fällt sie wieder unter 15 Minuten, wird sie „Grün“.
• Steigt die Wartezeit auf 45 Minuten oder mehr, wechselt die Ampel von „Gelb“ auf „Rot“. Fällt sie wieder unter 45 Minuten, wird sie „Gelb“.
• Abends wird die Attraktion geschlossen – das geht nur, wenn die Ampel grün ist.
• Am Saisonende wird die geschlossene Attraktion endgültig stillgelegt.`,
  hints:['Zustände: Geschlossen, Grün, Gelb, Rot – dazu Start- und Endzustand.',
    'Die Wechsel zwischen den Farben sind Übergänge mit Bedingung, z. B. „[Wartezeit >= 15 min]“ und „[Wartezeit < 15 min]“.',
    'Zwischen Grün und Gelb sowie zwischen Gelb und Rot gibt es je zwei Übergänge (hin und zurück).'],
  explain:'Die Ampel wechselt nur zwischen benachbarten Farben. Die Bedingungen in eckigen Klammern legen fest, wann gewechselt wird. „Schließen“ ist nur aus „Grün“ möglich.',
  alts:'Statt „[Wartezeit >= 15 min]“ ist auch „Wartezeit geändert [>= 15 min]“ richtig.',
  nodes:[['s','start',0,1],
    ['z0','state',1,1,'Geschlossen',['geschlossen','zu','aus','closed']],
    ['z1','state',1,2.4,'Grün',['gruen']],
    ['z2','state',2.4,2.4,'Gelb',['gelb']],
    ['z3','state',3.8,2.4,'Rot',['rot']],
    ['e','end',2.4,1]],
  edges:[['s','z0'],
    ['z0','z1','öffnen',{lk:[['oeffn','geoeffnet','start','betrieb']],pts:[[0.8,1.7]]}],
    ['z1','z0','schließen',{lk:[['schlie','feierabend','abend','betriebsende']],pts:[[1.2,1.7]]}],
    ['z1','z2','[Wartezeit >= 15 min]',{lk:[['15','viertel']],pts:[[1.7,2.1]]}],
    ['z2','z1','[Wartezeit < 15 min]',{lk:[['15','viertel']],pts:[[1.7,2.7]]}],
    ['z2','z3','[Wartezeit >= 45 min]',{lk:[['45']],pts:[[3.1,2.1]]}],
    ['z3','z2','[Wartezeit < 45 min]',{lk:[['45']],pts:[[3.1,2.7]]}],
    ['z0','e','Saisonende',{lk:[['saison','stillleg','stilleg','ende','abriss']]}]] },

{ id:'zst7', type:'state', level:2, src:'IHK AP2 2026', title:'Status eines Lieferanten',
  text:`Ein Großhändler bewertet seine Lieferanten. Ein Lieferant hat folgende Zustände:
• Ein neu angelegter Lieferant ist „Neu“. Nach der Freigabe durch den Einkauf ist er „Aktiv“.
• Gibt es bei einem aktiven Lieferanten die dritte Reklamation, wird er „Beobachtet“.
• Gibt es 6 Monate lang keine Reklamation, ist ein beobachteter Lieferant wieder aktiv.
• Gibt es bei einem beobachteten Lieferanten eine weitere Reklamation, wird er „Gesperrt“.
• Die Einkaufsleitung kann einen gesperrten Lieferanten wieder entsperren. Dann ist er aktiv.
• Ein gesperrter Lieferant kann gelöscht werden. Dann endet sein Lebenszyklus.`,
  hints:['Zustände: Neu, Aktiv, Beobachtet, Gesperrt – dazu Start- und Endzustand.',
    'Der Übergang von „Aktiv“ nach „Beobachtet“ hat eine Bedingung: „Reklamation [Anzahl = 3]“.',
    'Zwischen „Aktiv“ und „Beobachtet“ gibt es zwei Übergänge: „Reklamation [Anzahl = 3]“ hin und „6 Monate ohne Reklamation“ zurück.'],
  explain:'Ereignis und Bedingung werden kombiniert: Erst die dritte Reklamation führt nach „Beobachtet“. Gelöscht werden kann nur ein gesperrter Lieferant – deshalb führt nur von dort ein Übergang zum Endzustand.',
  alts:'Die Bedingung darf auch „[3. Reklamation]“ heißen. „Beobachtet“ darf auch „Unter Beobachtung“ heißen.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Neu',['neu','angelegt','neuer']],
    ['z2','state',2.4,1,'Aktiv',['aktiv','freigegeben']],
    ['z3','state',2.4,2.4,'Beobachtet',['beobacht','warnung','kritisch']],
    ['z4','state',1,2.4,'Gesperrt',['gesperrt','sperre','blockiert']],
    ['e','end',0,2.4]],
  edges:[['s','z1'],
    ['z1','z2','Freigabe durch Einkauf',{lk:[['freigabe','freigegeben','freigeb','geprueft','einkauf']]}],
    ['z2','z3','Reklamation [Anzahl = 3]',{lk:[['reklamation','beschwerde','mangel'],['3','drei','dritte']],pts:[[2.2,1.7]]}],
    ['z3','z2','6 Monate ohne Reklamation',{lk:[['monat','ohne','frist','zeitraum']],pts:[[2.6,1.7]]}],
    ['z3','z4','weitere Reklamation',{lk:[['reklamation','beschwerde','mangel']]}],
    ['z4','z2','entsperren',{lk:[['entsperr','freischalt','freigeb','freigegeben','leitung']]}],
    ['z4','e','löschen',{lk:[['loesch','entfern']]}]] },

{ id:'zst8', type:'state', level:2, title:'IT-Support-Ticket',
  text:`Im IT-Support durchläuft ein Ticket folgende Zustände:
• Ein neu erfasstes Ticket ist „Neu“. Wird es einem Mitarbeiter zugewiesen, ist es „In Bearbeitung“.
• Braucht der Mitarbeiter eine Information, stellt er eine Rückfrage. Das Ticket ist dann „Warten auf Kunde“. Kommt die Antwort, ist es wieder in Bearbeitung.
• Trägt der Mitarbeiter eine Lösung ein, ist das Ticket „Gelöst“.
• Meldet der Kunde, dass das Problem wieder auftritt, ist das Ticket wieder in Bearbeitung.
• Bestätigt der Kunde die Lösung, ist das Ticket „Geschlossen“ und der Lebenszyklus endet.`,
  hints:['Zustände: Neu, In Bearbeitung, Warten auf Kunde, Gelöst, Geschlossen.',
    'Zwischen „In Bearbeitung“ und „Warten auf Kunde“ gibt es zwei Übergänge: „Rückfrage gestellt“ und „Antwort erhalten“.',
    'Auch zwischen „In Bearbeitung“ und „Gelöst“ gibt es zwei Übergänge: „Lösung eingetragen“ und „Problem tritt erneut auf“.'],
  explain:'Ein Ticket kann mehrmals zwischen „In Bearbeitung“ und den Zuständen „Warten auf Kunde“ bzw. „Gelöst“ hin und her wechseln. Erst die Bestätigung des Kunden führt zum Ende.',
  alts:'„Geschlossen“ darf auch „Erledigt“ oder „Abgeschlossen“ heißen.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Neu',['neu','offen','erfasst']],
    ['z2','state',2.4,1,'In Bearbeitung',['bearbeit','arbeit']],
    ['z3','state',2.4,2.4,'Warten auf Kunde',['wart','rueckfrage']],
    ['z4','state',3.8,1,'Gelöst',['geloest','loesung']],
    ['z5','state',3.8,2.4,'Geschlossen',['geschlossen','erledigt','archiv']],
    ['e','end',3.8,3.4]],
  edges:[['s','z1'],
    ['z1','z2','Ticket zugewiesen',{lk:[['zugewies','zuweis','uebernomm','angenomm']]}],
    ['z2','z3','Rückfrage gestellt',{lk:[['rueckfrage','frage','info']],pts:[[2.2,1.7]]}],
    ['z3','z2','Antwort erhalten',{lk:[['antwort','info','rueckmeld']],pts:[[2.6,1.7]]}],
    ['z2','z4','Lösung eingetragen',{lk:[['loesung','geloest','behoben']],pts:[[3.1,0.7]]}],
    ['z4','z2','Problem tritt erneut auf',{lk:[['erneut','wieder','reopen','problem']],pts:[[3.1,1.3]]}],
    ['z4','z5','Kunde bestätigt',{lk:[['bestaetig','zufrieden','ok','frist']]}],
    ['z5','e']] },

{ id:'zst9', type:'state', level:2, title:'Druckauftrag',
  text:`Ein Druckauftrag in einem Netzwerkdrucker hat folgende Zustände:
• Ein neuer Auftrag ist „Wartend“. Ist der Drucker frei, wird der Auftrag „Druckend“.
• Ist während des Drucks das Papier leer, wird der Auftrag „Angehalten“. Wird Papier nachgelegt, druckt er weiter.
• Ist die letzte Seite gedruckt, ist der Auftrag „Fertig“ und der Lebenszyklus endet.
• Ein wartender oder angehaltener Auftrag kann abgebrochen werden. Er ist dann „Abgebrochen“ und der Lebenszyklus endet.`,
  hints:['Zustände: Wartend, Druckend, Angehalten, Fertig, Abgebrochen.',
    'Zwischen „Druckend“ und „Angehalten“ gibt es zwei Übergänge: „Papier leer“ und „Papier nachgelegt“.',
    'Zu „Abgebrochen“ führen zwei Übergänge „abbrechen“: von „Wartend“ und von „Angehalten“.'],
  explain:'Der Auftrag kann auf zwei Wegen enden: regulär über „Fertig“ oder über „Abgebrochen“. Ein Abbruch ist laut Aufgabe nur aus „Wartend“ und „Angehalten“ möglich, nicht während des Druckens.',
  alts:'Ein gemeinsamer Endzustand ist genauso richtig wie zwei Endzustände.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Wartend',['wartend','warteschlange','queue','wart']],
    ['z2','state',2.4,1,'Druckend',['druckend','drucken','druckvorgang']],
    ['z3','state',2.4,2.4,'Angehalten',['angehalten','pause','gestoppt','unterbroch']],
    ['z4','state',3.8,1,'Fertig',['fertig','gedruckt','erledigt','abgeschlossen']],
    ['e','end',3.8,2],
    ['z5','state',1,2.4,'Abgebrochen',['abgebrochen','storniert','geloescht','abbruch']],
    ['e2','end',1,3.4]],
  edges:[['s','z1'],
    ['z1','z2','Drucker frei',{lk:[['frei','bereit','verfuegbar']]}],
    ['z2','z3','Papier leer',{lk:[['papier','leer','stau']],pts:[[2.2,1.7]]}],
    ['z3','z2','Papier nachgelegt',{lk:[['nachgelegt','nachleg','eingelegt','aufgefuellt','fortsetz']],pts:[[2.6,1.7]]}],
    ['z2','z4','letzte Seite gedruckt',{lk:[['letzte','gedruckt','fertig','seiten']]}],
    ['z4','e'],
    ['z1','z5','abbrechen',{lk:[['abbrech','abbruch','storn','loesch']]}],
    ['z3','z5','abbrechen',{lk:[['abbrech','abbruch','storn','loesch']]}],
    ['z5','e2']] },

{ id:'zst10', type:'state', level:2, title:'Freigabe eines Dokuments',
  text:`In einem Dokumentenmanagementsystem hat ein Dokument folgende Zustände:
• Ein neues Dokument ist ein „Entwurf“. Ein Entwurf kann beliebig oft bearbeitet werden – er bleibt dabei ein Entwurf.
• Reicht der Autor den Entwurf zur Prüfung ein, ist das Dokument „In Prüfung“.
• Fordert der Prüfer Änderungen, ist es wieder ein Entwurf. Genehmigt der Prüfer das Dokument, ist es „Freigegeben“.
• Wird eine neue Version freigegeben, wird das alte Dokument „Archiviert“.
• Nach Ablauf der Aufbewahrungsfrist wird das archivierte Dokument gelöscht.`,
  hints:['Zustände: Entwurf, In Prüfung, Freigegeben, Archiviert – dazu Start- und Endzustand.',
    '„Bearbeiten“ ist ein Selbstübergang am Zustand „Entwurf“.',
    'Zwischen „Entwurf“ und „In Prüfung“ gibt es zwei Übergänge: „einreichen“ und „Änderungen gefordert“.'],
  explain:'Der Selbstübergang „bearbeiten“ zeigt: Das Ereignis tritt ein, aber der Zustand ändert sich nicht. Nach „In Prüfung“ entscheidet der Prüfer, ob es zurück in den Entwurf oder weiter zur Freigabe geht.',
  alts:'„In Prüfung“ darf auch „Review“ heißen, „Archiviert“ auch „Veraltet“.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Entwurf',['entwurf','draft']],
    ['z2','state',2.4,1,'In Prüfung',['pruefung','review','begutacht']],
    ['z3','state',3.8,1,'Freigegeben',['freigegeben','genehmigt','veroeffentlicht']],
    ['z4','state',3.8,2.4,'Archiviert',['archiv','veraltet']],
    ['e','end',3.8,3.4]],
  edges:[['s','z1'],
    ['z1','z1','bearbeiten',{lk:[['bearbeit','aender','speicher']]}],
    ['z1','z2','einreichen',{lk:[['einreich','pruef','vorleg','abgeb']],pts:[[1.7,0.7]]}],
    ['z2','z1','Änderungen gefordert',{lk:[['aender','ueberarbeit','korrektur','zurueck']],pts:[[1.7,1.3]]}],
    ['z2','z3','genehmigt',{lk:[['genehmig','freigeb','freigegeben','akzept','ok']]}],
    ['z3','z4','neue Version freigegeben',{lk:[['version','veraltet','archivier','ersetzt']]}],
    ['z4','e','Aufbewahrungsfrist abgelaufen',{lk:[['frist','aufbewahr','abgelaufen','loesch']]}]] },

{ id:'zst11', type:'state', level:2, title:'Sendungsverfolgung eines Pakets',
  text:`Ein Paketdienst zeigt den Status einer Sendung an:
• Hat der Absender das Paket online angemeldet, ist es „Angekündigt“.
• Wird das Paket abgegeben, ist es „Im Paketzentrum“. Wird es auf ein Fahrzeug geladen, ist es „In Zustellung“.
• Wird der Empfänger angetroffen, ist das Paket „Zugestellt“ und der Lebenszyklus endet.
• Wird der Empfänger nicht angetroffen, liegt das Paket „In der Filiale“. Holt der Empfänger es ab, ist es zugestellt.
• Wird es 7 Tage lang nicht abgeholt, wird es zurückgeschickt („Rücksendung“) und der Lebenszyklus endet.`,
  hints:['Zustände: Angekündigt, Im Paketzentrum, In Zustellung, Zugestellt, In der Filiale, Rücksendung.',
    'Von „In Zustellung“ gibt es zwei Übergänge: „Empfänger angetroffen“ → Zugestellt und „Empfänger nicht angetroffen“ → In der Filiale.',
    'Von „In der Filiale“ gibt es ebenfalls zwei Übergänge: „abgeholt“ → Zugestellt und „nach 7 Tagen“ → Rücksendung.'],
  explain:'Dasselbe Ziel („Zugestellt“) wird auf zwei Wegen erreicht: direkt oder über die Filiale. Zwei Endzustände sind möglich: nach „Zugestellt“ und nach „Rücksendung“.',
  alts:'Ein gemeinsamer Endzustand ist ebenfalls richtig. Statt „nach 7 Tagen“ ist auch „Frist abgelaufen“ richtig.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Angekündigt',['angekuendigt','angemeldet','erfasst']],
    ['z2','state',2.4,1,'Im Paketzentrum',['paketzentrum','zentrum','sortier','depot']],
    ['z3','state',3.8,1,'In Zustellung',['zustellung','unterwegs','fahrzeug','auslieferung']],
    ['z4','state',3.8,2.4,'Zugestellt',['zugestellt','geliefert','empfangen']],
    ['e','end',3.8,3.4],
    ['z5','state',2.4,2.4,'In der Filiale',['filiale','abholung','packstation']],
    ['z6','state',1,2.4,'Rücksendung',['ruecksend','retour','zurueck']],
    ['e2','end',1,3.4]],
  edges:[['s','z1'],
    ['z1','z2','Paket abgegeben',{lk:[['abgegeben','abgabe','eingeliefert','uebergeben']]}],
    ['z2','z3','auf Fahrzeug geladen',{lk:[['fahrzeug','geladen','verlad','tour']]}],
    ['z3','z4','Empfänger angetroffen',{lk:[['angetroffen','anwesend','uebergeben','zugestellt']]}],
    ['z3','z5','Empfänger nicht angetroffen',{lk:[['nicht','abwesend','niemand','kein']]}],
    ['z5','z4','abgeholt',{lk:[['abgeholt','abhol']]}],
    ['z5','z6','nach 7 Tagen',{lk:[['7','sieben','tage','frist']]}],
    ['z4','e'],['z6','e2']] },

{ id:'zst12', type:'state', level:2, title:'Streaming-Abonnement',
  text:`Ein Streamingdienst verwaltet Abonnements:
• Nach der Registrierung beginnt eine „Probephase“.
• Ist die Probephase abgelaufen, wird die erste Gebühr abgebucht und das Abo ist „Aktiv“.
• Am Monatsende wird bei einem aktiven Abo die Gebühr abgebucht – das Abo bleibt aktiv.
• Wird eine Zahlung abgelehnt, ist das Abo „Pausiert“. Wird die Zahlung nachgeholt, ist es wieder aktiv.
• Ein Abo in der Probephase oder ein aktives Abo kann gekündigt werden. Es ist dann „Gekündigt“.
• Am Ende der Laufzeit endet das gekündigte Abo.`,
  hints:['Zustände: Probephase, Aktiv, Pausiert, Gekündigt – dazu Start- und Endzustand.',
    'Ereignis und Aktion werden mit Schrägstrich getrennt: „Probephase abgelaufen / Gebühr abbuchen“. Am Monatsende gibt es einen Selbstübergang an „Aktiv“.',
    'Zu „Gekündigt“ führen zwei Übergänge „kündigen“: von „Probephase“ und von „Aktiv“.'],
  explain:'Der Selbstübergang „Monatsende / Gebühr abbuchen“ löst eine Aktion aus, ohne den Zustand zu wechseln. Zwischen „Aktiv“ und „Pausiert“ wechselt das Abo je nach Zahlung hin und her.',
  alts:'Die Aktion hinter dem Schrägstrich ist bei „Probephase abgelaufen“ empfohlen, aber nicht Pflicht.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Probephase',['probe','test','trial','gratis']],
    ['z2','state',2.4,1,'Aktiv',['aktiv','laufend','bezahlt']],
    ['z3','state',2.4,2.4,'Pausiert',['pausiert','pause','ruhend','ausgesetzt']],
    ['z4','state',1,2.4,'Gekündigt',['gekuendigt','kuendigung']],
    ['e','end',0,2.4]],
  edges:[['s','z1'],
    ['z1','z2','Probephase abgelaufen / Gebühr abbuchen',{lk:[['abgelaufen','ablauf','ende','vorbei','tage']]}],
    ['z2','z2','Monatsende / Gebühr abbuchen',{lk:[['monat','abbuch','gebuehr','verlaenger']]}],
    ['z2','z3','Zahlung abgelehnt',{lk:[['abgelehnt','geplatzt','gescheitert','fehl','zahlung']],pts:[[2.2,1.7]]}],
    ['z3','z2','Zahlung nachgeholt',{lk:[['nachgeholt','beglichen','bezahlt','zahlung']],pts:[[2.6,1.7]]}],
    ['z1','z4','kündigen',{lk:[['kuendig']]}],
    ['z2','z4','kündigen',{lk:[['kuendig']]}],
    ['z4','e','Laufzeitende',{lk:[['laufzeit','ende','ablauf','abgelaufen']]}]] },

{ id:'zst13', type:'state', level:2, title:'Waschmaschine',
  text:`Beschreibe die Steuerung einer Waschmaschine:
• Nach dem Einschalten ist die Maschine „Bereit“.
• Drückt man die Starttaste und die Tür ist geschlossen, beginnt das „Waschen“.
• Drückt man während des Waschens die Pausetaste, ist die Maschine „Pausiert“. Mit der Starttaste geht das Waschen weiter.
• Ist die Waschzeit abgelaufen, beginnt das „Schleudern“. Ist die Schleuderzeit abgelaufen, ist die Maschine „Fertig“.
• Wird die Tür geöffnet, ist die Maschine wieder bereit.
• Eine bereite Maschine kann ausgeschaltet werden.`,
  hints:['Zustände: Bereit, Waschen, Pausiert, Schleudern, Fertig – dazu Start- und Endzustand.',
    'Der Übergang „Bereit“ → „Waschen“ hat Ereignis UND Bedingung: „Starttaste [Tür geschlossen]“.',
    'Zwischen „Waschen“ und „Pausiert“ gibt es zwei Übergänge: „Pausetaste“ und „Starttaste“.'],
  explain:'Die Bedingung [Tür geschlossen] verhindert, dass die Maschine mit offener Tür startet. Der Ablauf Bereit → Waschen → Schleudern → Fertig → Bereit ist ein Kreislauf; nur aus „Bereit“ kann man ausschalten.',
  alts:'„Pausiert“ darf auch „Unterbrochen“ heißen. Die Bedingung darf auch [Tür zu] lauten.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Bereit',['bereit','standby']],
    ['z2','state',2.4,1,'Waschen',['waschen','waescht','waschgang','waschend']],
    ['z3','state',3.8,1,'Schleudern',['schleuder']],
    ['z4','state',3.8,2.4,'Fertig',['fertig','beendet']],
    ['z5','state',2.4,2.4,'Pausiert',['pausiert','pause','unterbroch','angehalten']],
    ['e','end',0,2]],
  edges:[['s','z1'],
    ['z1','z2','Starttaste [Tür geschlossen]',{lk:[['start','taste','programm'],['tuer','geschlossen','zu']]}],
    ['z2','z5','Pausetaste',{lk:[['pause','unterbrech','anhalt']],pts:[[2.2,1.7]]}],
    ['z5','z2','Starttaste',{lk:[['start','fortsetz','weiter']],pts:[[2.6,1.7]]}],
    ['z2','z3','Waschzeit abgelaufen',{lk:[['waschzeit','abgelaufen','zeit','ende']]}],
    ['z3','z4','Schleuderzeit abgelaufen',{lk:[['schleuder','zeit','abgelaufen','ende']]}],
    ['z4','z1','Tür geöffnet',{lk:[['tuer','oeffn','geoeffnet','entnomm']],pts:[[3.8,3.3],[1,3.3]]}],
    ['z1','e','ausschalten',{lk:[['ausschalt','aus','abschalt']]}]] },

{ id:'zst14', type:'state', level:2, src:'IHK AP2 2024', title:'Auslastung eines Bahnwagens',
  text:`Ein Verkehrsunternehmen zählt die Fahrgäste in jedem Wagen und zeigt die Auslastung an:
• Zu Beginn der Fahrt ist der Wagen „Leer“.
• Steigt ein Fahrgast ein, ist der Wagen „Normal“ besetzt.
• Steigt ein Fahrgast ein und die Anzahl erreicht die Kapazität, ist der Wagen „Voll“.
• Steigt in einem vollen Wagen ein Fahrgast aus, ist er wieder „Normal“.
• Steigt der letzte Fahrgast aus (Anzahl = 0), ist der Wagen wieder leer.
• Ist die Fahrt beendet, endet die Zählung für einen leeren Wagen.`,
  hints:['Zustände: Leer, Normal, Voll – dazu Start- und Endzustand.',
    'Übergänge mit Bedingung: „Einstieg [Anzahl = Kapazität]“ und „Ausstieg [Anzahl = 0]“.',
    'Zwischen „Leer“ und „Normal“ sowie zwischen „Normal“ und „Voll“ gibt es jeweils zwei Übergänge.'],
  explain:'Dasselbe Ereignis (Einstieg bzw. Ausstieg) führt nur dann zum Zustandswechsel, wenn die Bedingung erfüllt ist. Ein- und Ausstiege ohne Grenzwert ändern den Zustand „Normal“ nicht – diese Selbstübergänge darf man zeichnen, muss es aber nicht.',
  alts:'Selbstübergänge an „Normal“ („Einstieg“/„Ausstieg“) sind erlaubt. „Voll“ darf auch „Ausgelastet“ heißen.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Leer',['leer']],
    ['z2','state',2.4,1,'Normal',['normal','teilweise','mittel']],
    ['z3','state',3.8,1,'Voll',['voll','ueberfuellt','ausgelastet']],
    ['e','end',1,2.2]],
  edges:[['s','z1'],
    ['z1','z2','Einstieg',{lk:[['einst','zustieg','einsteig']],pts:[[1.7,0.7]]}],
    ['z2','z1','Ausstieg [Anzahl = 0]',{lk:[['ausst','aussteig'],['0','null','letzt']],pts:[[1.7,1.3]]}],
    ['z2','z3','Einstieg [Anzahl = Kapazität]',{lk:[['einst','zustieg','einsteig'],['kapazitaet','max','plaetze']],pts:[[3.1,0.7]]}],
    ['z3','z2','Ausstieg',{lk:[['ausst','aussteig']],pts:[[3.1,1.3]]}],
    ['z1','e','Fahrt beendet',{lk:[['fahrt','beendet','endstation','depot','ende']]}]] },

{ id:'zst15', type:'state', level:2, title:'Carsharing-Fahrzeug',
  text:`Ein Carsharing-Anbieter verwaltet seine Fahrzeuge:
• Ein neues Fahrzeug ist „Verfügbar“.
• Reserviert ein Kunde das Fahrzeug, ist es „Reserviert“. Wird die Reservierung storniert oder läuft sie nach 15 Minuten ab, ist es wieder verfügbar.
• Entriegelt der Kunde das reservierte Fahrzeug, ist es „In Fahrt“.
• Beendet der Kunde die Fahrt, ist das Fahrzeug wieder verfügbar.
• Meldet der Kunde während der Fahrt einen Schaden, ist das Fahrzeug „In Wartung“. Nach der Reparatur ist es wieder verfügbar.
• Ein verfügbares Fahrzeug kann ausgemustert werden. Dann endet sein Lebenszyklus.`,
  hints:['Zustände: Verfügbar, Reserviert, In Fahrt, In Wartung – dazu Start- und Endzustand.',
    'Zwischen „Verfügbar“ und „Reserviert“ gibt es zwei Übergänge: „reservieren“ und „storniert oder abgelaufen“.',
    'Von „In Fahrt“ gibt es zwei Übergänge: „Fahrt beenden“ → Verfügbar und „Schaden gemeldet“ → In Wartung.'],
  explain:'„Verfügbar“ ist der zentrale Zustand: Fast alle Wege führen dorthin zurück. Nur ein verfügbares Fahrzeug kann ausgemustert werden.',
  alts:'Statt „storniert oder abgelaufen“ dürfen auch zwei getrennte Übergänge gezeichnet werden.',
  nodes:[['s','start',0,1],
    ['z1','state',1,1,'Verfügbar',['verfuegbar','frei','bereit','abgestellt']],
    ['z2','state',2.4,1,'Reserviert',['reserviert','gebucht','vorgemerkt']],
    ['z3','state',2.4,2.4,'In Fahrt',['fahrt','unterwegs','gemietet','vermietet']],
    ['z4','state',1,2.4,'In Wartung',['wartung','werkstatt','reparatur','defekt']],
    ['e','end',0,0]],
  edges:[['s','z1'],
    ['z1','z2','reservieren',{lk:[['reservier','buch']],pts:[[1.7,0.7]]}],
    ['z2','z1','storniert oder abgelaufen',{lk:[['storn','abgelaufen','ablauf','15','abbruch']],pts:[[1.7,1.3]]}],
    ['z2','z3','entriegeln',{lk:[['entriegel','oeffn','start','losfahr']]}],
    ['z3','z1','Fahrt beenden',{lk:[['beend','abstell','zurueckgeb','ende']]}],
    ['z3','z4','Schaden gemeldet',{lk:[['schaden','defekt','unfall','meld']]}],
    ['z4','z1','repariert',{lk:[['repariert','reparatur','behoben','fertig','instand']]}],
    ['z1','e','ausmustern',{lk:[['ausmuster','verkauf','stillleg','entfern']]}]] },

/* ======================= ANWENDUNGSFALLDIAGRAMM ======================= */
{ id:'uc5', type:'usecase', level:2, src:'IHK AP2 2021', title:'Online-Terminbuchung in der Arztpraxis',
  text:`Eine Arztpraxis führt ein System zur Terminbuchung ein:
• Ein Patient kann einen Termin buchen und einen gebuchten Termin stornieren. Dafür muss er sich immer anmelden.
• Beim Buchen kann der Patient zusätzlich eine bestimmte Terminart wählen (z. B. Vorsorge).
• Ein Praxismitarbeiter kann sich die Tagesliste der Termine anzeigen lassen.
• Ein Praxismitarbeiter kann Ressourcen (Räume, Geräte) planen. Dabei wird immer die Tagesliste angezeigt.`,
  hints:['Zwei Akteure: Patient und Praxismitarbeiter. Alle Anwendungsfälle liegen in der Systemgrenze „Terminbuchung“.',
    '„Immer“ → «include»: „Termin buchen“ und „Termin stornieren“ binden „Anmelden“ ein. „Ressourcen planen“ bindet „Tagesliste anzeigen“ ein.',
    '„Zusätzlich / kann“ → «extend»: „Terminart wählen“ erweitert „Termin buchen“. Der Pfeil zeigt zum erweiterten Anwendungsfall.'],
  explain:'«include» bedeutet: Der Teilschritt wird IMMER ausgeführt (Pfeil vom Basis-Anwendungsfall zum eingebundenen). «extend» bedeutet: optional (Pfeil vom erweiternden zum Basis-Anwendungsfall).',
  alts:'„Anmelden“ darf auch „Einloggen“ heißen. Der Praxismitarbeiter darf zusätzlich direkt mit „Tagesliste anzeigen“ verbunden sein.',
  nodes:[['sys','system',0,0,'Terminbuchung',['termin','praxis','system','online'],{box:[300,15,560,500]}],
    ['P','actor',0,1.4,'Patient',['patient','kunde']],
    ['M','actor',0,3.9,'Praxismitarbeiter',['mitarbeiter','personal','arzthelfer','mfa','empfang']],
    ['u1','usecase',1.6,0.7,'Termin buchen',['buch','reservier','vereinbar']],
    ['u2','usecase',1.6,2.1,'Termin stornieren',['storn','absag','loesch']],
    ['u3','usecase',3.2,1.4,'Anmelden',['anmeld','login','einlogg','authentif']],
    ['u4','usecase',3.2,0.2,'Terminart wählen',['terminart','art','behandlung','vorsorge']],
    ['u5','usecase',1.6,3.4,'Tagesliste anzeigen',['liste','tagesliste','uebersicht']],
    ['u6','usecase',3.2,4.3,'Ressourcen planen',['ressourc','raum','raeume','geraet','planen']]],
  edges:[['P','u1'],['P','u2'],['M','u6'],
    ['u1','u3','',{k:'include'}],['u2','u3','',{k:'include'}],['u4','u1','',{k:'extend'}],['u6','u5','',{k:'include'}]] },

{ id:'uc6', type:'usecase', level:2, src:'IHK AP2 2025', title:'Tischreservierung im Restaurant',
  text:`Ein Restaurant bietet eine Online-Tischreservierung an:
• Ein Gast kann einen Tisch reservieren und eine Reservierung stornieren.
• Beim Reservieren gibt der Gast immer seine E-Mail-Adresse an. Optional kann er Sonderwünsche angeben (z. B. Kinderstuhl).
• Ein Firmenkunde ist ein besonderer Gast: Er kann alles, was ein Gast kann, und zusätzlich ein Firmenkonto anlegen.
• Ein Mitarbeiter des Restaurants kann die Reservierungen verwalten. Dazu muss er sich immer anmelden.`,
  hints:['Drei Akteure: Gast, Firmenkunde, Mitarbeiter. Zwischen Firmenkunde und Gast besteht eine Generalisierung (Pfeil mit leerer Dreieckspitze zum Gast).',
    '«include»: „Tisch reservieren“ → „E-Mail-Adresse angeben“ und „Reservierungen verwalten“ → „Anmelden“.',
    '«extend»: „Sonderwünsche angeben“ erweitert „Tisch reservieren“. Der Firmenkunde ist nur mit „Firmenkonto anlegen“ verbunden – den Rest erbt er.'],
  explain:'Durch die Generalisierung erbt der Firmenkunde alle Anwendungsfälle des Gastes. Man verbindet ihn deshalb nur mit dem, was er zusätzlich darf.',
  alts:'Die Generalisierung darf auch zwischen Akteuren innerhalb einer Gruppe stehen. „Anmelden“ darf „Einloggen“ heißen.',
  nodes:[['sys','system',0,0,'Tischreservierung',['reservierung','restaurant','system','tisch'],{box:[300,30,560,490]}],
    ['G','actor',0,1.4,'Gast',['gast','kunde','besucher','privatkunde']],
    ['F','actor',0,3.6,'Firmenkunde',['firmenkunde','firma','geschaeftskunde','unternehmen']],
    ['M','actor',4.6,3.6,'Mitarbeiter',['mitarbeiter','personal','kellner','service']],
    ['u1','usecase',1.6,0.8,'Tisch reservieren',['reservieren','buchen','tisch']],
    ['u2','usecase',1.6,2.1,'Reservierung stornieren',['storn','absag','loesch']],
    ['u3','usecase',1.6,3.6,'Firmenkonto anlegen',['konto','registr','anleg']],
    ['u4','usecase',3.2,0.3,'E-Mail-Adresse angeben',['mail','adresse','kontakt']],
    ['u5','usecase',3.2,1.5,'Sonderwünsche angeben',['sonderwunsch','sonderwuensch','wunsch','wuensch','kinderstuhl']],
    ['u6','usecase',3.2,2.9,'Reservierungen verwalten',['verwalt','bearbeit','pflegen']],
    ['u7','usecase',3.2,4.2,'Anmelden',['anmeld','login','einlogg','authentif']]],
  edges:[['G','u1'],['G','u2'],['F','u3'],['M','u6'],['F','G','',{k:'gen'}],
    ['u1','u4','',{k:'include'}],['u5','u1','',{k:'extend'}],['u6','u7','',{k:'include'}]] },

{ id:'uc7', type:'usecase', level:2, title:'Carsharing-App',
  text:`Ein Carsharing-Anbieter entwickelt eine App:
• Ein Kunde kann sich registrieren. Dabei wird immer sein Führerschein geprüft.
• Ein Kunde kann ein Fahrzeug reservieren und eine Fahrt beenden.
• Beim Beenden einer Fahrt wird immer bezahlt. Die Bezahlung übernimmt ein externer Zahlungsdienst.
• Beim Beenden einer Fahrt kann der Kunde optional einen Schaden melden.
• Ein Servicemitarbeiter kann Fahrzeuge warten.`,
  hints:['Drei Akteure: Kunde, Servicemitarbeiter und der externe Zahlungsdienst (ein anderes System ist auch ein Akteur).',
    '«include»: „Registrieren“ → „Führerschein prüfen“ und „Fahrt beenden“ → „Bezahlen“. Der Zahlungsdienst ist mit „Bezahlen“ verbunden.',
    '«extend»: „Schaden melden“ erweitert „Fahrt beenden“.'],
  explain:'Ein externes System wird als Akteur außerhalb der Systemgrenze gezeichnet und mit dem Anwendungsfall verbunden, an dem es beteiligt ist. Pflichtschritte → «include», optionale → «extend».',
  alts:'Der Zahlungsdienst darf auch „Bank“ oder „Zahlungssystem“ heißen.',
  nodes:[['sys','system',0,0,'Carsharing-App',['carsharing','app','system'],{box:[300,55,560,475]}],
    ['K','actor',0,1.8,'Kunde',['kunde','nutzer','fahrer','mitglied']],
    ['S','actor',0,4.4,'Servicemitarbeiter',['service','mitarbeiter','techniker','werkstatt']],
    ['Z','actor',4.6,2.6,'Zahlungsdienst',['zahlungsdienst','zahlungssystem','bank','payment','zahlungsanbieter','paypal']],
    ['u1','usecase',1.6,0.6,'Registrieren',['registr','konto']],
    ['u2','usecase',1.6,1.8,'Fahrzeug reservieren',['reservier','buch']],
    ['u3','usecase',1.6,3.0,'Fahrt beenden',['beend','abschliess','rueckgab','abstell']],
    ['u4','usecase',1.6,4.4,'Fahrzeug warten',['wart','pfleg','reinig','repar']],
    ['u5','usecase',3.2,0.6,'Führerschein prüfen',['fuehrerschein','pruef','verifizier']],
    ['u6','usecase',3.2,3.8,'Schaden melden',['schaden','meld']],
    ['u7','usecase',3.2,2.6,'Bezahlen',['bezahl','zahl','abrechn']]],
  edges:[['K','u1'],['K','u2'],['K','u3'],['S','u4'],['u7','Z'],
    ['u1','u5','',{k:'include'}],['u3','u7','',{k:'include'}],['u6','u3','',{k:'extend'}]] },

{ id:'uc8', type:'usecase', level:2, title:'Online-Lernplattform',
  text:`Eine Weiterbildungsfirma betreibt eine Lernplattform:
• Ein Teilnehmer kann einen Kurs buchen, Lektionen ansehen und einen Abschlusstest ablegen.
• Beim Ansehen einer Lektion kann der Teilnehmer optional eine Frage stellen.
• Hat der Teilnehmer den Abschlusstest bestanden, wird zusätzlich ein Zertifikat ausgestellt.
• Ein Dozent kann Kurse erstellen.
• Ein Administrator ist ein besonderer Dozent: Er kann alles, was ein Dozent kann, und zusätzlich Benutzer verwalten.`,
  hints:['Drei Akteure: Teilnehmer, Dozent, Administrator. Der Administrator erbt vom Dozenten (Generalisierung).',
    '«extend»: „Frage stellen“ erweitert „Lektion ansehen“, „Zertifikat ausstellen“ erweitert „Abschlusstest ablegen“.',
    'Das Zertifikat kommt nur bei bestandenem Test – also nicht immer. Darum «extend» und nicht «include».'],
  explain:'Die Bedingung „wenn bestanden“ macht das Zertifikat zu einer optionalen Erweiterung (extend). Der Administrator wird nur mit „Benutzer verwalten“ verbunden; „Kurs erstellen“ erbt er vom Dozenten.',
  alts:'Die Bedingung [Test bestanden] darf als Notiz am extend-Pfeil stehen.',
  nodes:[['sys','system',0,0,'Lernplattform',['lernplattform','plattform','system','lern'],{box:[300,45,560,547]}],
    ['T','actor',0,1.7,'Teilnehmer',['teilnehmer','student','lernend','schueler']],
    ['D','actor',4.6,4.0,'Dozent',['dozent','lehrer','trainer','tutor','referent']],
    ['A','actor',4.6,5.3,'Administrator',['admin','verwalter']],
    ['u1','usecase',1.6,0.5,'Kurs buchen',['buch','einschreib','kauf']],
    ['u2','usecase',1.6,1.7,'Lektion ansehen',['lektion','video','ansehen','lern']],
    ['u3','usecase',1.6,2.9,'Abschlusstest ablegen',['test','pruefung','abschluss','quiz']],
    ['u4','usecase',3.2,1.2,'Frage stellen',['frage']],
    ['u5','usecase',3.2,2.9,'Zertifikat ausstellen',['zertifikat','urkunde','bescheinigung','nachweis']],
    ['u6','usecase',3.2,4.0,'Kurs erstellen',['erstell','anleg','hochlad','konzip']],
    ['u7','usecase',3.2,5.1,'Benutzer verwalten',['benutzer','nutzer','verwalt','konten']]],
  edges:[['T','u1'],['T','u2'],['T','u3'],['D','u6'],['A','u7'],['A','D','',{k:'gen'}],
    ['u4','u2','',{k:'extend'}],['u5','u3','',{k:'extend'}]] },

{ id:'uc9', type:'usecase', level:2, title:'Fitnessstudio-App',
  text:`Ein Fitnessstudio führt eine App ein:
• Ein Mitglied kann das Studio betreten. Dabei wird immer die Mitgliedskarte geprüft.
• Ein Mitglied kann einen Kurs reservieren. Ist der Kurs voll, kann es sich zusätzlich auf die Warteliste setzen lassen.
• Ein Mitglied kann seinen Trainingsplan ansehen.
• Ein Trainer erstellt die Trainingspläne.
• Ein Interessent (noch kein Mitglied) kann ein Probetraining vereinbaren.`,
  hints:['Drei Akteure: Mitglied, Trainer, Interessent.',
    '«include»: „Studio betreten“ → „Mitgliedskarte prüfen“.',
    '«extend»: „Auf Warteliste setzen“ erweitert „Kurs reservieren“ (nur wenn der Kurs voll ist).'],
  explain:'Die Prüfung der Mitgliedskarte findet bei jedem Betreten statt → «include». Die Warteliste nur, wenn der Kurs voll ist → «extend».',
  alts:'„Trainingsplan ansehen“ und „Trainingsplan erstellen“ sind zwei verschiedene Anwendungsfälle mit verschiedenen Akteuren.',
  nodes:[['sys','system',0,0,'Fitnessstudio-App',['fitness','studio','app','system'],{box:[300,55,560,475]}],
    ['M','actor',0,1.8,'Mitglied',['mitglied','kunde','sportler']],
    ['I','actor',0,4.4,'Interessent',['interessent','neukunde','besucher','gast']],
    ['T','actor',4.6,3.2,'Trainer',['trainer','coach','mitarbeiter']],
    ['u1','usecase',1.6,0.6,'Studio betreten',['betret','eintritt','einlass','check']],
    ['u2','usecase',1.6,1.8,'Kurs reservieren',['kurs']],
    ['u3','usecase',1.6,3.0,'Trainingsplan ansehen',['ansehen','anzeig','einseh','abruf']],
    ['u4','usecase',1.6,4.4,'Probetraining vereinbaren',['probe','termin']],
    ['u5','usecase',3.2,0.6,'Mitgliedskarte prüfen',['karte','pruef']],
    ['u6','usecase',3.2,1.8,'Auf Warteliste setzen',['warteliste','warte','nachrueck']],
    ['u7','usecase',3.2,3.2,'Trainingsplan erstellen',['erstell','anleg','schreib']]],
  edges:[['M','u1'],['M','u2'],['M','u3'],['I','u4'],['T','u7'],
    ['u1','u5','',{k:'include'}],['u6','u2','',{k:'extend'}]] },

{ id:'uc10', type:'usecase', level:2, title:'IT-Ticketsystem',
  text:`Ein Unternehmen führt ein Ticketsystem für IT-Störungen ein:
• Ein Anwender kann eine Störung melden und den Status seines Tickets abfragen.
• Beim Melden wählt er immer eine Kategorie. Optional kann er einen Screenshot anhängen.
• Auch ein externes Monitoringsystem kann Störungen automatisch melden.
• Ein Support-Techniker ist auch ein Anwender. Zusätzlich kann er Tickets bearbeiten.
• Beim Bearbeiten kann der Support-Techniker ein Ticket optional eskalieren.`,
  hints:['Drei Akteure: Anwender, Support-Techniker (erbt vom Anwender) und Monitoringsystem.',
    '„Störung melden“ hat zwei Akteure: den Anwender und das Monitoringsystem.',
    '«include»: „Störung melden“ → „Kategorie wählen“. «extend»: „Screenshot anhängen“ → „Störung melden“ und „Ticket eskalieren“ → „Ticket bearbeiten“.'],
  explain:'Ein Anwendungsfall darf mit mehreren Akteuren verbunden sein. Durch die Generalisierung darf der Support-Techniker auch melden und abfragen, ohne dass man ihn extra verbindet.',
  alts:'Das Monitoringsystem darf rechts oder links stehen. „Ticket eskalieren“ darf auch „an 2nd Level weiterleiten“ heißen.',
  nodes:[['sys','system',0,0,'Ticketsystem',['ticket','system','helpdesk'],{box:[300,15,560,475]}],
    ['A','actor',0,1.5,'Anwender',['anwender','mitarbeiter','benutzer','nutzer']],
    ['S','actor',0,4.0,'Support-Techniker',['support','techniker','helpdesk','servicedesk']],
    ['M','actor',4.6,1.0,'Monitoringsystem',['monitoring','ueberwachung','nagios']],
    ['u1','usecase',1.6,1.0,'Störung melden',['stoerung','melden','problem','fehler']],
    ['u2','usecase',1.6,2.3,'Ticketstatus abfragen',['status','abfrag','verfolg']],
    ['u3','usecase',1.6,4.0,'Ticket bearbeiten',['bearbeit','loes']],
    ['u4','usecase',3.2,2.2,'Kategorie wählen',['kategorie','einordn','prioritaet']],
    ['u5','usecase',3.2,0.1,'Screenshot anhängen',['screenshot','anhang','anhaeng','datei','bild']],
    ['u6','usecase',3.2,4.0,'Ticket eskalieren',['eskal','weiterleit']]],
  edges:[['A','u1'],['A','u2'],['S','u3'],['u1','M'],['S','A','',{k:'gen'}],
    ['u1','u4','',{k:'include'}],['u5','u1','',{k:'extend'}],['u6','u3','',{k:'extend'}]] },

{ id:'uc11', type:'usecase', level:2, title:'Paketstation',
  text:`Ein Paketdienst stellt Paketstationen auf:
• Ein Kunde kann ein Paket abholen. Dazu gibt er immer einen Abholcode ein.
• Ein Kunde kann ein Paket versenden. Dabei bezahlt er immer das Porto. Optional kann er eine Versicherung dazubuchen.
• Ein Zusteller kann Pakete einlegen und Retouren entnehmen. Für beides muss er sich immer am Terminal anmelden.`,
  hints:['Zwei Akteure: Kunde und Zusteller.',
    '«include»: „Paket abholen“ → „Abholcode eingeben“, „Paket versenden“ → „Porto bezahlen“. „Paket einlegen“ und „Retouren entnehmen“ binden beide „Anmelden“ ein.',
    '«extend»: „Versicherung dazubuchen“ erweitert „Paket versenden“.'],
  explain:'„Anmelden“ ist ein gemeinsamer Pflicht-Teilschritt von zwei Anwendungsfällen und wird deshalb nur einmal gezeichnet und zweimal per «include» eingebunden.',
  alts:'„Anmelden“ darf auch „Zusteller authentifizieren“ heißen.',
  nodes:[['sys','system',0,0,'Paketstation',['paketstation','station','packstation','system'],{box:[300,55,560,510]}],
    ['K','actor',0,1.3,'Kunde',['kunde','empfaenger','absender','nutzer']],
    ['Z','actor',0,4.2,'Zusteller',['zusteller','bote','paketbote','kurier']],
    ['u1','usecase',1.6,0.6,'Paket abholen',['abhol']],
    ['u2','usecase',1.6,1.9,'Paket versenden',['versend','verschick','aufgeb']],
    ['u3','usecase',1.6,3.6,'Paket einlegen',['einleg','einlager','befuell']],
    ['u4','usecase',1.6,4.8,'Retouren entnehmen',['retour','entnehm','ruecksend']],
    ['u5','usecase',3.2,0.6,'Abholcode eingeben',['code','pin','eingeb']],
    ['u6','usecase',3.2,1.9,'Porto bezahlen',['porto','bezahl','zahl']],
    ['u7','usecase',3.2,3.0,'Versicherung dazubuchen',['versicher']],
    ['u8','usecase',3.2,4.2,'Anmelden',['anmeld','login','authentif','ausweis']]],
  edges:[['K','u1'],['K','u2'],['Z','u3'],['Z','u4'],
    ['u1','u5','',{k:'include'}],['u2','u6','',{k:'include'}],['u7','u2','',{k:'extend'}],
    ['u3','u8','',{k:'include'}],['u4','u8','',{k:'include'}]] },

{ id:'uc12', type:'usecase', level:2, title:'Hotelverwaltung',
  text:`Ein Hotel führt eine neue Software ein:
• Ein Gast kann ein Zimmer buchen und eine Buchung stornieren.
• Beim Buchen wird immer die Verfügbarkeit geprüft. Optional kann der Gast ein Frühstück hinzufügen.
• Ein Rezeptionist kann einen Gast einchecken und auschecken.
• Beim Auschecken wird immer die Rechnung erstellt.`,
  hints:['Zwei Akteure: Gast und Rezeptionist.',
    '«include»: „Zimmer buchen“ → „Verfügbarkeit prüfen“ und „Gast auschecken“ → „Rechnung erstellen“.',
    '«extend»: „Frühstück hinzufügen“ erweitert „Zimmer buchen“.'],
  explain:'Die Prüfung der Verfügbarkeit und die Rechnung gehören jedes Mal dazu → «include». Das Frühstück ist freiwillig → «extend».',
  alts:'„Rezeptionist“ darf auch „Empfang“ oder „Hotelmitarbeiter“ heißen.',
  nodes:[['sys','system',0,0,'Hotelverwaltung',['hotel','verwaltung','system'],{box:[300,30,560,496]}],
    ['G','actor',0,1.2,'Gast',['gast','kunde','reisend']],
    ['R','actor',0,3.8,'Rezeptionist',['rezeption','empfang','mitarbeiter','hotelier']],
    ['u1','usecase',1.6,0.6,'Zimmer buchen',['buch','reservier']],
    ['u2','usecase',1.6,1.8,'Buchung stornieren',['storn','absag']],
    ['u3','usecase',1.6,3.2,'Gast einchecken',['einchec','checkin','check in','anreise']],
    ['u4','usecase',1.6,4.4,'Gast auschecken',['ausche','checkout','check out','abreise']],
    ['u5','usecase',3.2,0.3,'Verfügbarkeit prüfen',['verfuegbar','pruef']],
    ['u6','usecase',3.2,1.5,'Frühstück hinzufügen',['fruehstueck','verpflegung','halbpension']],
    ['u7','usecase',3.2,4.4,'Rechnung erstellen',['rechnung','abrechn']]],
  edges:[['G','u1'],['G','u2'],['R','u3'],['R','u4'],
    ['u1','u5','',{k:'include'}],['u6','u1','',{k:'extend'}],['u4','u7','',{k:'include'}]] },

{ id:'uc13', type:'usecase', level:2, title:'Parkhaus',
  text:`Ein Parkhaus wird modernisiert:
• Ein Autofahrer kann in das Parkhaus einfahren. Dabei zieht er immer ein Ticket.
• Ein Autofahrer kann die Parkgebühr bezahlen und ausfahren. Beim Bezahlen kann er optional eine Quittung drucken.
• Ein Dauerparker ist ein besonderer Autofahrer: Er kann zusätzlich seine Dauerkarte verlängern.
• Der Betreiber kann die Tarife ändern und sich die Belegung anzeigen lassen.`,
  hints:['Drei Akteure: Autofahrer, Dauerparker (erbt vom Autofahrer) und Betreiber.',
    '«include»: „Einfahren“ → „Ticket ziehen“. «extend»: „Quittung drucken“ → „Parkgebühr bezahlen“.',
    'Der Dauerparker wird nur mit „Dauerkarte verlängern“ verbunden – den Rest erbt er über die Generalisierung.'],
  explain:'Die Generalisierung zwischen Akteuren spart Linien: Alles, was der Autofahrer darf, darf auch der Dauerparker.',
  alts:'„Einfahren“ darf auch „Parkhaus betreten“ heißen.',
  nodes:[['sys','system',0,0,'Parkhaus',['parkhaus','park','system'],{box:[300,45,560,490]}],
    ['A','actor',0,1.6,'Autofahrer',['autofahrer','fahrer','kunde','besucher']],
    ['D','actor',0,3.8,'Dauerparker',['dauerparker','dauer','abonnent','mieter']],
    ['B','actor',4.6,3.9,'Betreiber',['betreiber','verwalt','mitarbeiter','admin']],
    ['u1','usecase',1.6,0.5,'Einfahren',['einfahr','einfahrt']],
    ['u2','usecase',1.6,1.6,'Parkgebühr bezahlen',['gebuehr','bezahl','zahl']],
    ['u3','usecase',1.6,2.7,'Ausfahren',['ausfahr','ausfahrt','verlass']],
    ['u4','usecase',1.6,3.8,'Dauerkarte verlängern',['verlaenger','dauerkarte']],
    ['u5','usecase',3.2,0.5,'Ticket ziehen',['ticket','ziehen']],
    ['u6','usecase',3.2,1.6,'Quittung drucken',['quittung','druck']],
    ['u7','usecase',3.2,3.3,'Tarife ändern',['tarif','preis']],
    ['u8','usecase',3.2,4.5,'Belegung anzeigen',['belegung','auslastung','freie','plaetze']]],
  edges:[['A','u1'],['A','u2'],['A','u3'],['D','u4'],['B','u7'],['B','u8'],['D','A','',{k:'gen'}],
    ['u1','u5','',{k:'include'}],['u6','u2','',{k:'extend'}]] },

{ id:'uc14', type:'usecase', level:2, title:'Essens-Lieferdienst',
  text:`Ein Lieferdienst entwickelt eine Bestell-App:
• Ein Kunde kann Essen bestellen, seine Bestellung verfolgen und eine Bewertung abgeben.
• Beim Bestellen gibt der Kunde immer eine Lieferadresse an und bezahlt immer.
• Beim Bezahlen kann der Kunde optional Trinkgeld geben.
• Ein Restaurant nimmt die Bestellung an.
• Ein Fahrer liefert die Bestellung aus.`,
  hints:['Drei Akteure: Kunde, Restaurant und Fahrer.',
    '«include»: „Essen bestellen“ bindet „Lieferadresse angeben“ und „Bezahlen“ ein.',
    '«extend»: „Trinkgeld geben“ erweitert „Bezahlen“ – auch ein eingebundener Anwendungsfall darf erweitert werden.'],
  explain:'Ein Anwendungsfall kann mehrere «include» haben. „Trinkgeld geben“ erweitert „Bezahlen“, weil es nur beim Bezahlen und nur freiwillig passiert.',
  alts:'Das Restaurant darf links oder rechts stehen.',
  nodes:[['sys','system',0,0,'Liefer-App',['liefer','app','system','bestell'],{box:[300,25,560,520]}],
    ['K','actor',0,1.8,'Kunde',['kunde','besteller','nutzer']],
    ['R','actor',4.6,3.4,'Restaurant',['restaurant','koch','kueche','gastronom']],
    ['F','actor',4.6,4.6,'Fahrer',['fahrer','kurier','lieferant','bote']],
    ['u1','usecase',1.6,0.8,'Essen bestellen',['essen','speise','gericht']],
    ['u2','usecase',1.6,2.0,'Bestellung verfolgen',['verfolg','status','tracking']],
    ['u3','usecase',1.6,3.2,'Bewertung abgeben',['bewert','rezension','sterne','feedback']],
    ['u4','usecase',3.2,0.2,'Lieferadresse angeben',['adresse']],
    ['u5','usecase',3.2,1.3,'Bezahlen',['bezahl','zahl','kasse']],
    ['u6','usecase',3.2,2.3,'Trinkgeld geben',['trinkgeld','tip']],
    ['u7','usecase',3.2,3.4,'Bestellung annehmen',['annehm','zubereit','akzept']],
    ['u8','usecase',3.2,4.6,'Bestellung ausliefern',['ausliefer','zustell','bring']]],
  edges:[['K','u1'],['K','u2'],['K','u3'],['R','u7'],['F','u8'],
    ['u1','u4','',{k:'include'}],['u1','u5','',{k:'include'}],['u6','u5','',{k:'extend'}]] },

{ id:'uc15', type:'usecase', level:2, title:'Digitale Notenverwaltung',
  text:`Eine Schule führt eine digitale Notenverwaltung ein:
• Ein Lehrer kann Noten eintragen. Optional kann er dabei einen Kommentar hinzufügen.
• Ein Klassenlehrer ist ein besonderer Lehrer: Er kann zusätzlich Zeugnisse erstellen. Dabei wird immer der Notendurchschnitt berechnet.
• Schüler und Erziehungsberechtigte können die Noten einsehen.
• Für „Noten eintragen“ und „Noten einsehen“ muss man sich immer anmelden.`,
  hints:['Vier Akteure: Lehrer, Klassenlehrer (erbt vom Lehrer), Schüler, Erziehungsberechtigte.',
    '„Noten einsehen“ ist mit zwei Akteuren verbunden: Schüler und Erziehungsberechtigte.',
    '«include»: „Noten eintragen“ → „Anmelden“, „Noten einsehen“ → „Anmelden“, „Zeugnis erstellen“ → „Durchschnitt berechnen“. «extend»: „Kommentar hinzufügen“ → „Noten eintragen“.'],
  explain:'Ein gemeinsamer Pflichtschritt („Anmelden“) wird von zwei Anwendungsfällen eingebunden. Die Generalisierung Klassenlehrer → Lehrer vererbt „Noten eintragen“.',
  alts:'„Erziehungsberechtigte“ darf auch „Eltern“ heißen.',
  nodes:[['sys','system',0,0,'Notenverwaltung',['noten','schule','system','verwaltung'],{box:[300,45,560,490]}],
    ['L','actor',0,1.2,'Lehrer',['lehrer','lehrkraft','fachlehrer']],
    ['KL','actor',0,3.4,'Klassenlehrer',['klassenlehrer','klassenleitung']],
    ['S','actor',4.6,2.0,'Schüler',['schueler','lernend']],
    ['E','actor',4.6,3.6,'Erziehungsberechtigte',['eltern','erziehungsberecht','mutter','vater']],
    ['u1','usecase',1.6,0.6,'Noten eintragen',['eintrag','erfass','vergeb']],
    ['u2','usecase',1.6,3.4,'Zeugnis erstellen',['zeugnis']],
    ['u3','usecase',3.2,2.8,'Noten einsehen',['einseh','ansehen','anzeig','abruf']],
    ['u4','usecase',2.4,1.7,'Anmelden',['anmeld','login','einlogg']],
    ['u5','usecase',3.2,0.5,'Kommentar hinzufügen',['kommentar','bemerkung','notiz']],
    ['u6','usecase',2.4,4.5,'Durchschnitt berechnen',['durchschnitt','schnitt','mittel','berechn']]],
  edges:[['L','u1'],['KL','u2'],['S','u3'],['E','u3'],['KL','L','',{k:'gen'}],
    ['u1','u4','',{k:'include'}],['u3','u4','',{k:'include'}],['u2','u6','',{k:'include'}],['u5','u1','',{k:'extend'}]] },

/* ======================= KLASSENDIAGRAMM ======================= */
{ id:'cls5', type:'class', level:2, src:'IHK AP2 2021', title:'Benutzerverwaltung mit Anmeldeprotokoll',
  text:`Für ein Kundenportal soll die Benutzerverwaltung modelliert werden:
• Ein Benutzer hat eine E-Mail-Adresse und einen Passwort-Hash. Er kann ein Passwort verschlüsseln und ein eingegebenes Passwort prüfen (Ergebnis: wahr/falsch).
• Jeder Benutzer hat genau eine Rolle. Eine Rolle (mit Bezeichnung) kann beliebig vielen Benutzern zugeordnet sein.
• Zu jedem Benutzer werden beliebig viele Anmeldeversuche protokolliert (Zeitpunkt, erfolgreich ja/nein). Wird der Benutzer gelöscht, werden auch seine Protokolleinträge gelöscht.`,
  hints:['Drei Klassen: Benutzer, Rolle, Anmeldeprotokoll.',
    '„Wird mit gelöscht“ → Komposition (gefüllte Raute am Benutzer).',
    'Multiplizitäten: Benutzer 0..* – 1 Rolle, Benutzer 1 – 0..* Anmeldeprotokoll. Methoden: verschluesselePasswort(pw): String, pruefePasswort(pw): boolean.'],
  explain:'Die Protokolleinträge können ohne Benutzer nicht existieren → Komposition. Die Rolle existiert unabhängig → normale Assoziation. Attribute sind privat (-), Methoden öffentlich (+).',
  alts:'Methodennamen dürfen englisch sein (encryptPassword, validatePassword). Statt 0..* ist auch * richtig.',
  classes:[['B',0,0,'Benutzer',['benutzer','user','nutzer','konto'],['- email: String','- passwortHash: String'],['+ verschluesselePasswort(pw: String): String','+ pruefePasswort(pw: String): boolean'],{ak:[['mail'],['passwort','hash','kennwort']],ok:[['verschluessel','encrypt','hash'],['pruef','validier','check','verify']]}],
    ['R',1,0,'Rolle',['rolle','role','berechtigung'],['- bezeichnung: String'],[],{ak:[['bezeichnung','name','titel']]}],
    ['P',0,1.1,'Anmeldeprotokoll',['protokoll','log','anmeldeversuch','versuch'],['- zeitpunkt: DateTime','- erfolgreich: boolean'],[],{ak:[['zeit','datum'],['erfolg','status','ergebnis']]}]],
  rels:[['B','R','assoc',{sm:'0..*',tm:'1'}],['P','B','comp',{sm:'0..*',tm:'1'}]] },

{ id:'cls6', type:'class', level:2, src:'IHK AP2 2022', title:'Smart Meter mit Beobachter-Muster',
  text:`Ein Stromzähler (Smart Meter) soll andere Programmteile informieren, sobald sich der Zählerstand ändert (Beobachter-Muster / Observer):
• Ein Stromzähler hat einen Zählerstand. Er kann Beobachter registrieren und alle registrierten Beobachter benachrichtigen.
• „Beobachter“ ist eine Schnittstelle (Interface) mit der Methode aktualisieren(wert).
• Die Klassen Display und Abrechnung implementieren die Schnittstelle Beobachter.
• Ein Stromzähler kennt beliebig viele Beobachter. Jeder Beobachter ist genau einem Stromzähler zugeordnet.`,
  hints:['Vier Elemente: Stromzaehler, «interface» Beobachter, Display, Abrechnung.',
    'Display und Abrechnung „implementieren“ die Schnittstelle → Realisierung (gestrichelte Linie mit leerer Dreieckspitze zum Interface).',
    'Den Stereotyp «interface» trägst du rechts im Feld „Stereotyp“ ein. Stromzaehler 1 – 0..* Beobachter.'],
  explain:'Beim Beobachter-Muster kennt der Zähler nur die Schnittstelle, nicht die konkreten Klassen. Neue Beobachter können ergänzt werden, ohne den Zähler zu ändern.',
  alts:'Die Beziehung Stromzaehler → Beobachter darf gerichtet, ungerichtet oder als Aggregation gezeichnet werden. Englische Namen (Observer, update) sind erlaubt.',
  classes:[['Z',0,0,'Stromzaehler',['zaehler','smartmeter','meter','strom'],['- zaehlerstand: double'],['+ registrieren(b: Beobachter)','+ benachrichtigen()'],{ak:[['stand','wert','verbrauch']],ok:[['registr','anmeld','hinzufueg','attach','add'],['benachricht','notify','informier']]}],
    ['I',1,0,'Beobachter',['beobachter','observer'],[],['+ aktualisieren(wert: double)'],{ok:[['aktualis','update']],stereo:'interface'}],
    ['A',0.5,1.1,'Display',['display','anzeige','bildschirm'],[],['+ aktualisieren(wert: double)'],{ok:[['aktualis','update']]}],
    ['AB',1.5,1.1,'Abrechnung',['abrechnung','rechnung','billing'],[],['+ aktualisieren(wert: double)'],{ok:[['aktualis','update']]}]],
  rels:[['Z','I','dirassoc',{sm:'1',tm:'0..*',alt:['assoc','agg']}],['A','I','real'],['AB','I','real']] },

{ id:'cls7', type:'class', level:2, src:'IHK AP2 2023', title:'Besucherarten im Freizeitpark',
  text:`Ein Freizeitpark unterscheidet verschiedene Besucherarten:
• Jeder Besucher hat einen Namen und ein Alter. Jeder Besucher kann seinen Preis berechnen und angeben, ob er den Express-Eingang nutzen darf.
• „Besucher“ ist abstrakt – es gibt nur Standardbesucher, Premiumbesucher und VIP-Besucher.
• Jede dieser drei Klassen berechnet ihren Preis auf eigene Weise (Polymorphie). Der VIP-Besucher legt zusätzlich selbst fest, ob er den Express-Eingang nutzen darf.
• Ein Besucher besitzt beliebig viele Tickets. Jedes Ticket (mit Datum) gehört genau einem Besucher.`,
  hints:['Fünf Klassen: Besucher (abstrakt), Standardbesucher, Premiumbesucher, VIP-Besucher, Ticket.',
    'Die drei Besucherarten erben von „Besucher“ (Generalisierung, leere Dreieckspitze zur Oberklasse). Markiere „Besucher“ rechts als abstrakt.',
    'Wiederhole geerbte Attribute (name, alter) NICHT in den Unterklassen. Überschriebene Methoden (berechnePreis) stehen dagegen erneut in der Unterklasse.'],
  explain:'Polymorphie: Alle Unterklassen haben berechnePreis(), aber jede rechnet anders. Darum steht die Methode in der Oberklasse UND in jeder Unterklasse. Geerbte Attribute stehen nur in der Oberklasse.',
  alts:'Englische Methodennamen (calculatePrice, isExpressEntry) sind erlaubt. Besucher–Ticket darf gerichtet sein.',
  classes:[['B',1,0,'Besucher',['besucher','gast'],['- name: String','- alter: int'],['+ berechnePreis(): double','+ hatExpressEingang(): boolean'],{ak:[['name'],['alter','geburt']],ok:[['preis','price'],['express','eingang','vorrang']],abstract:true}],
    ['S',0,1.1,'Standardbesucher',['standardbesucher','standard','normal'],[],['+ berechnePreis(): double'],{ok:[['preis','price']]}],
    ['P',1,1.1,'Premiumbesucher',['premiumbesucher','premium'],[],['+ berechnePreis(): double'],{ok:[['preis','price']]}],
    ['V',2,1.1,'VIP-Besucher',['vipbesucher','vip'],[],['+ berechnePreis(): double','+ hatExpressEingang(): boolean'],{ok:[['preis','price'],['express','eingang','vorrang']]}],
    ['T',2,0,'Ticket',['ticket','karte','eintritt'],['- datum: Date'],[],{ak:[['datum','gueltig','tag']]}]],
  rels:[['S','B','gen'],['P','B','gen'],['V','B','gen'],['B','T','assoc',{sm:'1',tm:'0..*',alt:['dirassoc']}]] },

{ id:'cls8', type:'class', level:2, src:'IHK AP2 2024', title:'Liniennetz im Nahverkehr',
  text:`Ein Verkehrsunternehmen modelliert sein Liniennetz:
• Eine Linie hat eine Nummer. Sie fährt mindestens zwei Haltestellen an. Eine Haltestelle (mit Namen) wird von mindestens einer Linie angefahren.
• Zu einer Linie gibt es beliebig viele Fahrten. Jede Fahrt (mit Abfahrtszeit) gehört zu genau einer Linie.
• Jede Fahrt wird mit genau einem Fahrzeug durchgeführt. Ein Fahrzeug (Kennzeichen, Kapazität) kann beliebig viele Fahrten durchführen.`,
  hints:['Vier Klassen: Linie, Haltestelle, Fahrt, Fahrzeug.',
    'Linie – Haltestelle ist eine Viele-zu-viele-Beziehung: 1..* auf der Seite der Linie, 2..* auf der Seite der Haltestelle.',
    'Fahrt 0..* – 1 Linie und Fahrt 0..* – 1 Fahrzeug.'],
  explain:'Die Multiplizität steht immer bei der Klasse, deren Anzahl sie beschreibt: „mindestens zwei Haltestellen“ → 2..* an der Haltestelle.',
  alts:'Statt 0..* ist auch * richtig. Die Assoziationen dürfen gerichtet sein.',
  classes:[['H',0,0,'Haltestelle',['haltestelle','halt','station'],['- name: String'],[],{ak:[['name','bezeichnung']]}],
    ['L',1,0,'Linie',['linie'],['- nummer: String'],[],{ak:[['nummer','nr','bezeichnung','name']]}],
    ['F',1,1.1,'Fahrt',['fahrt'],['- abfahrtszeit: Time'],[],{ak:[['abfahrt','zeit','uhrzeit','start']]}],
    ['FZ',2,1.1,'Fahrzeug',['fahrzeug','bus','bahn','zug'],['- kennzeichen: String','- kapazitaet: int'],[],{ak:[['kennzeichen','nummer'],['kapazitaet','plaetze','sitz']]}]],
  rels:[['L','H','assoc',{sm:'1..*',tm:'2..*'}],['F','L','assoc',{sm:'0..*',tm:'1',alt:['dirassoc']}],['F','FZ','assoc',{sm:'0..*',tm:'1',alt:['dirassoc']}]] },

{ id:'cls9', type:'class', level:2, src:'IHK AP2 2024', title:'Betriebshof, Fahrzeuge und Fahrer',
  text:`Ein Busunternehmen verwaltet Fahrzeuge und Personal:
• Ein Betriebshof (mit Adresse) hat beliebig viele Fahrzeuge. Ein Fahrzeug gehört zu genau einem Betriebshof. Wird ein Betriebshof aufgelöst, bleiben die Fahrzeuge bestehen.
• Jedes Fahrzeug (mit Kennzeichen) hat genau einen Fahrzeugtyp. Ein Fahrzeugtyp (mit Bezeichnung, z. B. Gelenkbus) gilt für beliebig viele Fahrzeuge.
• Ein Fahrer hat einen Namen und eine Personalnummer. Er darf mindestens einen Fahrzeugtyp fahren. Ein Fahrzeugtyp darf von beliebig vielen Fahrern gefahren werden.
• Ein Fahrer kann prüfen, ob er einen bestimmten Fahrzeugtyp fahren darf.`,
  hints:['Vier Klassen: Betriebshof, Fahrzeug, Fahrzeugtyp, Fahrer.',
    '„Bleiben bestehen“ → Aggregation (leere Raute am Betriebshof), keine Komposition.',
    'Fahrzeug 0..* – 1 Fahrzeugtyp, Fahrer 0..* – 1..* Fahrzeugtyp. Methode: darfFahren(typ: Fahrzeugtyp): boolean.'],
  explain:'Aggregation: Die Teile (Fahrzeuge) existieren auch ohne das Ganze (Betriebshof) weiter. Bei einer Komposition würden sie mit gelöscht.',
  alts:'Fahrzeug–Fahrzeugtyp darf gerichtet sein. Die Methode darf englisch heißen (canDrive).',
  classes:[['D',0,0,'Betriebshof',['betriebshof','depot','hof'],['- adresse: String'],[],{ak:[['adresse','ort','name']]}],
    ['FZ',1,0,'Fahrzeug',['fahrzeug','bus'],['- kennzeichen: String'],[],{ak:[['kennzeichen','nummer']]}],
    ['T',2,0,'Fahrzeugtyp',['fahrzeugtyp','typ','modell'],['- bezeichnung: String'],[],{ak:[['bezeichnung','name']]}],
    ['FA',2,1.1,'Fahrer',['fahrer','personal','mitarbeiter'],['- name: String','- personalnummer: int'],['+ darfFahren(typ: Fahrzeugtyp): boolean'],{ak:[['name'],['personalnummer','nummer','nr']],ok:[['darf','berecht','fahren','pruef']]}]],
  rels:[['FZ','D','agg',{sm:'0..*',tm:'1'}],['FZ','T','assoc',{sm:'0..*',tm:'1',alt:['dirassoc']}],['FA','T','assoc',{sm:'0..*',tm:'1..*',alt:['dirassoc']}]] },

{ id:'cls10', type:'class', level:2, src:'IHK AP2 2026', title:'Bestellungen beim Lieferanten',
  text:`Ein Großhändler bestellt Waren bei seinen Lieferanten:
• Eine Bestellung hat eine Bestellnummer und ein Datum und kann ihre Summe berechnen.
• Eine Bestellung besteht aus mindestens einer Bestellposition. Wird die Bestellung gelöscht, werden auch die Positionen gelöscht.
• Eine Bestellposition hat eine Menge und verweist auf genau ein Produkt. Ein Produkt (Bezeichnung, Preis) kann in beliebig vielen Positionen vorkommen.
• Jede Bestellung geht an genau einen Lieferanten. Ein Lieferant (mit Namen) erhält beliebig viele Bestellungen.
• Ein Lieferant liefert beliebig viele Produkte. Jedes Produkt wird von mindestens einem Lieferanten geliefert.`,
  hints:['Vier Klassen: Bestellung, Bestellposition, Produkt, Lieferant.',
    'Bestellung – Bestellposition ist eine Komposition (gefüllte Raute an der Bestellung) mit 1..* an der Position.',
    'Weitere Multiplizitäten: Position 0..* – 1 Produkt, Bestellung 0..* – 1 Lieferant, Lieferant 1..* – 0..* Produkt.'],
  explain:'Die Positionen sind Teile der Bestellung und haben ohne sie keinen Sinn → Komposition. Produkte und Lieferanten existieren unabhängig → Assoziationen.',
  alts:'Position → Produkt darf gerichtet sein. Statt 0..* ist auch * richtig.',
  classes:[['B',0,0,'Bestellung',['bestellung','auftrag','order'],['- bestellnummer: int','- datum: Date'],['+ berechneSumme(): double'],{ak:[['nummer','nr'],['datum']],ok:[['summe','gesamt','betrag','berechn']]}],
    ['P',1,0,'Bestellposition',['position','posten','zeile'],['- menge: int'],[],{ak:[['menge','anzahl','stueck']]}],
    ['PR',2,0,'Produkt',['produkt','artikel','ware'],['- bezeichnung: String','- preis: double'],[],{ak:[['bezeichnung','name'],['preis']]}],
    ['L',1,1.1,'Lieferant',['lieferant','hersteller','zulieferer'],['- name: String'],[],{ak:[['name','firma']]}]],
  rels:[['P','B','comp',{sm:'1..*',tm:'1'}],['P','PR','dirassoc',{sm:'0..*',tm:'1',alt:['assoc']}],['B','L','assoc',{sm:'0..*',tm:'1',alt:['dirassoc']}],['L','PR','assoc',{sm:'1..*',tm:'0..*'}]] },

{ id:'cls11', type:'class', level:2, src:'IHK AP2 2026', title:'Skonto-Berechnung mit Strategie',
  text:`Eine Buchhaltungssoftware soll Skonto flexibel berechnen (Strategie-Muster):
• Eine Rechnung hat einen Betrag und ein Rechnungsdatum. Sie kann den Zahlbetrag berechnen.
• Jede Rechnung verwendet genau eine Skonto-Strategie. Eine Strategie kann von beliebig vielen Rechnungen verwendet werden.
• „SkontoStrategie“ ist eine Schnittstelle (Interface) mit der Methode berechneSkonto(betrag).
• Die Klasse OhneSkonto und die Klasse MitSkonto implementieren diese Schnittstelle. MitSkonto hat zusätzlich einen Prozentsatz und eine Frist in Tagen.`,
  hints:['Vier Elemente: Rechnung, «interface» SkontoStrategie, OhneSkonto, MitSkonto.',
    'OhneSkonto und MitSkonto sind über eine Realisierung (gestrichelt, leere Dreieckspitze) mit dem Interface verbunden.',
    'Rechnung 0..* – 1 SkontoStrategie. Beide Klassen enthalten die Methode berechneSkonto(betrag: double): double.'],
  explain:'Die Rechnung kennt nur die Schnittstelle. Welche Berechnung tatsächlich läuft, hängt vom konkreten Objekt ab – so kann man neue Skonto-Regeln ergänzen, ohne die Rechnung zu ändern.',
  alts:'Die Assoziation Rechnung → SkontoStrategie darf gerichtet oder ungerichtet sein.',
  classes:[['R',0,0,'Rechnung',['rechnung','beleg','invoice'],['- betrag: double','- rechnungsdatum: Date'],['+ berechneZahlbetrag(): double'],{ak:[['betrag','summe'],['datum']],ok:[['zahlbetrag','zahl','berechn','gesamt']]}],
    ['I',1,0,'SkontoStrategie',['skontostrategie','strategie','skonto'],[],['+ berechneSkonto(betrag: double): double'],{ok:[['skonto','rabatt','berechn']],stereo:'interface'}],
    ['O',0.5,1.1,'OhneSkonto',['ohneskonto','ohne'],[],['+ berechneSkonto(betrag: double): double'],{ok:[['skonto','rabatt','berechn']]}],
    ['M',1.5,1.1,'MitSkonto',['mitskonto','prozent'],['- prozentsatz: double','- frist: int'],['+ berechneSkonto(betrag: double): double'],{ak:[['prozent','satz','rate'],['frist','tage']],ok:[['skonto','rabatt','berechn']]}]],
  rels:[['R','I','dirassoc',{sm:'0..*',tm:'1',alt:['assoc']}],['O','I','real'],['M','I','real']] },

{ id:'cls12', type:'class', level:2, title:'Arztpraxis',
  text:`Eine Arztpraxis verwaltet Patienten, Ärzte und Termine:
• Jede Person hat einen Namen und eine Telefonnummer. „Person“ ist abstrakt.
• Ein Patient ist eine Person mit einer Versichertennummer. Ein Arzt ist eine Person mit einem Fachgebiet.
• Ein Termin hat ein Datum und eine Uhrzeit und kann verschoben werden.
• Jeder Termin gehört zu genau einem Patienten und zu genau einem Arzt. Patienten und Ärzte haben beliebig viele Termine.`,
  hints:['Vier Klassen: Person (abstrakt), Patient, Arzt, Termin.',
    'Patient und Arzt erben von Person. Name und Telefon stehen nur in Person.',
    'Termin 0..* – 1 Patient und Termin 0..* – 1 Arzt. Methode: verschieben(neu: DateTime).'],
  explain:'Gemeinsame Attribute (Name, Telefon) werden in die abstrakte Oberklasse ausgelagert. Der Termin verbindet Patient und Arzt.',
  alts:'„Arzt“ darf auch „Aerztin“ oder „Doktor“ heißen.',
  classes:[['PE',1,0,'Person',['person','mensch'],['- name: String','- telefon: String'],[],{ak:[['name'],['telefon','tel']],abstract:true}],
    ['PA',0,1.1,'Patient',['patient'],['- versichertennummer: String'],[],{ak:[['versicher','kasse']]}],
    ['AR',2,1.1,'Arzt',['arzt','aerztin','doktor','mediziner'],['- fachgebiet: String'],[],{ak:[['fach','gebiet','spezial']]}],
    ['T',1,2.2,'Termin',['termin'],['- datum: Date','- uhrzeit: Time'],['+ verschieben(neu: DateTime)'],{ak:[['datum','tag'],['uhrzeit','zeit']],ok:[['verschieb','aender']]}]],
  rels:[['PA','PE','gen'],['AR','PE','gen'],['T','PA','assoc',{sm:'0..*',tm:'1',alt:['dirassoc']}],['T','AR','assoc',{sm:'0..*',tm:'1',alt:['dirassoc']}]] },

{ id:'cls13', type:'class', level:2, title:'Stadtbibliothek',
  text:`Eine Stadtbibliothek verleiht Bücher und DVDs:
• Jedes Medium hat einen Titel und eine Signatur. „Medium“ ist abstrakt.
• Ein Buch ist ein Medium mit ISBN und Autor. Eine DVD ist ein Medium mit einer Laufzeit.
• Ein Leser hat einen Namen und eine Ausweisnummer.
• Eine Ausleihe hat ein Ausleihdatum und ein Rückgabedatum und kann verlängert werden.
• Ein Leser hat beliebig viele Ausleihen. Jede Ausleihe gehört zu genau einem Leser und betrifft genau ein Medium. Ein Medium kann beliebig oft ausgeliehen werden.`,
  hints:['Fünf Klassen: Medium (abstrakt), Buch, DVD, Leser, Ausleihe.',
    'Buch und DVD erben von Medium. Titel und Signatur stehen nur in Medium.',
    'Leser 1 – 0..* Ausleihe, Ausleihe 0..* – 1 Medium. Methode: verlaengern().'],
  explain:'Die Ausleihe ist eine eigene Klasse, weil sie eigene Daten (Datumsangaben) und Verhalten (verlängern) hat. Sie verbindet Leser und Medium.',
  alts:'Statt der Klasse Ausleihe ist auch eine Assoziationsklasse richtig. Die Assoziationen dürfen gerichtet sein.',
  classes:[['M',1,0,'Medium',['medium','medien'],['- titel: String','- signatur: String'],[],{ak:[['titel','name'],['signatur','inventar']],abstract:true}],
    ['B',0.5,1.1,'Buch',['buch'],['- isbn: String','- autor: String'],[],{ak:[['isbn'],['autor','verfasser']]}],
    ['D',1.5,1.1,'DVD',['dvd','film','video'],['- laufzeit: int'],[],{ak:[['laufzeit','dauer','minuten']]}],
    ['A',2,0,'Ausleihe',['ausleihe','leihe','verleih'],['- ausleihdatum: Date','- rueckgabedatum: Date'],['+ verlaengern()'],{ak:[['ausleih','leihdatum','start'],['rueckgabe','frist','ende']],ok:[['verlaenger']]}],
    ['L',3,0,'Leser',['leser','nutzer','kunde','mitglied'],['- name: String','- ausweisnummer: int'],[],{ak:[['name'],['ausweis','nummer']]}]],
  rels:[['B','M','gen'],['D','M','gen'],['A','M','assoc',{sm:'0..*',tm:'1',alt:['dirassoc']}],['L','A','assoc',{sm:'1',tm:'0..*'}]] },

{ id:'cls14', type:'class', level:2, title:'Hotelbuchung',
  text:`Ein Hotelbuchungssystem soll modelliert werden:
• Ein Hotel hat einen Namen und eine Sternezahl. Es besteht aus mindestens einem Zimmer. Wird das Hotel gelöscht, werden auch seine Zimmer gelöscht.
• Ein Zimmer hat eine Nummer und einen Preis pro Nacht. Es kann prüfen, ob es in einem Zeitraum frei ist.
• Eine Buchung hat ein Anreise- und ein Abreisedatum und kann ihren Preis berechnen. Eine Buchung umfasst mindestens ein Zimmer; ein Zimmer kann beliebig oft gebucht werden.
• Ein Gast (Name, E-Mail) hat beliebig viele Buchungen. Jede Buchung gehört genau einem Gast.`,
  hints:['Vier Klassen: Hotel, Zimmer, Buchung, Gast.',
    'Hotel – Zimmer ist eine Komposition (gefüllte Raute am Hotel), 1..* am Zimmer.',
    'Buchung 0..* – 1..* Zimmer, Gast 1 – 0..* Buchung. Methoden: istFrei(von, bis): boolean, berechnePreis(): double.'],
  explain:'Zimmer gehören fest zu einem Hotel (Komposition). Buchungen verbinden Gäste mit Zimmern; eine Buchung kann mehrere Zimmer umfassen.',
  alts:'Die Assoziationen dürfen gerichtet sein. Statt 0..* ist auch * richtig.',
  classes:[['H',0,0,'Hotel',['hotel'],['- name: String','- sterne: int'],[],{ak:[['name'],['sterne','kategorie']]}],
    ['Z',1,0,'Zimmer',['zimmer','raum'],['- nummer: int','- preisProNacht: double'],['+ istFrei(von: Date, bis: Date): boolean'],{ak:[['nummer','nr'],['preis']],ok:[['frei','verfueg']]}],
    ['B',2,0,'Buchung',['buchung','reservierung'],['- anreise: Date','- abreise: Date'],['+ berechnePreis(): double'],{ak:[['anreise','ankunft','start'],['abreise','ende']],ok:[['preis','betrag','kosten','summe']]}],
    ['G',3,0,'Gast',['gast','kunde'],['- name: String','- email: String'],[],{ak:[['name'],['mail']]}]],
  rels:[['Z','H','comp',{sm:'1..*',tm:'1'}],['B','Z','assoc',{sm:'0..*',tm:'1..*',alt:['dirassoc']}],['G','B','assoc',{sm:'1',tm:'0..*'}]] },

{ id:'cls15', type:'class', level:2, title:'Mitarbeiter, Abteilungen und Projekte',
  text:`Ein IT-Dienstleister verwaltet seine Mitarbeiter und Projekte:
• Eine Abteilung hat eine Bezeichnung und mindestens einen Mitarbeiter. Jeder Mitarbeiter gehört zu genau einer Abteilung.
• Ein Mitarbeiter hat einen Namen und ein Gehalt und kann seinen Bonus berechnen.
• Ein Mitarbeiter arbeitet in beliebig vielen Projekten mit. An jedem Projekt arbeitet mindestens ein Mitarbeiter.
• Ein Projekt hat einen Titel und ein Budget und gehört zu genau einem Kunden. Ein Kunde (mit Firmenname) kann beliebig viele Projekte beauftragen.`,
  hints:['Vier Klassen: Abteilung, Mitarbeiter, Projekt, Kunde.',
    'Mitarbeiter 1..* – 1 Abteilung und Mitarbeiter 1..* – 0..* Projekt.',
    'Projekt 0..* – 1 Kunde. Methode: berechneBonus(): double.'],
  explain:'Die Multiplizität steht bei der Klasse, deren Anzahl sie angibt: „mindestens ein Mitarbeiter“ → 1..* beim Mitarbeiter.',
  alts:'Die Assoziationen dürfen Namen haben (z. B. „arbeitet in“). Statt 0..* ist auch * richtig.',
  classes:[['A',0,0,'Abteilung',['abteilung','bereich','team'],['- bezeichnung: String'],[],{ak:[['bezeichnung','name']]}],
    ['M',1,0,'Mitarbeiter',['mitarbeiter','angestellt','personal'],['- name: String','- gehalt: double'],['+ berechneBonus(): double'],{ak:[['name'],['gehalt','lohn']],ok:[['bonus','praemie']]}],
    ['P',2,0,'Projekt',['projekt'],['- titel: String','- budget: double'],[],{ak:[['titel','name','bezeichnung'],['budget','kosten']]}],
    ['K',3,0,'Kunde',['kunde','auftraggeber'],['- firmenname: String'],[],{ak:[['name','firma']]}]],
  rels:[['M','A','assoc',{sm:'1..*',tm:'1'}],['M','P','assoc',{sm:'1..*',tm:'0..*'}],['P','K','assoc',{sm:'0..*',tm:'1',alt:['dirassoc']}]] },

/* ======================= SEQUENZDIAGRAMM ======================= */
{ id:'seq5', type:'sequence', level:2, src:'IHK AP2 2024', title:'Fahrplanauskunft mit Cache',
  text:`Eine App fragt bei einem Webservice den Fahrplan einer Linie ab. Beteiligt sind: :App, :WebService und :Datenbank.
1. Die App ruft beim WebService getFahrplan(linie) auf.
2. Der WebService sieht zuerst in seinem eigenen Zwischenspeicher nach: getCache(linie) (eine Nachricht an sich selbst).
3. Ist der Fahrplan im Cache vorhanden, antwortet der WebService der App sofort mit dem Fahrplan.
4. Sonst lädt der WebService den Fahrplan aus der Datenbank (ladeFahrplan(linie)), die Datenbank antwortet mit dem Fahrplan, der WebService legt ihn mit setCache(fahrplan) in seinem Cache ab und antwortet dann der App.`,
  hints:['Drei Lebenslinien: :App, :WebService, :Datenbank.',
    'getCache und setCache sind Selbstnachrichten: Der Pfeil beginnt und endet an der Lebenslinie des WebService.',
    'Schritt 3 und 4 kommen in ein alt-Fragment: oben [im Cache vorhanden] mit der Antwort, unten [else] mit Datenbankzugriff, setCache und Antwort.'],
  explain:'Das alt-Fragment zeigt zwei sich ausschließende Wege. Selbstnachrichten stehen für Methoden, die ein Objekt bei sich selbst aufruft.',
  alts:'Die Antworten dürfen als Rückantwort (gestrichelt) oder als normale Nachricht gezeichnet werden. Die Bedingung darf [Treffer] heißen.',
  lifelines:[['A','lifeline',0,':App',['app','client','anwendung','frontend']],
    ['W','lifeline',1,':WebService',['webservice','service','server','api']],
    ['D','lifeline',2,':Datenbank',['datenbank','db','database']]],
  msgs:[['A','W','sync','getFahrplan(linie)',{kw:['fahrplan','abfrag','hole','get']}],
    ['W','W','sync','getCache(linie)',{kw:['getcache','lese','such','pruef']}],
    ['W','A','ret','fahrplan',{alt:['sync','async']}],
    ['W','D','sync','ladeFahrplan(linie)',{kw:['lade','select','abfrag','query','hole','lese']}],
    ['D','W','ret','fahrplan',{}],
    ['W','W','sync','setCache(fahrplan)',{kw:['setcache','speicher','schreib','ablegen','put']}],
    ['W','A','ret','fahrplan',{alt:['sync','async']}]],
  frags:[{op:'alt',g1:'[im Cache vorhanden]',g2:'[else]',from:2,to:6,split:3,ops:['alt']}] },

{ id:'seq6', type:'sequence', level:2, src:'IHK AP2 2025', title:'Medikationsplan mit Wechselwirkungsprüfung',
  text:`Ein Arzt erstellt in der Praxissoftware einen Medikationsplan. Beteiligt sind: Arzt, :Praxissoftware und :Patientenakte.
1. Der Arzt ruft erstellePlan(patient) auf.
2. Die Praxissoftware holt die Medikamente des Patienten aus der Patientenakte (holeMedikamente(patient)). Die Akte antwortet mit der Liste.
3. Für jedes Medikament der Liste prüft die Software Wechselwirkungen (pruefeWechselwirkung(m) – eine Nachricht an sich selbst).
4. Nur wenn dabei eine Wechselwirkung gefunden wurde, schickt die Software dem Arzt eine Warnung (asynchron).
5. Zum Schluss erhält der Arzt den Medikationsplan.`,
  hints:['Drei Lebenslinien: Arzt (Akteur), :Praxissoftware, :Patientenakte.',
    '„Für jedes …“ → Fragment loop um die Selbstnachricht pruefeWechselwirkung(m).',
    '„Nur wenn …“ → Fragment opt um die Warnung. Asynchrone Nachrichten haben eine offene Pfeilspitze.'],
  explain:'loop wiederholt den Inhalt, opt führt ihn höchstens einmal aus – nur wenn die Bedingung erfüllt ist. Beide Fragmente brauchen eine Bedingung in eckigen Klammern.',
  alts:'Die Warnung darf auch als synchrone Nachricht gezeichnet werden. Die Bedingung der Schleife darf [für jedes Medikament] oder [m in Liste] heißen.',
  lifelines:[['AR','lifelineActor',0,'Arzt',['arzt','aerztin','doktor','mediziner']],
    ['S','lifeline',1,':Praxissoftware',['software','praxis','system','anwendung']],
    ['P','lifeline',2,':Patientenakte',['akte','patientenakte','datenbank','kartei']]],
  msgs:[['AR','S','sync','erstellePlan(patient)',{kw:['plan','erstell','medikation']}],
    ['S','P','sync','holeMedikamente(patient)',{kw:['hole','lade','medikament','lese']}],
    ['P','S','ret','liste',{}],
    ['S','S','sync','pruefeWechselwirkung(m)',{kw:['wechselwirk','pruef','interaktion']}],
    ['S','AR','async','warnung(m)',{kw:['warn','hinweis','meldung'],alt:['sync','ret']}],
    ['S','AR','ret','plan',{alt:['sync','async']}]],
  frags:[{op:'loop',g1:'[für jedes Medikament]',from:3,to:3,split:4,ops:['loop']},
    {op:'opt',g1:'[Wechselwirkung gefunden]',from:4,to:4,split:5,ops:['opt']}] },

{ id:'seq7', type:'sequence', level:2, src:'IHK AP2 2021', title:'Anmeldung am Kundenportal',
  text:`Ein Benutzer meldet sich am Kundenportal an. Beteiligt sind: Benutzer, :LoginMaske, :Benutzerverwaltung und :Datenbank.
1. Der Benutzer gibt E-Mail und Passwort ein: anmelden(email, pw).
2. Die LoginMaske ruft bei der Benutzerverwaltung pruefeLogin(email, pw) auf.
3. Die Benutzerverwaltung liest den Benutzer aus der Datenbank (leseBenutzer(email)). Die Datenbank antwortet mit dem Benutzer.
4. Die Benutzerverwaltung vergleicht das Passwort (pruefePasswort(pw) – an sich selbst) und antwortet der LoginMaske mit dem Ergebnis.
5. Ist der Login erfolgreich, zeigt die LoginMaske die Startseite an. Sonst zeigt sie eine Fehlermeldung.`,
  hints:['Vier Lebenslinien: Benutzer (Akteur), :LoginMaske, :Benutzerverwaltung, :Datenbank.',
    'pruefePasswort(pw) ist eine Selbstnachricht der Benutzerverwaltung.',
    'Schritt 5 ist ein alt-Fragment: [Login erfolgreich] → Startseite, [else] → Fehlermeldung.'],
  explain:'Die Antworten laufen in umgekehrter Reihenfolge zurück: Datenbank → Benutzerverwaltung → LoginMaske → Benutzer. Erst danach wird entschieden, was angezeigt wird.',
  alts:'Die Antworten an den Benutzer dürfen auch als normale Nachrichten gezeichnet werden.',
  lifelines:[['B','lifelineActor',0,'Benutzer',['benutzer','user','kunde','nutzer']],
    ['M','lifeline',1,':LoginMaske',['maske','login','formular','oberflaeche','gui']],
    ['V','lifeline',2,':Benutzerverwaltung',['verwaltung','benutzerverwaltung','auth','controller']],
    ['D','lifeline',3,':Datenbank',['datenbank','db','database']]],
  msgs:[['B','M','sync','anmelden(email, pw)',{kw:['anmeld','einlog','login']}],
    ['M','V','sync','pruefeLogin(email, pw)',{kw:['pruef','login','validier','check']}],
    ['V','D','sync','leseBenutzer(email)',{kw:['lese','hole','select','such','lade']}],
    ['D','V','ret','benutzer',{}],
    ['V','V','sync','pruefePasswort(pw)',{kw:['passwort','hash','vergleich']}],
    ['V','M','ret','ergebnis',{}],
    ['M','B','ret','Startseite',{kw:['start','willkommen','erfolg','dashboard'],alt:['sync','async']}],
    ['M','B','ret','Fehlermeldung',{kw:['fehler','falsch','ungueltig','meldung'],alt:['sync','async']}]],
  frags:[{op:'alt',g1:'[Login erfolgreich]',g2:'[else]',from:6,to:7,split:7,ops:['alt']}] },

{ id:'seq8', type:'sequence', level:2, src:'IHK AP2 2022', title:'Smart Meter benachrichtigt Beobachter',
  text:`Ein Stromzähler benachrichtigt seine Beobachter (Beobachter-Muster). Beteiligt sind: :Stromzaehler, :Display, :Abrechnung und :Datenbank.
1. Der Stromzähler speichert einen neuen Messwert bei sich selbst: setStand(wert).
2. Danach ruft er bei sich selbst benachrichtigen() auf.
3. Der Stromzähler schickt dem Display und danach der Abrechnung jeweils asynchron aktualisieren(wert).
4. Nur wenn sich der Verbrauch um mindestens 1 kWh geändert hat, speichert die Abrechnung den Verbrauch in der Datenbank (speichereVerbrauch(wert)). Die Datenbank antwortet mit „ok“.`,
  hints:['Vier Lebenslinien: :Stromzaehler, :Display, :Abrechnung, :Datenbank.',
    'setStand(wert) und benachrichtigen() sind Selbstnachrichten. Die beiden aktualisieren(wert)-Nachrichten sind asynchron (offene Pfeilspitze).',
    'Schritt 4 kommt in ein opt-Fragment mit der Bedingung [Änderung >= 1 kWh].'],
  explain:'Asynchron heißt: Der Zähler wartet nicht auf eine Antwort, sondern macht sofort weiter. Das opt-Fragment wird nur ausgeführt, wenn die Bedingung gilt.',
  alts:'Die aktualisieren-Nachrichten dürfen auch synchron gezeichnet werden. Englische Namen (notify, update) sind erlaubt.',
  lifelines:[['Z','lifeline',0,':Stromzaehler',['zaehler','smartmeter','meter','strom']],
    ['D','lifeline',1,':Display',['display','anzeige','bildschirm']],
    ['A','lifeline',2,':Abrechnung',['abrechnung','rechnung','billing']],
    ['DB','lifeline',3,':Datenbank',['datenbank','db','database']]],
  msgs:[['Z','Z','sync','setStand(wert)',{kw:['stand','setz','set','messwert','speicher']}],
    ['Z','Z','sync','benachrichtigen()',{kw:['benachricht','notify','informier']}],
    ['Z','D','async','aktualisieren(wert)',{kw:['aktualis','update'],alt:['sync']}],
    ['Z','A','async','aktualisieren(wert)',{kw:['aktualis','update'],alt:['sync']}],
    ['A','DB','sync','speichereVerbrauch(wert)',{kw:['speicher','schreib','insert','sichern']}],
    ['DB','A','ret','ok',{}]],
  frags:[{op:'opt',g1:'[Änderung >= 1 kWh]',from:4,to:5,split:6,ops:['opt']}] },

{ id:'seq9', type:'sequence', level:2, title:'Geld abheben am Geldautomaten',
  text:`Ein Kunde hebt Geld ab. Beteiligt sind: Kunde, :Geldautomat und :Bankserver.
1. Der Kunde führt seine Karte ein (karteEinfuehren()) und gibt seine PIN ein (pinEingeben(pin)).
2. Der Geldautomat lässt die PIN vom Bankserver prüfen (pruefePin(karte, pin)). Der Bankserver antwortet mit dem Ergebnis.
3. Ist die PIN korrekt: Der Kunde wählt einen Betrag (betragWaehlen(betrag)). Der Geldautomat lässt den Betrag vom Bankserver abbuchen (abbuchen(betrag)), der Bankserver antwortet mit „ok“, und der Geldautomat gibt dem Kunden das Geld aus.
4. Sonst zeigt der Geldautomat dem Kunden eine Fehlermeldung.`,
  hints:['Drei Lebenslinien: Kunde (Akteur), :Geldautomat, :Bankserver.',
    'Schritt 3 und 4 kommen in ein alt-Fragment: [PIN korrekt] und [else].',
    'Im oberen Bereich stehen vier Nachrichten: betragWaehlen, abbuchen, die Antwort „ok“ und die Geldausgabe.'],
  explain:'Im alt-Fragment wird immer nur ein Bereich ausgeführt. Die Antworten des Bankservers sind Rückantworten (gestrichelte Linie).',
  alts:'„Geld ausgeben“ und „Fehlermeldung“ dürfen als normale Nachrichten gezeichnet werden.',
  lifelines:[['K','lifelineActor',0,'Kunde',['kunde','benutzer','nutzer','kontoinhaber']],
    ['G','lifeline',1,':Geldautomat',['automat','geldautomat','atm','terminal']],
    ['B','lifeline',2,':Bankserver',['bank','server','bankserver','zentrale']]],
  msgs:[['K','G','sync','karteEinfuehren()',{kw:['karte','einfuehr','einsteck']}],
    ['K','G','sync','pinEingeben(pin)',{kw:['pin','geheimzahl','eingeb']}],
    ['G','B','sync','pruefePin(karte, pin)',{kw:['pruef','pin','validier','check']}],
    ['B','G','ret','ergebnis',{}],
    ['K','G','sync','betragWaehlen(betrag)',{kw:['betrag','waehl','auswahl']}],
    ['G','B','sync','abbuchen(betrag)',{kw:['abbuch','buch','belast','auszahl']}],
    ['B','G','ret','ok',{}],
    ['G','K','ret','Geld ausgeben',{kw:['geld','ausgab','auszahl','scheine'],alt:['sync','async']}],
    ['G','K','ret','Fehlermeldung',{kw:['fehler','falsch','meldung','ungueltig','einbehalt'],alt:['sync','async']}]],
  frags:[{op:'alt',g1:'[PIN korrekt]',g2:'[else]',from:4,to:8,split:8,ops:['alt']}] },

{ id:'seq10', type:'sequence', level:2, title:'Bezahlen im Internetladen',
  text:`Ein Kunde kauft in einem Internetladen ein. Beteiligt sind: Kunde, :Shop, :Zahlungsdienst und :Lager.
1. Der Kunde ruft kaufen(warenkorb) beim Shop auf.
2. Der Shop fordert beim Zahlungsdienst die Zahlung an (zahlungAnfordern(betrag)).
3. Der Zahlungsdienst bittet den Kunden, die Zahlung zu bestätigen (bestaetigen()). Der Kunde antwortet mit „bestätigt“.
4. Der Zahlungsdienst antwortet dem Shop mit „zahlungOk“.
5. Der Shop schickt dem Lager asynchron einen Versandauftrag (versandAuftrag(bestellung)) – er wartet nicht auf eine Antwort.
6. Zum Schluss erhält der Kunde vom Shop eine Bestellbestätigung.`,
  hints:['Vier Lebenslinien: Kunde (Akteur), :Shop, :Zahlungsdienst, :Lager.',
    'Schritt 3: Der Zahlungsdienst schickt eine Nachricht direkt an den Kunden, der Kunde antwortet ihm.',
    'Der Versandauftrag ist asynchron (offene Pfeilspitze) und bekommt keine Antwort.'],
  explain:'Synchrone Aufrufe warten auf eine Antwort (gefüllte Pfeilspitze). Beim asynchronen Versandauftrag läuft der Shop sofort weiter und bestätigt dem Kunden die Bestellung.',
  alts:'Die Bestellbestätigung darf auch als normale Nachricht gezeichnet werden.',
  lifelines:[['K','lifelineActor',0,'Kunde',['kunde','kaeufer','benutzer','nutzer']],
    ['S','lifeline',1,':Shop',['shop','laden','webshop','system']],
    ['Z','lifeline',2,':Zahlungsdienst',['zahlung','payment','paypal','bank']],
    ['L','lifeline',3,':Lager',['lager','versand','logistik']]],
  msgs:[['K','S','sync','kaufen(warenkorb)',{kw:['kauf','bestell','checkout']}],
    ['S','Z','sync','zahlungAnfordern(betrag)',{kw:['zahlung','bezahl','anford','betrag']}],
    ['Z','K','sync','bestaetigen()',{kw:['bestaetig','freigab','autoris']}],
    ['K','Z','ret','bestätigt',{}],
    ['Z','S','ret','zahlungOk',{}],
    ['S','L','async','versandAuftrag(bestellung)',{kw:['versand','auftrag','liefer','kommission'],alt:['sync']}],
    ['S','K','ret','Bestellbestätigung',{kw:['bestaetig','bestell','erfolg'],alt:['sync','async']}]],
  frags:[] },

{ id:'seq11', type:'sequence', level:2, title:'Kinoplätze buchen',
  text:`Ein Kunde bucht Kinoplätze über eine App. Beteiligt sind: Kunde, :BuchungsApp und :Saalverwaltung.
1. Der Kunde wählt eine Vorstellung (vorstellungWaehlen(id)).
2. Die App fragt bei der Saalverwaltung die freien Plätze ab (freiePlaetze(id)). Die Saalverwaltung antwortet mit den Plätzen.
3. Für jeden gewünschten Platz wählt der Kunde den Platz (platzWaehlen(nr)), die App reserviert ihn bei der Saalverwaltung (reservieren(nr)) und die Saalverwaltung antwortet mit „ok“.
4. Danach bucht der Kunde (buchen()) und erhält von der App sein Ticket.`,
  hints:['Drei Lebenslinien: Kunde (Akteur), :BuchungsApp, :Saalverwaltung.',
    '„Für jeden gewünschten Platz“ → Fragment loop um die drei Nachrichten aus Schritt 3.',
    'Die Bedingung der Schleife steht in eckigen Klammern, z. B. [für jeden Platz].'],
  explain:'Die drei Nachrichten im loop-Fragment werden so oft wiederholt, wie der Kunde Plätze auswählt. Erst danach wird gebucht.',
  alts:'Die Schleifenbedingung darf auch [weitere Plätze gewünscht] heißen.',
  lifelines:[['K','lifelineActor',0,'Kunde',['kunde','besucher','benutzer','nutzer']],
    ['A','lifeline',1,':BuchungsApp',['app','buchung','buchungsapp','system']],
    ['S','lifeline',2,':Saalverwaltung',['saal','verwaltung','kino','server']]],
  msgs:[['K','A','sync','vorstellungWaehlen(id)',{kw:['vorstellung','film','auffuehrung']}],
    ['A','S','sync','freiePlaetze(id)',{kw:['frei','plaetze','hole','abfrag']}],
    ['S','A','ret','plaetze',{}],
    ['K','A','sync','platzWaehlen(nr)',{kw:['platz','sitz']}],
    ['A','S','sync','reservieren(nr)',{kw:['reservier','sperr','blockier']}],
    ['S','A','ret','ok',{}],
    ['K','A','sync','buchen()',{kw:['buch','abschliess','bezahl']}],
    ['A','K','ret','Ticket',{kw:['ticket','karte','bestaetig'],alt:['sync','async']}]],
  frags:[{op:'loop',g1:'[für jeden Platz]',from:3,to:5,split:6,ops:['loop']}] },

{ id:'seq12', type:'sequence', level:2, title:'Passwort zurücksetzen',
  text:`Ein Benutzer hat sein Passwort vergessen. Beteiligt sind: Benutzer, :Webseite, :Benutzerverwaltung und :Mailserver.
1. Der Benutzer klickt auf „Passwort vergessen“ und gibt seine E-Mail ein: passwortVergessen(email).
2. Die Webseite ruft bei der Benutzerverwaltung resetAnfordern(email) auf.
3. Die Benutzerverwaltung prüft bei sich selbst, ob die E-Mail registriert ist (pruefeEmail(email)).
4. Nur wenn die E-Mail registriert ist: Die Benutzerverwaltung erzeugt bei sich selbst einen Token (erzeugeToken()) und schickt dem Mailserver asynchron sendeLink(email, token).
5. Die Benutzerverwaltung antwortet der Webseite mit „ok“. Die Webseite zeigt dem Benutzer einen Hinweis an.`,
  hints:['Vier Lebenslinien: Benutzer (Akteur), :Webseite, :Benutzerverwaltung, :Mailserver.',
    'pruefeEmail und erzeugeToken sind Selbstnachrichten der Benutzerverwaltung.',
    '„Nur wenn …“ → opt-Fragment um erzeugeToken() und sendeLink(email, token).'],
  explain:'Der Hinweis an den Benutzer kommt immer – auch wenn die E-Mail unbekannt ist. So kann niemand herausfinden, welche Adressen registriert sind. Darum steht er außerhalb des opt-Fragments.',
  alts:'sendeLink darf auch synchron gezeichnet werden. Die Bedingung darf [E-Mail bekannt] heißen.',
  lifelines:[['B','lifelineActor',0,'Benutzer',['benutzer','user','kunde','nutzer']],
    ['W','lifeline',1,':Webseite',['webseite','website','seite','frontend','gui']],
    ['V','lifeline',2,':Benutzerverwaltung',['verwaltung','benutzerverwaltung','backend','server']],
    ['M','lifeline',3,':Mailserver',['mail','mailserver','smtp']]],
  msgs:[['B','W','sync','passwortVergessen(email)',{kw:['vergessen','reset','zuruecksetz','passwort']}],
    ['W','V','sync','resetAnfordern(email)',{kw:['anford','reset','zuruecksetz','passwort']}],
    ['V','V','sync','pruefeEmail(email)',{kw:['pruef','such','existier','registriert','check']}],
    ['V','V','sync','erzeugeToken()',{kw:['token','link','code','erzeug']}],
    ['V','M','async','sendeLink(email, token)',{kw:['send','mail','versend','link'],alt:['sync']}],
    ['V','W','ret','ok',{}],
    ['W','B','ret','Hinweis anzeigen',{kw:['hinweis','mail','gesendet','postfach','meldung'],alt:['sync','async']}]],
  frags:[{op:'opt',g1:'[E-Mail registriert]',from:3,to:4,split:5,ops:['opt']}] },

{ id:'seq13', type:'sequence', level:2, title:'Ausleihe in der Bibliothek',
  text:`Ein Bibliothekar verbucht eine Ausleihe. Beteiligt sind: Bibliothekar, :Ausleihsystem, :Leserkonto und :Medium.
1. Der Bibliothekar ruft ausleihen(leserNr, mediumNr) auf.
2. Das Ausleihsystem fragt beim Leserkonto die offenen Gebühren ab (pruefeGebuehren()). Das Leserkonto antwortet mit dem Betrag.
3. Sind keine Gebühren offen (Gebühren = 0): Das Ausleihsystem setzt den Status des Mediums auf „ausgeliehen“ (setStatus(ausgeliehen)), trägt die Ausleihe im Leserkonto ein (addAusleihe(medium)) und gibt dem Bibliothekar eine Quittung zurück.
4. Sonst erhält der Bibliothekar den Hinweis, dass Gebühren offen sind.`,
  hints:['Vier Lebenslinien: Bibliothekar (Akteur), :Ausleihsystem, :Leserkonto, :Medium.',
    'Schritt 3 und 4 kommen in ein alt-Fragment: [Gebühren = 0] und [else].',
    'Im oberen Bereich stehen drei Nachrichten: setStatus, addAusleihe und die Quittung.'],
  explain:'Das Ausleihsystem steuert den Ablauf: Es fragt erst das Leserkonto, entscheidet dann und spricht danach Medium und Leserkonto an.',
  alts:'Die Rückmeldungen an den Bibliothekar dürfen als normale Nachrichten gezeichnet werden.',
  lifelines:[['B','lifelineActor',0,'Bibliothekar',['bibliothekar','mitarbeiter','personal','theke']],
    ['S','lifeline',1,':Ausleihsystem',['ausleihsystem','system','software','verleih']],
    ['K','lifeline',2,':Leserkonto',['leserkonto','konto','leser']],
    ['M','lifeline',3,':Medium',['medium','buch','exemplar']]],
  msgs:[['B','S','sync','ausleihen(leserNr, mediumNr)',{kw:['ausleih','verleih','leih']}],
    ['S','K','sync','pruefeGebuehren()',{kw:['gebuehr','pruef','offen']}],
    ['K','S','ret','betrag',{}],
    ['S','M','sync','setStatus(ausgeliehen)',{kw:['status','ausgeliehen','verleih','markier']}],
    ['S','K','sync','addAusleihe(medium)',{kw:['ausleihe','hinzufueg','add','eintrag','speicher']}],
    ['S','B','ret','Quittung',{kw:['quittung','beleg','bestaetig','frist'],alt:['sync','async']}],
    ['S','B','ret','Hinweis: Gebühren offen',{kw:['gebuehr','offen','hinweis','gesperrt'],alt:['sync','async']}]],
  frags:[{op:'alt',g1:'[Gebühren = 0]',g2:'[else]',from:3,to:6,split:6,ops:['alt']}] },

{ id:'seq14', type:'sequence', level:2, title:'Heizung per Smart-Home-App steuern',
  text:`Ein Bewohner stellt per App die Raumtemperatur ein. Beteiligt sind: Bewohner, :App, :Zentrale und :Heizung.
1. Der Bewohner wählt in der App 21 °C: setzeTemperatur(21).
2. Die App schickt der Zentrale asynchron den Befehl befehl(heizung, 21).
3. Die Zentrale setzt bei der Heizung den Sollwert (setSoll(21)). Die Heizung antwortet mit „ok“.
4. Solange die Solltemperatur nicht erreicht ist, fragt die Zentrale bei der Heizung den Istwert ab (leseIstwert()). Die Heizung antwortet mit dem Istwert.
5. Ist die Temperatur erreicht, schickt die Zentrale der App asynchron eine Meldung.`,
  hints:['Vier Lebenslinien: Bewohner (Akteur), :App, :Zentrale, :Heizung.',
    '„Solange …“ → loop-Fragment um leseIstwert() und die Antwort istwert.',
    'befehl(heizung, 21) und die Meldung am Ende sind asynchron (offene Pfeilspitze).'],
  explain:'Die Schleife wiederholt die Abfrage, bis die Bedingung erfüllt ist. Die App wartet nicht – sie bekommt am Ende eine asynchrone Meldung.',
  alts:'Die Schleifenbedingung darf [Ist < Soll] heißen. Die asynchronen Nachrichten dürfen synchron gezeichnet werden.',
  lifelines:[['B','lifelineActor',0,'Bewohner',['bewohner','nutzer','benutzer','mieter']],
    ['A','lifeline',1,':App',['app','smartphone','handy']],
    ['Z','lifeline',2,':Zentrale',['zentrale','hub','gateway','steuerung']],
    ['H','lifeline',3,':Heizung',['heizung','thermostat','heizkoerper']]],
  msgs:[['B','A','sync','setzeTemperatur(21)',{kw:['temperatur','grad','heiz','setz']}],
    ['A','Z','async','befehl(heizung, 21)',{kw:['befehl','temperatur','setz','sende'],alt:['sync']}],
    ['Z','H','sync','setSoll(21)',{kw:['soll','setz','regel']}],
    ['H','Z','ret','ok',{}],
    ['Z','H','sync','leseIstwert()',{kw:['istwert','lese','mess','abfrag']}],
    ['H','Z','ret','istwert',{}],
    ['Z','A','async','meldung(erreicht)',{kw:['meld','erreicht','push','benachricht','fertig'],alt:['sync','ret']}]],
  frags:[{op:'loop',g1:'[Soll nicht erreicht]',from:4,to:5,split:6,ops:['loop']}] },

{ id:'seq15', type:'sequence', level:2, title:'Wetter-App mit Unwetterwarnung',
  text:`Ein Nutzer öffnet eine Wetter-App. Beteiligt sind: Nutzer, :WetterApp, :GPS und :WetterAPI.
1. Der Nutzer öffnet die App (oeffnen()).
2. Die App holt beim GPS die Position (holePosition()). Das GPS antwortet mit der Position.
3. Die App ruft bei der WetterAPI getWetter(position) auf. Die API antwortet mit den Wetterdaten.
4. Die App zeigt dem Nutzer das Wetter an.
5. Nur wenn eine Unwetterwarnung vorliegt, schickt die App dem Nutzer zusätzlich asynchron eine Warnung.`,
  hints:['Vier Lebenslinien: Nutzer (Akteur), :WetterApp, :GPS, :WetterAPI.',
    'Die Antworten von GPS und API sind Rückantworten (gestrichelt).',
    '„Nur wenn …“ → opt-Fragment um die Warnung mit der Bedingung [Unwetterwarnung vorhanden].'],
  explain:'Ein opt-Fragment hat nur EINEN Bereich: Er wird ausgeführt oder übersprungen. Für zwei Alternativen bräuchte man alt.',
  alts:'Die Anzeige des Wetters darf auch als normale Nachricht gezeichnet werden.',
  lifelines:[['N','lifelineActor',0,'Nutzer',['nutzer','benutzer','user','anwender']],
    ['A','lifeline',1,':WetterApp',['wetterapp','app','client']],
    ['G','lifeline',2,':GPS',['gps','standort','ortung','sensor']],
    ['W','lifeline',3,':WetterAPI',['api','wetterapi','wetterdienst','server']]],
  msgs:[['N','A','sync','oeffnen()',{kw:['oeffn','start','aufruf']}],
    ['A','G','sync','holePosition()',{kw:['position','standort','koordinat','hole']}],
    ['G','A','ret','position',{}],
    ['A','W','sync','getWetter(position)',{kw:['wetter','vorhersage','abfrag','get']}],
    ['W','A','ret','wetterdaten',{}],
    ['A','N','ret','Wetter anzeigen',{kw:['anzeig','zeig','darstell','vorhersage'],alt:['sync','async']}],
    ['A','N','async','Unwetterwarnung',{kw:['warn','unwetter','alarm'],alt:['sync','ret']}]],
  frags:[{op:'opt',g1:'[Unwetterwarnung vorhanden]',from:6,to:6,split:7,ops:['opt']}] },

);

// Einige der neuen Aufgaben auch im Reiter „Gemischt“ anbieten
MIXED.push(...['akt8','uc6','zst7','cls10','seq5','zst12','akt13','cls7','seq9','uc10'].map(id => TASKS.find(t => t.id === id)).filter(Boolean));
