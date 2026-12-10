'use strict';
/* =====================================================================
   UML-Trainer – Kern: Definitionen, Geometrie, Darstellung
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = name => `<i class="ico ico-${name}"></i>`;   // Symbol aus css/style.css
/* Eigene Farben eines Elements/Pfeils (stil = { f: Füllung, l: Linie, t: Text }) als CSS-Variablen.
   Nur echte Farbcodes #rrggbb werden übernommen. */
const istFarbe = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const DICKE_STANDARD = 1.6;   // normale Strichdicke in px
const istDicke = d => typeof d === 'number' && d >= 0.5 && d <= 10;   // eigene Strichdicke 0,5 … 10 px
// Textformat eines Elements: fett (b), kursiv (i), unterstrichen (u), Größe in px (s), Ausrichtung links/rechts (a)
const istTextGroesse = s => typeof s === 'number' && s >= 8 && s <= 40;
const TEXT_STANDARD = 14;
const hatTextformat = st => !!st && (st.b || st.i || st.u || istTextGroesse(st.s) || st.a === 'l' || st.a === 'r');
let TXT = null;   // gilt nur, während ein Element gezeichnet wird (siehe svgNode)
function textFormat(size, anchor, x, o) {
  // Liefert Größe, Ausrichtung, x und Zusatz-Attribute für den Text des gerade gezeichneten Elements
  let a = anchor, extra = (o.weight ? ` font-weight="${o.weight}"` : '') + (o.italic ? ' font-style="italic"' : '');
  if (!TXT) return { size, a, x, extra };
  if (istTextGroesse(TXT.s)) size = Math.round(size * TXT.s / TEXT_STANDARD * 10) / 10;
  if (a === 'middle' && (TXT.a === 'l' || TXT.a === 'r')) { a = TXT.a === 'l' ? 'start' : 'end'; x = TXT.a === 'l' ? TXT.x0 + 8 : TXT.x1 - 8; }
  extra = ` font-weight="${TXT.b ? 700 : (o.weight || 400)}"` + (TXT.i || o.italic ? ' font-style="italic"' : '') + (TXT.u ? ' text-decoration="underline"' : '');
  return { size, a, x, extra };
}
function stilAttr(st) {
  if (!st) return '';
  const v = [];
  if (istFarbe(st.f)) v.push('--fuell:' + st.f);
  if (istFarbe(st.l)) v.push('--linie:' + st.l);
  if (istDicke(st.d)) v.push('--dicke:' + st.d);
  if (istFarbe(st.t)) v.push('--textfarbe:' + st.t);
  else if (istFarbe(st.f)) v.push('--textfarbe:' + kontrastText(st.f));   // Textfarbe automatisch gut lesbar
  return v.length ? ` style="${v.join(';')}"` : '';
}
/* Auf heller Farbe dunkle Schrift, auf dunkler Farbe weiße Schrift */
function kontrastText(c) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#1d2433' : '#ffffff';
}
const clone = o => JSON.parse(JSON.stringify(o));
const q = s => '„' + (s && String(s).trim() ? String(s).trim() : '…') + '“';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
const FONT = '"Segoe UI", Arial, sans-serif';

/* ---------- Text messen und umbrechen ---------- */
const mctx = document.createElement('canvas').getContext('2d');
function tw(t, size = 14, weight = 400, italic = false) {
  mctx.font = (italic ? 'italic ' : '') + weight + ' ' + size + 'px ' + FONT;
  return mctx.measureText(String(t ?? '')).width;
}
function wrapText(text, maxW, size = 14, weight = 400) {
  const lines = [];
  maxW = Math.max(20, maxW);
  // Eigenes Textformat des gerade gezeichneten Elements: mit der echten Größe und Stärke umbrechen
  if (TXT) { if (istTextGroesse(TXT.s)) size = size * TXT.s / TEXT_STANDARD; if (TXT.b) weight = 700; }
  String(text ?? '').split('\n').forEach(par => {
    const words = par.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push(''); return; }
    let line = '';
    for (let w of words) {
      while (tw(w, size, weight) > maxW && w.length > 2) {
        let k = w.length - 1;
        while (k > 1 && tw(w.slice(0, k) + '-', size, weight) > maxW) k--;
        if (line) { lines.push(line); line = ''; }
        lines.push(w.slice(0, k) + '-'); w = w.slice(k);
      }
      const t = line ? line + ' ' + w : w;
      if (!line || tw(t, size, weight) <= maxW) line = t; else { lines.push(line); line = w; }
    }
    lines.push(line);
  });
  while (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}
/* Text vertikal um cy zentriert */
function svgText(lines, x, cy, size, o = {}) {
  const f = textFormat(size, o.anchor || 'middle', x, o); size = f.size; x = f.x;
  const lh = size * 1.25, anchor = f.a;
  const y0 = cy - (lines.length - 1) * lh / 2 + size * 0.35;
  return `<text x="${r1(x)}" y="${r1(y0)}" font-size="${size}" text-anchor="${anchor}"` + f.extra + '>' +
    lines.map((l, i) => `<tspan x="${r1(x)}" y="${r1(y0 + i * lh)}">${esc(l) || '&#160;'}</tspan>`).join('') + '</text>';
}
/* Text ab Oberkante top */
function svgTextTop(lines, x, top, size, anchor = 'start', o = {}) {
  const f = textFormat(size, anchor, x, o), faktor = f.size / size; size = f.size; x = f.x; anchor = f.a;
  const lh = o.lh ? o.lh * faktor : size * 1.3, y0 = top + size * 0.95;
  return `<text x="${r1(x)}" y="${r1(y0)}" font-size="${size}" text-anchor="${anchor}"` + f.extra + '>' +
    lines.map((l, i) => `<tspan x="${r1(x)}" y="${r1(y0 + i * lh)}">${esc(l) || '&#160;'}</tspan>`).join('') + '</text>';
}

/* ---------- Elementarten ---------- */
const NK = {
  start: { name: 'Startpunkt', w: 30, h: 30, desc: 'Hier beginnt der Ablauf. Normalerweise gibt es genau einen Startpunkt.' },
  end: { name: 'Endpunkt', w: 34, h: 34, desc: 'Hier endet der Ablauf. Es darf mehrere Endpunkte geben.' },
  action: { name: 'Aktion', w: 160, h: 54, text: 'Aktion', desc: 'Ein einzelner Arbeitsschritt. Beschrifte ihn kurz mit einem Verb, z. B. „Wasser einfüllen“.' },
  decision: { name: 'Entscheidung', w: 56, h: 56, text: '', desc: 'Verzweigung: Je nach Bedingung geht es in eine andere Richtung. Beschrifte die ausgehenden Pfeile mit Bedingungen in eckigen Klammern, z. B. [ja] und [nein].' },
  merge: { name: 'Zusammenführung', w: 56, h: 56, text: '', desc: 'Zusammenführung: Mehrere alternative Wege laufen hier wieder zu einem Weg zusammen (mehrere Pfeile rein, einer raus).' },
  bar: { name: 'Gabelung / Vereinigung', w: 240, h: 8, desc: 'Schwarzer Balken. Gabelung: ein Pfeil rein, mehrere raus → Schritte laufen parallel. Vereinigung: mehrere Pfeile rein, einer raus → wartet, bis alle fertig sind.' },
  freetext: { name: 'Text', w: 44, h: 26, text: 'Text', desc: 'Freier Text ohne Rahmen, z. B. 1, n oder eine kurze Erklärung. Überall hinsetzen, Doppelklick = schreiben. Wird bei der Kontrolle nicht bewertet.' },
  note: { name: 'Notiz', w: 170, h: 70, text: 'Notiz', desc: 'Eine Notiz für eigene Erklärungen. Sie wird bei der Kontrolle nicht bewertet.' },
  actor: { name: 'Akteur', w: 40, h: 76, text: 'Akteur', desc: 'Eine Person (Rolle) oder ein anderes System, das von außen mit dem System arbeitet, z. B. „Kunde“.' },
  usecase: { name: 'Anwendungsfall', w: 180, h: 66, text: 'Anwendungsfall', desc: 'Etwas, das ein Akteur mit dem System erreichen will. Schreibweise: Substantiv + Verb, z. B. „Buch ausleihen“.' },
  system: { name: 'Systemgrenze', w: 420, h: 420, text: 'System', back: true, desc: 'Rahmen um alle Anwendungsfälle. Oben steht der Name des Systems. Akteure stehen außerhalb des Rahmens.' },
  class: { name: 'Klasse', w: 190, h: 60, text: 'Klasse', desc: 'Eine Klasse hat drei Bereiche: Name, Attribute (Eigenschaften) und Methoden (Fähigkeiten).' },
  state: { name: 'Zustand', w: 160, h: 54, text: 'Zustand', desc: 'Ein Zustand, in dem sich ein Objekt eine Zeit lang befindet, z. B. „Bezahlt“ oder „Gesperrt“.' },
  lifeline: { name: 'Objekt mit Lebenslinie', w: 150, h: 440, text: ':Objekt', desc: 'Ein beteiligtes Objekt. Unter dem Kasten verläuft die gestrichelte Lebenslinie. Schreibweise: „:Klasse“ oder „name:Klasse“.' },
  lifelineActor: { name: 'Akteur mit Lebenslinie', w: 90, h: 440, text: 'Akteur', desc: 'Ein Akteur (z. B. ein Kunde) mit Lebenslinie.' },
  activation: { name: 'Aktivierungsbalken', w: 16, h: 90, desc: 'Zeigt, wann ein Objekt gerade arbeitet. Lege den Balken auf eine Lebenslinie – er rastet dort ein.' },
  fragment: { name: 'Kombiniertes Fragment', w: 380, h: 190, back: true, desc: 'Rahmen um mehrere Nachrichten: alt = Alternative (entweder … oder), opt = optional, loop = Schleife, par = parallel, break = Abbruch, ref = Verweis auf ein anderes Sequenzdiagramm.' },
  flowfinal: { name: 'Ablaufende', w: 28, h: 28, desc: 'Kreis mit X: Beendet nur EINEN Weg. Andere, parallel laufende Wege laufen weiter (anders als der Endpunkt, der alles beendet).' },
  objnode: { name: 'Objektknoten', w: 150, h: 46, text: 'Objekt', desc: 'Eckiges Rechteck: ein Objekt bzw. Daten, die zwischen Aktionen weitergegeben werden, z. B. „Rechnung“ oder „Bestellung [bezahlt]“.' },
  sendsig: { name: 'Signal senden', w: 170, h: 50, text: 'Signal senden', desc: 'Fünfeck mit Spitze nach rechts: sendet ein Signal / eine Nachricht, z. B. „Bestätigung senden“.' },
  acceptev: { name: 'Ereignis empfangen', w: 170, h: 50, text: 'Ereignis', desc: 'Fünfeck mit Einkerbung links: wartet auf ein Ereignis / Signal, z. B. „Zahlung eingegangen“.' },
  timeev: { name: 'Zeitereignis', w: 28, h: 40, text: 'nach 14 Tagen', desc: 'Sanduhr: wartet auf einen Zeitpunkt oder eine Zeitspanne, z. B. „nach 14 Tagen“ oder „jeden Montag“.' },
  partition: { name: 'Aktivitätsbereich (Schwimmbahn)', w: 250, h: 600, text: 'Bereich', back: true, desc: 'Spalte (Schwimmbahn) für einen Verantwortlichen, z. B. „Kunde“ oder „Lager“. Lege die Aktionen in den Bereich dessen, der sie ausführt.' },
  actframe: { name: 'Aktivität (Rahmen)', w: 560, h: 640, text: 'Aktivität', back: true, desc: 'Rahmen mit runden Ecken um die ganze Aktivität. Oben links steht ihr Name.' },
  compstate: { name: 'Zusammengesetzter Zustand', w: 380, h: 250, text: 'Oberzustand', back: true, desc: 'Ein Zustand, der Unterzustände enthält. Lege Unterzustände (und einen eigenen Startzustand) hinein.' },
  history: { name: 'Historie (H)', w: 30, h: 30, desc: 'Flache Historie: Beim Wiedereintritt wird der zuletzt aktive Unterzustand fortgesetzt.' },
  deephistory: { name: 'Tiefe Historie (H*)', w: 30, h: 30, desc: 'Tiefe Historie: merkt sich die zuletzt aktiven Unterzustände auf allen Ebenen.' },
  junction: { name: 'Kreuzung', w: 16, h: 16, desc: 'Kleiner gefüllter Kreis: verbindet mehrere Übergänge (zusammenführen oder aufteilen).' },
  terminate: { name: 'Beendigung (X)', w: 26, h: 26, desc: 'Großes X: beendet den Zustandsautomaten sofort, das Objekt wird zerstört.' },
  entrypoint: { name: 'Eintrittspunkt', w: 20, h: 20, text: '', desc: 'Kleiner leerer Kreis auf dem Rand eines zusammengesetzten Zustands: definierter Eingang.' },
  exitpoint: { name: 'Austrittspunkt', w: 20, h: 20, text: '', desc: 'Kreis mit X auf dem Rand eines zusammengesetzten Zustands: definierter Ausgang.' },
  iface: { name: 'Schnittstelle', w: 190, h: 60, alias: 'class', desc: 'Klasse mit dem Stereotyp «interface»: enthält nur Methoden ohne Umsetzung. Klassen „realisieren“ sie (gestrichelter Pfeil mit leerem Dreieck).' },
  enum: { name: 'Aufzählung', w: 190, h: 60, alias: 'class', desc: 'Klasse mit dem Stereotyp «enumeration»: Im mittleren Bereich stehen die festen Werte, z. B. ROT, GELB, GRUEN.' },
  package: { name: 'Paket', w: 420, h: 300, text: 'paket', back: true, desc: 'Ordner-Symbol: fasst zusammengehörige Klassen zusammen. Der Name steht im Reiter oben links.' },
  destroy: { name: 'Zerstörung (X)', w: 24, h: 24, desc: 'Großes X am Ende einer Lebenslinie: Das Objekt wird zerstört. Lege das X auf eine Lebenslinie – es rastet dort ein.' },
};
const CONTAINERS = ['system', 'partition', 'actframe', 'compstate', 'package'];
const ATTACHED = ['activation', 'destroy'];
const LABEL_OVR = { state: { decision: 'Auswahlpunkt (Raute)', start: 'Startzustand', end: 'Endzustand' } };
const DESC_OVR = {
  state: {
    start: 'Startzustand (schwarzer Punkt): Der Pfeil daraus zeigt auf den ersten Zustand.',
    end: 'Endzustand: Hier endet der Lebenszyklus des Objekts. Nicht jedes Objekt braucht einen Endzustand.',
    decision: 'Auswahlpunkt: Je nach Bedingung geht der Übergang zu unterschiedlichen Zuständen.'
  }
};
const nkName = (kind, type) => (LABEL_OVR[type] && LABEL_OVR[type][kind]) || NK[kind].name;
const nkDesc = (kind, type) => (DESC_OVR[type] && DESC_OVR[type][kind]) || NK[kind].desc;

/* ---------- Verbindungsarten ---------- */
const EK = {
  flow: { name: 'Ablaufpfeil / Objektfluss', line: 'solid', head: 'open', desc: 'Verbindet die Schritte in der Reihenfolge des Ablaufs (Kontrollfluss) – oder Aktionen mit Objektknoten (Objektfluss). Nach einer Entscheidung mit [Bedingung] beschriften.' },
  transition: { name: 'Übergang', line: 'solid', head: 'open', desc: 'Wechsel von einem Zustand in einen anderen. Beschriftung: Ereignis [Bedingung] / Aktion.' },
  assoc: { name: 'Assoziation', line: 'solid', head: 'none', mult: true, desc: { usecase: 'Einfache Linie zwischen Akteur und Anwendungsfall: Der Akteur nutzt diesen Anwendungsfall.', class: 'Beziehung zwischen zwei Klassen („kennt“, „hat“). An die Enden kommen die Multiplizitäten.' } },
  include: { name: '«include»', line: 'dash', head: 'open', stereo: '«include»', desc: 'Der Basis-Anwendungsfall führt einen anderen IMMER mit aus. Der Pfeil zeigt zum eingebundenen Anwendungsfall.' },
  extend: { name: '«extend»', line: 'dash', head: 'open', stereo: '«extend»', desc: 'Ein Anwendungsfall erweitert einen anderen NUR MANCHMAL (optional). Der Pfeil zeigt zum Basis-Anwendungsfall.' },
  gen: { name: 'Generalisierung / Vererbung', line: 'solid', head: 'triangle', desc: '„ist ein“-Beziehung. Das leere Dreieck zeigt zum Allgemeineren (Oberklasse bzw. allgemeiner Akteur).' },
  dirassoc: { name: 'Gerichtete Assoziation', line: 'solid', head: 'open', mult: true, desc: 'Assoziation mit Navigationsrichtung: Die Pfeilspitze zeigt zu der Klasse, die man erreichen (kennen) kann.' },
  real: { name: 'Realisierung (Schnittstelle)', line: 'dash', head: 'triangle', desc: 'Eine Klasse setzt eine Schnittstelle um. Das leere Dreieck zeigt zur Schnittstelle.' },
  agg: { name: 'Aggregation', line: 'solid', head: 'diamond', mult: true, desc: 'Leere Raute: „hat“ / „ist Teil von“. Die Teile existieren auch ohne das Ganze. Die Raute sitzt beim Ganzen (= Ziel der Verbindung).' },
  comp: { name: 'Komposition', line: 'solid', head: 'diamondFilled', mult: true, desc: 'Gefüllte Raute: starkes „besteht aus“. Die Teile existieren nicht ohne das Ganze. Die Raute sitzt beim Ganzen (= Ziel).' },
  dep: { name: 'Abhängigkeit', line: 'dash', head: 'open', desc: 'Eine Klasse benutzt eine andere (z. B. als Parameter). Pfeil zeigt zur benutzten Klasse.' },
  sync: { name: 'Synchrone Nachricht', line: 'solid', head: 'filled', msg: true, desc: 'Gefüllte Pfeilspitze: Der Sender wartet, bis er eine Antwort bekommt (z. B. Methodenaufruf).' },
  async: { name: 'Asynchrone Nachricht', line: 'solid', head: 'open', msg: true, desc: 'Offene Pfeilspitze: Der Sender wartet NICHT auf eine Antwort.' },
  ret: { name: 'Antwort (Rückgabe)', line: 'dash', head: 'open', msg: true, desc: 'Gestrichelte Linie: Antwort bzw. Rückgabewert auf eine synchrone Nachricht.' },
  create: { name: 'Erzeugen («create»)', line: 'dash', head: 'open', msg: true, stereo: '«create»', desc: 'Erzeugt ein neues Objekt. Der Pfeil zeigt auf den KOPF der neuen Lebenslinie – setze diese Lebenslinie dafür tiefer.' },
  aclink: { name: 'Assoziationsklasse (Verbindung)', line: 'dash', head: 'none', desc: 'Gestrichelte Linie von einer Klasse zur Mitte einer Assoziation (Assoziationsklasse). Erst die Klasse, dann die Assoziationslinie anklicken.' },
  noteLink: { name: 'Notiz-Verbindung', line: 'dash', head: 'none', desc: 'Gestrichelte Linie von einer Notiz zu dem Element, das sie erklärt.' },
};
const ekDesc = (k, type) => typeof EK[k].desc === 'string' ? EK[k].desc : (EK[k].desc[type] || Object.values(EK[k].desc)[0]);

/* ---------- Diagrammarten ---------- */
const TYPES = {
  usecase: {
    name: 'Anwendungsfalldiagramm', tab: 'Anwendungsfall', en: 'Use-Case-Diagramm',
    nodes: ['actor', 'usecase', 'system', 'freetext'], more: ['note'], edges: ['assoc', 'include', 'extend', 'gen'], edgesMore: ['noteLink'],
    what: 'Ein Anwendungsfalldiagramm zeigt, WER (Akteure) WAS mit einem System machen kann – ohne Reihenfolge.',
    why: 'Die Aufgabe beschreibt, wer was mit einem System machen kann (Akteure und ihre Anwendungsfälle). Eine Reihenfolge spielt keine Rolle.',
    tips: ['Akteure stehen außerhalb der Systemgrenze.', 'Anwendungsfälle: Substantiv + Verb, z. B. „Buch ausleihen“.', '«include» = wird IMMER mit ausgeführt. Pfeil zum eingebundenen Fall.', '«extend» = nur MANCHMAL (optional). Pfeil zum Basis-Fall.', 'Keine Reihenfolge! Abläufe zeigt man im Aktivitätsdiagramm.']
  },
  activity: {
    name: 'Aktivitätsdiagramm', tab: 'Aktivität', en: 'Activity Diagram',
    nodes: ['start', 'end', 'action', 'decision', 'merge', 'bar', 'partition', 'freetext'], more: ['flowfinal', 'objnode', 'sendsig', 'acceptev', 'timeev', 'actframe', 'note'], edges: ['flow'], edgesMore: ['noteLink'],
    what: 'Ein Aktivitätsdiagramm zeigt einen ABLAUF: Schritte nacheinander, Entscheidungen (wenn … dann …) und parallele Schritte.',
    why: 'Die Aufgabe beschreibt einen Ablauf: Schritte, die nacheinander passieren, mit Entscheidungen („Ist …, dann …“) oder parallelen Tätigkeiten.',
    tips: ['Ein Ablauf beginnt mit genau einem Startpunkt.', 'Aktionen mit Verb beschriften: „Wasser einfüllen“.', 'Nach einer Entscheidung (Raute) die Pfeile mit [Bedingung] beschriften.', 'Parallele Schritte: Gabelung und Vereinigung (schwarze Balken).']
  },
  class: {
    name: 'Klassendiagramm', tab: 'Klasse', en: 'Class Diagram',
    nodes: ['class', 'iface', 'enum', 'freetext'], more: ['package', 'note'], edges: ['assoc', 'dirassoc', 'gen', 'real', 'agg', 'comp'], edgesMore: ['dep', 'aclink', 'noteLink'],
    what: 'Ein Klassendiagramm zeigt die STRUKTUR: Klassen mit Attributen und Methoden und ihre Beziehungen (hat, besteht aus, ist ein).',
    why: 'Die Aufgabe beschreibt Dinge mit Eigenschaften (Attributen), Fähigkeiten (Methoden) und Beziehungen zueinander („hat“, „besteht aus“, „ist ein“, „beliebig viele“).',
    tips: ['Klassenname im Singular und groß: „Kunde“.', 'Attribute: Sichtbarkeit name: Typ, z. B. „- name: String“.', 'Methoden: + name(parameter): Rückgabetyp.', 'Das Symbol (Dreieck, Raute, Pfeilspitze) sitzt immer am ZIEL der Verbindung.', 'Multiplizitäten: 1, 0..1, 0..* (= *), 1..*.']
  },
  sequence: {
    name: 'Sequenzdiagramm', tab: 'Sequenz', en: 'Sequence Diagram',
    nodes: ['lifelineActor', 'lifeline', 'activation', 'fragment', 'freetext'], more: ['destroy', 'note'], edges: ['sync', 'async', 'ret'], edgesMore: ['create', 'noteLink'],
    what: 'Ein Sequenzdiagramm zeigt, welche NACHRICHTEN sich mehrere Beteiligte in zeitlicher Reihenfolge (von oben nach unten) schicken.',
    why: 'Die Aufgabe beschreibt, welche Nachrichten sich mehrere Beteiligte in einer bestimmten zeitlichen Reihenfolge schicken (wer fragt wen, wer antwortet).',
    tips: ['Oben die Beteiligten nebeneinander, darunter ihre Lebenslinien.', 'Die Zeit läuft von oben nach unten.', 'Synchron: gefüllte Spitze. Antwort: gestrichelt.', 'Asynchron: offene Spitze – der Sender wartet nicht.', 'Nachrichten mit der Maus nach oben/unten ziehen, um die Reihenfolge zu ändern.']
  },
  state: {
    name: 'Zustandsdiagramm', tab: 'Zustand', en: 'State Machine Diagram',
    nodes: ['start', 'end', 'state', 'decision', 'freetext'], more: ['compstate', 'history', 'deephistory', 'junction', 'bar', 'entrypoint', 'exitpoint', 'terminate', 'note'], edges: ['transition'], edgesMore: ['noteLink'],
    what: 'Ein Zustandsdiagramm zeigt die ZUSTÄNDE eines einzelnen Objekts und welche Ereignisse einen Wechsel auslösen.',
    why: 'Die Aufgabe beschreibt die Zustände EINES Objekts (z. B. „an/aus“, „offen/bezahlt/versendet“) und durch welche Ereignisse es von einem Zustand in den nächsten wechselt.',
    tips: ['Zustände beschreiben, wie etwas IST: „Offen“, „Bezahlt“, „Gesperrt“.', 'Übergänge beschriften: Ereignis [Bedingung] / Aktion.', 'Ein Übergang darf zum selben Zustand zurückführen (Selbstübergang).', 'Ein Endzustand ist nur nötig, wenn der Lebenszyklus wirklich endet.']
  },
};
/* Erklärung für Anfänger in der Infoleiste: Wozu? · Daran erkennst du es · Teile · So gehst du vor · Typische Fehler
   teile: ['n:art' = Element, 'e:art' = Verbindung, Text] – Name und Symbol kommen automatisch aus NK/EK */
const LERNEN = {
  usecase: {
    wozu: 'Zeigt, WER (Akteur) WAS mit einem System machen kann. Eine Reihenfolge gibt es hier nicht.',
    erkennen: ['„Der Kunde kann …“', '„Der Mitarbeiter darf …“', 'Funktionen eines Systems', 'verschiedene Benutzer/Rollen'],
    teile: [['n:actor', 'eine Person oder ein anderes System – steht außerhalb'], ['n:usecase', 'was gemacht wird: „Buch ausleihen“'], ['n:system', 'Rechteck mit dem Namen des Systems'],
      ['e:assoc', 'Akteur nutzt den Anwendungsfall'], ['e:include', 'wird IMMER mit ausgeführt'], ['e:extend', 'passiert nur MANCHMAL – Pfeil zeigt zum Basis-Fall'], ['e:gen', '„ist ein“: Admin ist ein Benutzer']],
    schritte: ['Systemgrenze zeichnen und benennen.', 'Akteure außen daneben setzen.', 'Anwendungsfälle in die Systemgrenze (Substantiv + Verb).', 'Akteure mit ihren Fällen verbinden.', 'Zum Schluss «include» und «extend».'],
    fehler: ['Eine Reihenfolge einzeichnen – das gehört ins Aktivitätsdiagramm.', 'Akteur innerhalb der Systemgrenze.', '«include» und «extend» verwechselt.'],
  },
  activity: {
    wozu: 'Zeigt einen ABLAUF: welche Schritte nacheinander passieren – mit Entscheidungen und parallelen Schritten.',
    erkennen: ['„zuerst … dann … danach“', '„wenn …, sonst …“', '„gleichzeitig“ / „parallel“', 'Ablauf, Prozess, Vorgang'],
    teile: [['n:start', 'hier beginnt der Ablauf – genau einer'], ['n:action', 'ein Schritt, mit Verb: „Wasser einfüllen“'], ['n:decision', 'Verzweigung – Pfeile mit [Bedingung] beschriften'],
      ['n:merge', 'die Wege kommen wieder zusammen'], ['n:bar', 'Balken: Schritte laufen parallel bzw. warten aufeinander'], ['n:partition', 'Bereich (Swimlane): WER macht den Schritt'],
      ['n:end', 'hier ist der Ablauf fertig'], ['e:flow', 'zeigt zum nächsten Schritt']],
    schritte: ['Startpunkt setzen.', 'Jeden Schritt aus der Aufgabe als Aktion – in der richtigen Reihenfolge.', 'Bei „wenn … sonst“ eine Raute; Pfeile mit [ja] / [nein] beschriften.', 'Bei „gleichzeitig“: Gabelung, dann Vereinigung.', 'Mit dem Endpunkt abschließen.'],
    fehler: ['Pfeile nach der Raute ohne [Bedingung].', 'Aktion ohne Verb („Kaffee“ statt „Kaffee kochen“).', 'Parallele Schritte ohne Vereinigung am Ende.'],
  },
  class: {
    wozu: 'Zeigt den AUFBAU: welche Klassen es gibt, was sie wissen (Attribute), was sie können (Methoden) und wie sie zusammenhängen.',
    erkennen: ['„hat“ / „besitzt“', '„besteht aus“', '„ist ein“', 'Eigenschaften und Daten', '„genau ein“, „beliebig viele“'],
    teile: [['n:class', 'Name, darunter Attribute und Methoden'], ['n:iface', 'nur Methoden, die andere Klassen umsetzen'], ['n:enum', 'feste Werte, z. B. ROT, GELB, GRUEN'],
      ['e:assoc', '„kennt“ / „hat“'], ['e:agg', '„hat“ – Teile gibt es auch allein (leere Raute beim Ganzen)'], ['e:comp', '„besteht aus“ – ohne das Ganze keine Teile (volle Raute beim Ganzen)'],
      ['e:gen', '„ist ein“ – Dreieck zeigt zur Oberklasse'], ['e:real', 'Klasse setzt eine Schnittstelle um']],
    schritte: ['Substantive aus der Aufgabe werden Klassen (Singular, groß).', 'Eigenschaften als Attribute: - name: String', 'Tätigkeiten als Methoden: + bezahlen(): void', 'Beziehungen einzeichnen.', 'Multiplizitäten an die Enden: 1, 0..1, *, 1..*'],
    fehler: ['Klassenname im Plural („Kunden“).', 'Raute am falschen Ende – sie gehört zum Ganzen.', 'Vererbungspfeil zeigt zur Unterklasse statt zur Oberklasse.'],
  },
  sequence: {
    wozu: 'Zeigt, wer wem welche NACHRICHT schickt – zeitlich von oben nach unten.',
    erkennen: ['„schickt“ / „sendet“ / „fragt an“', '„antwortet“ / „gibt zurück“', 'Kommunikation zwischen Beteiligten', 'Reihenfolge von Aufrufen'],
    teile: [['n:lifelineActor', 'Person mit Lebenslinie'], ['n:lifeline', 'Objekt mit Lebenslinie (gestrichelt nach unten)'], ['n:activation', 'Balken: das Objekt arbeitet gerade'],
      ['n:fragment', 'alt = wenn/sonst, loop = Wiederholung, opt = optional'], ['e:sync', 'volle Spitze – der Sender wartet auf die Antwort'], ['e:async', 'offene Spitze – der Sender wartet nicht'], ['e:ret', 'gestrichelt zurück']],
    schritte: ['Beteiligte oben nebeneinander setzen.', 'Nachrichten von oben nach unten in der richtigen Reihenfolge.', 'Auf jede synchrone Anfrage folgt eine Antwort.', '„wenn … sonst“ mit alt, Wiederholung mit loop.'],
    fehler: ['Reihenfolge der Nachrichten vertauscht.', 'Antwort durchgezogen statt gestrichelt.', 'Nachricht ohne Namen.'],
  },
  state: {
    wozu: 'Zeigt die ZUSTÄNDE von EINEM Objekt und durch welches Ereignis es in den nächsten Zustand wechselt.',
    erkennen: ['„Status“ / „Zustand“', '„ist offen / bezahlt / gesperrt“', '„wechselt zu …, wenn …“', 'Lebenszyklus eines Objekts'],
    teile: [['n:start', 'hier beginnt der Lebenszyklus'], ['n:state', 'wie etwas IST: „Offen“, „Bezahlt“'], ['n:compstate', 'Zustand mit Unterzuständen'],
      ['n:decision', 'je nach Bedingung zu einem anderen Zustand'], ['n:end', 'nur, wenn der Lebenszyklus wirklich endet'], ['e:transition', 'Beschriftung: Ereignis [Bedingung] / Aktion']],
    schritte: ['Das EINE Objekt bestimmen (z. B. „Bestellung“).', 'Alle Zustände sammeln – meist Adjektive: offen, bezahlt.', 'Übergänge zeichnen und mit dem Ereignis beschriften.', 'Startzustand setzen, Endzustand nur bei Bedarf.'],
    fehler: ['Tätigkeit als Zustand („Bezahlen“ statt „Bezahlt“).', 'Übergang ohne Ereignis.', 'Mehrere Objekte in einem Diagramm.'],
  },
};
const TYPE_ORDER = ['usecase', 'activity', 'class', 'sequence', 'state'];
const allEdges = t => TYPES[t].edges.concat(TYPES[t].edgesMore || []);
const isLL = n => n && (n.kind === 'lifeline' || n.kind === 'lifelineActor');
const llHead = n => n.kind === 'lifeline' ? 40 : 64;

/* ---------- Geometrie ---------- */
const nodeOf = (dg, id) => dg.nodes.find(n => n.id === id);
const edgeOf = (dg, id) => dg.edges.find(e => e.id === id);

function classLayout(n) {
  const fs = 13, lh = 18;
  const stereo = n.stereo && String(n.stereo).trim() ? ['«' + String(n.stereo).replace(/[«»<>]/g, '').trim() + '»'] : [];
  const attrs = String(n.attrs || '').split('\n').map(s => s.replace(/\s+$/, '')).filter(s => s.trim() !== '');
  const ops = String(n.ops || '').split('\n').map(s => s.replace(/\s+$/, '')).filter(s => s.trim() !== '');
  const contentW = Math.max(40, tw(n.text || '', 14, 700, n.abstract), ...stereo.map(s => tw(s, 12)),
    ...attrs.map(s => tw(s, fs)), ...ops.map(s => tw(s, fs, 400, false)));
  const w = Math.max(n.w || 0, Math.ceil(contentW) + 20);
  const nameH = 12 + stereo.length * 16 + 20;
  const attrH = Math.max(1, attrs.length) * lh + 10;
  const opsMin = Math.max(1, ops.length) * lh + 10;
  const h = Math.max(n.h || 0, nameH + attrH + opsMin);
  return { w, h, nameH, attrH, opsH: h - nameH - attrH, stereo, attrs, ops, fs, lh, minW: Math.ceil(contentW) + 20, minH: nameH + attrH + opsMin };
}
function stateLayout(n) {
  const nameLines = wrapText(n.text || '', Math.max(40, (n.w || 160) - 20), 14, 600);
  const acts = String(n.acts || '').split('\n').filter(s => s.trim());
  const actsW = acts.length ? Math.max(...acts.map(a => tw(a, 12))) + 24 : 0;
  const w = Math.max(n.w || 0, actsW);
  const nameH = Math.max(34, nameLines.length * 17.5 + 14);
  const actsH = acts.length ? acts.length * 16 + 12 : 0;
  const h = Math.max(n.h || 0, nameH + actsH);
  return { w, h, nameLines, acts, nameH: acts.length ? nameH : h, minW: Math.max(60, actsW), minH: nameH + actsH };
}
function geom(dg, n) {
  if (n.kind === 'class') { const L = classLayout(n); return { x: n.x, y: n.y, w: L.w, h: L.h }; }
  if (n.kind === 'state') { const L = stateLayout(n); return { x: n.x, y: n.y, w: L.w, h: L.h }; }
  return { x: n.x, y: n.y, w: n.w, h: n.h };
}
const SHAPE = { start: 'ellipse', end: 'ellipse', usecase: 'ellipse', decision: 'diamond', merge: 'diamond', flowfinal: 'ellipse', history: 'ellipse', deephistory: 'ellipse', junction: 'ellipse', entrypoint: 'ellipse', exitpoint: 'ellipse' };

function borderPoint(dg, n, p) {
  const g = geom(dg, n), cx = g.x + g.w / 2, cy = g.y + g.h / 2;
  if (n.kind === 'bar') {
    if (g.w >= g.h) return { x: clamp(p.x, g.x + 4, g.x + g.w - 4), y: p.y < cy ? g.y : g.y + g.h };
    return { x: p.x < cx ? g.x : g.x + g.w, y: clamp(p.y, g.y + 4, g.y + g.h - 4) };
  }
  const dx = p.x - cx, dy = p.y - cy;
  if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return { x: cx, y: cy };
  const rx = g.w / 2, ry = g.h / 2, sh = SHAPE[n.kind] || 'rect';
  let t;
  if (sh === 'ellipse') t = 1 / Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2);
  else if (sh === 'diamond') t = 1 / (Math.abs(dx) / rx + Math.abs(dy) / ry);
  else t = 1 / Math.max(Math.abs(dx) / rx, Math.abs(dy) / ry);
  return { x: cx + dx * t, y: cy + dy * t };
}
const llX = (dg, l) => l.x + l.w / 2;
function actHalf(dg, l, y) {
  const a = dg.nodes.find(n => n.kind === 'activation' && n.on === l.id && y >= n.y - 1 && y <= n.y + n.h + 1);
  return a ? a.w / 2 : 0;
}
function msgPoints(dg, e, a, b) {
  const y = e.y, xa = llX(dg, a), xb = llX(dg, b);
  if (a === b) {
    const h1 = actHalf(dg, a, y), h2 = actHalf(dg, a, y + 26);
    return [{ x: xa + h1, y }, { x: xa + 46, y }, { x: xa + 46, y: y + 26 }, { x: xa + h2, y: y + 26 }];
  }
  const dir = xb >= xa ? 1 : -1;
  if (e.kind === 'create' && y >= b.y - 2 && y <= b.y + llHead(b) + 2) return [{ x: xa + dir * actHalf(dg, a, y), y }, { x: dir > 0 ? b.x : b.x + b.w, y }];
  return [{ x: xa + dir * actHalf(dg, a, y), y }, { x: xb - dir * actHalf(dg, b, y), y }];
}
function selfLoop(g) {
  const x1 = g.x + g.w * 0.62, x2 = g.x + g.w, d = 30, yr = g.y + g.h * 0.4;
  return [{ x: x1, y: g.y }, { x: x1, y: g.y - d }, { x: x2 + d, y: g.y - d }, { x: x2 + d, y: yr }, { x: x2, y: yr }];
}
function edgePoints(dg, e, depth = 0) {
  if (e.kind === 'aclink') {
    const a = nodeOf(dg, e.from), te = edgeOf(dg, e.to);
    if (!a || !te || depth > 1) return null;
    const tp = edgePoints(dg, te, depth + 1); if (!tp) return null;
    const m = pointAt(tp, 0.5), q0 = { x: m.x, y: m.y };
    return [borderPoint(dg, a, q0), q0];
  }
  const a = nodeOf(dg, e.from), b = nodeOf(dg, e.to);
  // Freier Pfeil (wie in Zeichenprogrammen): ein oder beide Enden hängen an keinem Element, sondern an einem Punkt (a0 / a1)
  if ((!a && e.a0) || (!b && e.a1)) {
    if ((!a && !e.a0) || (!b && !e.a1)) return null;
    const pts = (e.pts || []).map(p => ({ x: p.x, y: p.y }));
    const lose0 = a ? null : { x: e.a0.x, y: e.a0.y }, lose1 = b ? null : { x: e.a1.x, y: e.a1.y };
    const fix = (n, an) => { const g = geom(dg, n); return borderPoint(dg, n, { x: g.x + an.x * g.w, y: g.y + an.y * g.h }); };
    const p0 = lose0 || (e.fa ? fix(a, e.fa) : borderPoint(dg, a, pts[0] || lose1));
    const pn = lose1 || (e.ta ? fix(b, e.ta) : borderPoint(dg, b, pts[pts.length - 1] || lose0));
    return [p0, ...pts, pn];
  }
  if (!a || !b) return null;
  if (EK[e.kind] && EK[e.kind].msg) return msgPoints(dg, e, a, b);
  if (a === b) return selfLoop(geom(dg, a));
  const pts = (e.pts || []).map(p => ({ x: p.x, y: p.y }));
  const ga = geom(dg, a), gb = geom(dg, b);
  const ca = { x: ga.x + ga.w / 2, y: ga.y + ga.h / 2 }, cb = { x: gb.x + gb.w / 2, y: gb.y + gb.h / 2 };
  // Fester Andockpunkt (fa = Anfang, ta = Ende): Lage als Anteil der Breite/Höhe des Elements
  const fix = (n, g, an) => an ? borderPoint(dg, n, { x: g.x + an.x * g.w, y: g.y + an.y * g.h }) : null;
  let p0 = fix(a, ga, e.fa), pn = fix(b, gb, e.ta);
  if (e.orth && !pts.length && !p0 && !pn) {
    // Rechtwinklig ohne Knicke: an den gegenüberliegenden Seitenmitten andocken
    const waag = Math.abs(cb.x - ca.x) >= Math.abs(cb.y - ca.y), s = waag ? Math.sign(cb.x - ca.x) || 1 : Math.sign(cb.y - ca.y) || 1;
    p0 = waag ? { x: ca.x + s * ga.w / 2, y: ca.y } : { x: ca.x, y: ca.y + s * ga.h / 2 };
    pn = waag ? { x: cb.x - s * gb.w / 2, y: cb.y } : { x: cb.x, y: cb.y - s * gb.h / 2 };
  }
  if (b.kind === 'bar' && a.kind !== 'bar') {
    pn = pn || borderPoint(dg, b, pts.length ? pts[pts.length - 1] : (p0 || ca));
    p0 = p0 || borderPoint(dg, a, pts.length ? pts[0] : pn);
  } else {
    p0 = p0 || borderPoint(dg, a, pts.length ? pts[0] : (pn || cb));
    pn = pn || borderPoint(dg, b, pts.length ? pts[pts.length - 1] : (a.kind === 'bar' || e.fa ? p0 : ca));
  }
  const roh = [p0, ...pts, pn];
  return e.orth ? orthRoute(roh, ga, gb) : roh;
}
/* Rechtwinklige Linienführung durch die gegebenen Punkte (wie „orthogonal“ in Zeichenprogrammen) */
function orthRoute(roh, ga, gb) {
  const anSeite = (p, g) => Math.abs(p.x - g.x) < 0.6 || Math.abs(p.x - g.x - g.w) < 0.6; // links/rechts → waagerecht weg
  const startW = anSeite(roh[0], ga), endW = anSeite(roh[roh.length - 1], gb);
  const out = [roh[0]];
  let warW = startW;
  for (let i = 1; i < roh.length; i++) {
    const p = out[out.length - 1], q = roh[i], letzte = i === roh.length - 1;
    if (Math.abs(p.x - q.x) < 0.6 || Math.abs(p.y - q.y) < 0.6) { out.push(q); warW = Math.abs(p.y - q.y) < 0.6; continue; }
    if (letzte && roh.length === 2 && startW === endW) {
      // Z-Form: in der Mitte umknicken
      if (startW) { const mx = (p.x + q.x) / 2; out.push({ x: mx, y: p.y }, { x: mx, y: q.y }); }
      else { const my = (p.y + q.y) / 2; out.push({ x: p.x, y: my }, { x: q.x, y: my }); }
      out.push(q); break;
    }
    const zuerstW = letzte ? !endW : (i === 1 ? startW : !warW);
    out.push(zuerstW ? { x: q.x, y: p.y } : { x: p.x, y: q.y }, q);
    warW = !zuerstW;
  }
  // doppelte Punkte und Punkte mitten auf einer Geraden entfernen
  const r = [];
  for (const p of out) {
    const v = r[r.length - 1];
    if (v && Math.abs(v.x - p.x) < 0.6 && Math.abs(v.y - p.y) < 0.6) continue;
    const u = r[r.length - 2];
    if (u && ((Math.abs(u.x - v.x) < 0.6 && Math.abs(v.x - p.x) < 0.6) || (Math.abs(u.y - v.y) < 0.6 && Math.abs(v.y - p.y) < 0.6))) r.pop();
    r.push(p);
  }
  return r.length >= 2 ? r : roh;
}

/* ---------- Pfeilspitzen ---------- */
function headSvg(kind, tip, from, sc = 1) {
  if (!kind || kind === 'none' || !from) return '';
  const dx = tip.x - from.x, dy = tip.y - from.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux;
  const P = (back, side) => r1(tip.x - ux * back * sc + px * side * sc) + ',' + r1(tip.y - uy * back * sc + py * side * sc);
  const T = r1(tip.x) + ',' + r1(tip.y);
  switch (kind) {
    case 'open': return `<polyline points="${P(13, 6.5)} ${T} ${P(13, -6.5)}" class="ehead"/>`;
    case 'filled': return `<polygon points="${P(13, 6)} ${T} ${P(13, -6)}" class="ehead filled"/>`;
    case 'triangle': return `<polygon points="${P(16, 9)} ${T} ${P(16, -9)}" class="ehead hollow"/>`;
    case 'diamond': return `<polygon points="${T} ${P(11, 6.5)} ${P(22, 0)} ${P(11, -6.5)}" class="ehead hollow"/>`;
    case 'diamondFilled': return `<polygon points="${T} ${P(11, 6.5)} ${P(22, 0)} ${P(11, -6.5)}" class="ehead filled"/>`;
  }
  return '';
}

/* ---------- Beschriftungen an Kanten ---------- */
function pathLen(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return s; }
function pointAt(pts, frac) {
  const total = pathLen(pts); let target = total * frac;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    if (target <= l || i === pts.length - 1) { const t = l ? clamp(target / l, 0, 1) : 0; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dx: b.x - a.x, dy: b.y - a.y }; }
    target -= l;
  }
  return { x: pts[0].x, y: pts[0].y, dx: 1, dy: 0 };
}
function labelPos(pts, isMsg, self) {
  if (isMsg) {
    if (self) return { x: pts[1].x + 6, y: pts[1].y + 13, anchor: 'start', v: 'mid' };
    return { x: (pts[0].x + pts[1].x) / 2, y: pts[0].y - 3, anchor: 'middle', v: 'bottom' };
  }
  if (self) { const a = pts[1], b = pts[2]; return { x: (a.x + b.x) / 2, y: a.y - 3, anchor: 'middle', v: 'bottom' }; }
  const m = pointAt(pts, 0.5);
  if (Math.abs(m.dx) >= Math.abs(m.dy)) return { x: m.x, y: m.y - 4, anchor: 'middle', v: 'bottom' };
  return { x: m.x + 8, y: m.y, anchor: 'start', v: 'mid' };
}
function labelSvg(lines, pos, size = 12.5) {
  const lh = size * 1.25, w = Math.max(...lines.map(l => tw(l, size))) + 8, h = lines.length * lh + 4;
  const x0 = pos.anchor === 'start' ? pos.x : pos.anchor === 'end' ? pos.x - w : pos.x - w / 2;
  const y0 = pos.v === 'bottom' ? pos.y - h : pos.v === 'top' ? pos.y : pos.y - h / 2;
  return `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(w)}" height="${r1(h)}" rx="3" class="lblbg"/>` +
    svgTextTop(lines, x0 + 4, y0 + 2, size, 'start', { lh });
}
function multSvg(text, end, prev, side = 1) {
  const dx = prev.x - end.x, dy = prev.y - end.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const px = -uy * side, py = ux * side;
  // gleiche Schriftgröße wie die Texte in den Elementen (14 px), damit die Angabe gut lesbar ist
  const x = end.x + ux * 24 + px * 15, y = end.y + uy * 24 + py * 15;
  return labelSvg([text], { x, y, anchor: 'middle', v: 'mid' }, 14);
}

/* ---------- Elemente zeichnen ---------- */
function svgNode(dg, n, o = {}) {
  if (!hatTextformat(n.stil)) return svgNodeRoh(dg, n, o);
  const g = geom(dg, n); TXT = { ...n.stil, x0: g.x, x1: g.x + g.w };
  try { return svgNodeRoh(dg, n, o); } finally { TXT = null; }
}
function svgNodeRoh(dg, n, o = {}) {
  const g = geom(dg, n), x = g.x, y = g.y, w = g.w, h = g.h, cx = x + w / 2, cy = y + h / 2;
  let s = '';
  switch (n.kind) {
    case 'start': s = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" class="fill-ink"/>`; break;
    case 'end': s = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" class="shape"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(2, w / 2 - 6)}" ry="${Math.max(2, h / 2 - 6)}" class="fill-ink"/>`; break;
    case 'action': s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(16, h / 2)}" class="shape"/>` + svgText(wrapText(n.text, w - 16, 14), cx, cy, 14); break;
    case 'state': {
      const L = stateLayout(n);
      s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" class="shape"/>`;
      if (L.acts.length) {
        s += svgText(L.nameLines, cx, y + L.nameH / 2, 14, { weight: 600 });
        s += `<line x1="${x}" y1="${y + L.nameH}" x2="${x + w}" y2="${y + L.nameH}" class="sline"/>`;
        s += svgTextTop(L.acts, x + 10, y + L.nameH + 5, 12, 'start', { lh: 16 });
      } else s += svgText(L.nameLines, cx, cy, 14, { weight: 600 });
      break;
    }
    case 'decision': case 'merge':
      s = `<polygon points="${cx},${y} ${x + w},${cy} ${cx},${y + h} ${x},${cy}" class="shape"/>`;
      if (n.text) s += svgText(wrapText(n.text, w * 0.62, 11), cx, cy, 11);
      break;
    case 'bar': s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" class="fill-ink"/><rect x="${x - 3}" y="${y - 5}" width="${w + 6}" height="${h + 10}" class="hit"/>`; break;
    case 'freetext': {
      // Freier Text ohne Rahmen; leer = gestrichelter Rahmen, damit man ihn wiederfindet
      s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="hit"/>`;
      if (n.text && n.text.trim()) s += svgText(wrapText(n.text, w - 4, 14), x + w / 2, y + h / 2, 14);
      else s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="frame" stroke-dasharray="4 3" opacity=".5"/>`;
      break;
    }
    case 'note': {
      const f = 14;
      s = `<path d="M${x} ${y} H${x + w - f} L${x + w} ${y + f} V${y + h} H${x} Z" class="shape note"/><path d="M${x + w - f} ${y} V${y + f} H${x + w}" class="sline"/>` +
        svgTextTop(wrapText(n.text, w - 20, 13), x + 8, y + 7, 13, 'start');
      break;
    }
    case 'actor': {
      const hr = Math.min(w * 0.3, h * 0.12);
      s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="hit"/>` +
        `<circle cx="${cx}" cy="${y + hr + 1}" r="${hr}" class="shape"/>` +
        `<path d="M${cx} ${y + 2 * hr + 1} V${y + h * 0.62} M${x} ${y + h * 0.37} H${x + w} M${cx} ${y + h * 0.62} L${x + 2} ${y + h} M${cx} ${y + h * 0.62} L${x + w - 2} ${y + h}" class="sline"/>`;
      const lines = wrapText(n.text, Math.max(110, w + 60), 13, 600);
      s += `<rect x="${cx - 60}" y="${y + h}" width="120" height="${lines.length * 17 + 6}" class="hit"/>` + svgTextTop(lines, cx, y + h + 3, 13, 'middle', { weight: 600 });
      break;
    }
    case 'usecase': {
      s = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" class="shape"/>`;
      const ext = String(n.ext || '').split('\n').filter(t => t.trim());
      if (ext.length) {
        const ly = cy - 2, half = w / 2 * Math.sqrt(1 - ((ly - cy) / (h / 2)) ** 2);
        s += svgText(wrapText(n.text, w * 0.7, 13.5), cx, y + (ly - y) / 2 + 2, 13.5);
        s += `<line x1="${cx - half}" y1="${ly}" x2="${cx + half}" y2="${ly}" class="sline"/>`;
        s += svgTextTop(['extension points', ...ext], cx, ly + 2, 11.5, 'middle', { lh: 14 });
      } else s += svgText(wrapText(n.text, w * 0.76, 13.5), cx, cy, 13.5);
      break;
    }
    case 'system': s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="shape sys"/>` + svgText(wrapText(n.text, w - 20, 14, 700), cx, y + 18, 14, { weight: 700 }); break;
    case 'class': {
      const L = classLayout(n);
      s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="shape"/>`;
      if (L.stereo.length) s += svgTextTop(L.stereo, cx, y + 6, 12, 'middle');
      s += svgTextTop([n.text || ''], cx, y + 7 + L.stereo.length * 16, 14, 'middle', { weight: 700, italic: !!n.abstract });
      s += `<line x1="${x}" y1="${y + L.nameH}" x2="${x + w}" y2="${y + L.nameH}" class="sline"/>`;
      s += `<line x1="${x}" y1="${y + L.nameH + L.attrH}" x2="${x + w}" y2="${y + L.nameH + L.attrH}" class="sline"/>`;
      if (L.attrs.length) s += svgTextTop(L.attrs, x + 8, y + L.nameH + 4, 13, 'start', { lh: L.lh });
      if (L.ops.length) s += svgTextTop(L.ops, x + 8, y + L.nameH + L.attrH + 4, 13, 'start', { lh: L.lh });
      break;
    }
    case 'lifeline': {
      const hh = 40;
      s = `<line x1="${cx}" y1="${y + hh}" x2="${cx}" y2="${y + h}" class="lline"/><rect x="${cx - 8}" y="${y + hh}" width="16" height="${Math.max(0, h - hh)}" class="hit"/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${hh}" class="shape"/>` + svgText(wrapText(n.text, w - 12, 13.5, 600), cx, y + hh / 2, 13.5, { weight: 600 });
      break;
    }
    case 'lifelineActor': {
      const hh = 64, hr = 7, fy = y + 2;
      s = `<line x1="${cx}" y1="${y + hh}" x2="${cx}" y2="${y + h}" class="lline"/><rect x="${cx - 8}" y="${y + hh}" width="16" height="${Math.max(0, h - hh)}" class="hit"/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${hh}" class="hit"/>` +
        `<circle cx="${cx}" cy="${fy + hr}" r="${hr}" class="shape"/>` +
        `<path d="M${cx} ${fy + 2 * hr} V${fy + 28} M${cx - 13} ${fy + 19} H${cx + 13} M${cx} ${fy + 28} L${cx - 11} ${fy + 42} M${cx} ${fy + 28} L${cx + 11} ${fy + 42}" class="sline"/>` +
        svgText([n.text || ''], cx, y + 55, 13, { weight: 600 });
      break;
    }
    case 'activation': s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="shape act"/>`; break;
    case 'flowfinal': { const r = Math.min(w, h) / 2, k = r * 0.7071; s = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" class="shape"/><path d="M${cx - k} ${cy - k} L${cx + k} ${cy + k} M${cx + k} ${cy - k} L${cx - k} ${cy + k}" class="sline"/>`; break; }
    case 'objnode': s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="shape"/>` + svgText(wrapText(n.text, w - 14, 14), cx, cy, 14); break;
    case 'sendsig': { const t = Math.min(h / 2, w / 3); s = `<polygon points="${x},${y} ${x + w - t},${y} ${x + w},${cy} ${x + w - t},${y + h} ${x},${y + h}" class="shape"/>` + svgText(wrapText(n.text, w - t - 14, 13.5), x + (w - t) / 2 + 2, cy, 13.5); break; }
    case 'acceptev': { const t = Math.min(h / 2, w / 3); s = `<polygon points="${x},${y} ${x + w},${y} ${x + w},${y + h} ${x},${y + h} ${x + t},${cy}" class="shape"/>` + svgText(wrapText(n.text, w - t - 14, 13.5), x + t + (w - t) / 2, cy, 13.5); break; }
    case 'timeev': {
      const lines = wrapText(n.text, 140, 13);
      s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="hit"/><path d="M${x} ${y} H${x + w} L${x} ${y + h} H${x + w} Z" class="shape"/>` +
        `<rect x="${cx - 70}" y="${y + h}" width="140" height="${lines.length * 16 + 6}" class="hit"/>` + svgTextTop(lines, cx, y + h + 3, 13, 'middle');
      break;
    }
    case 'partition': s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="shape sys"/><line x1="${x}" y1="${y + 32}" x2="${x + w}" y2="${y + 32}" class="sline"/>` + svgText(wrapText(n.text, w - 14, 14, 700).slice(0, 1), cx, y + 16, 14, { weight: 700 }); break;
    case 'actframe': s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" class="shape sys"/>` + svgTextTop([n.text || ''], x + 16, y + 9, 14, 'start', { weight: 700 }); break;
    case 'compstate': s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" class="shape sys"/><line x1="${x}" y1="${y + 32}" x2="${x + w}" y2="${y + 32}" class="sline"/>` + svgText([n.text || ''], cx, y + 16, 14, { weight: 600 }); break;
    case 'history': case 'deephistory': s = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" class="shape"/>` + svgText([n.kind === 'history' ? 'H' : 'H*'], cx, cy, 13, { weight: 700 }); break;
    case 'junction': s = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" class="fill-ink"/><rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" class="hit"/>`; break;
    case 'terminate': case 'destroy': s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="hit"/><path d="M${x} ${y} L${x + w} ${y + h} M${x + w} ${y} L${x} ${y + h}" class="sline" style="stroke-width:2.4"/>`; break;
    case 'entrypoint': case 'exitpoint': {
      const k = w / 2 * 0.7071;
      s = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" class="shape"/>` + (n.kind === 'exitpoint' ? `<path d="M${cx - k} ${cy - k} L${cx + k} ${cy + k} M${cx + k} ${cy - k} L${cx - k} ${cy + k}" class="sline"/>` : '');
      if (n.text) s += svgTextTop([n.text], x + w + 4, y - 14, 12.5, 'start');
      break;
    }
    case 'package': {
      const tw0 = Math.max(80, tw(n.text || '', 13.5, 700) + 20), th = 24;
      s = `<rect x="${x}" y="${y}" width="${tw0}" height="${th}" class="shape sys"/><rect x="${x}" y="${y + th}" width="${w}" height="${Math.max(10, h - th)}" class="shape sys"/>` + svgTextTop([n.text || ''], x + 10, y + 5, 13.5, 'start', { weight: 700 });
      break;
    }
    case 'fragment': {
      const op = n.op || 'alt', pw = Math.max(44, tw(op, 13, 700) + 22), ph = 21;
      s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="frame"/><rect x="${x}" y="${y}" width="${w}" height="${h}" class="fhit"/>` +
        `<path d="M${x} ${y} H${x + pw} V${y + ph - 7} L${x + pw - 7} ${y + ph} H${x} Z" class="shape"/>` +
        `<text x="${x + 8}" y="${y + 15}" font-size="13" font-weight="700">${esc(op)}</text>`;
      if (n.g1) s += `<text x="${x + pw + 8}" y="${y + 15}" font-size="12.5">${esc(n.g1)}</text>`;
      if (op === 'alt' || op === 'par') {
        const dy = y + h * (n.split ?? 0.5);
        s += `<line x1="${x}" y1="${dy}" x2="${x + w}" y2="${dy}" class="divider"/>`;
        if (n.g2) s += `<text x="${x + 8}" y="${dy + 16}" font-size="12.5">${esc(n.g2)}</text>`;
      }
      break;
    }
  }
  const cls = ['node', 'k-' + n.kind];
  if (o.mark) cls.push('mark-' + o.mark);
  return `<g class="${cls.join(' ')}" data-nid="${esc(n.id)}"${stilAttr(n.stil)}>${s}</g>`;
}

function pathD(pts) { return 'M' + pts.map(p => r1(p.x) + ' ' + r1(p.y)).join(' L'); }
function svgEdge(dg, e, o = {}) {
  const pts = edgePoints(dg, e); if (!pts) return '';
  const K = EK[e.kind] || EK.flow;
  const dash = K.line === 'dash' ? ' stroke-dasharray="8 5"' : '';
  let s = `<path d="${pathD(pts)}" class="ehit"/><path d="${pathD(pts)}" class="eline"${dash}/>`;
  s += headSvg(K.head, pts[pts.length - 1], pts[pts.length - 2]);
  const lines = [];
  if (K.stereo) lines.push(K.stereo);
  if (e.label && String(e.label).trim()) lines.push(...String(e.label).split('\n'));
  // Jede Beschriftung liegt in einer eigenen Gruppe, damit man sie einzeln verschieben kann (Verschiebung in e.off)
  const off = k => (e.off && e.off[k]) || { x: 0, y: 0 };
  const lab = (k, svgText) => { const o = off(k); return `<g class="elab" data-lab="${k}"${o.x || o.y ? ` transform="translate(${r1(o.x)} ${r1(o.y)})"` : ''}>${svgText}</g>`; };
  if (lines.length) s += lab('lab', labelSvg(lines, labelPos(pts, !!K.msg, (!!e.from && e.from === e.to))));
  // Aktivitätsdiagramm: freie Angabe an den Pfeil-Enden (z. B. 1 oder n), wie im Klassendiagramm
  if (dg.type === 'activity') {
    if (e.sm && String(e.sm).trim()) s += lab('sm', multSvg(e.sm, pts[0], pts[1]));
    if (e.tm && String(e.tm).trim()) s += lab('tm', multSvg(e.tm, pts[pts.length - 1], pts[pts.length - 2]));
  }
  if (K.mult && dg.type === 'class') {
    if (e.sm && String(e.sm).trim()) s += lab('sm', multSvg(e.sm, pts[0], pts[1]));
    if (e.tm && String(e.tm).trim()) s += lab('tm', multSvg(e.tm, pts[pts.length - 1], pts[pts.length - 2]));
    if (e.sr && String(e.sr).trim()) s += lab('sr', multSvg(e.sr, pts[0], pts[1], -1));
    if (e.tr && String(e.tr).trim()) s += lab('tr', multSvg(e.tr, pts[pts.length - 1], pts[pts.length - 2], -1));
  }
  const cls = ['edge'];
  if (o.sel) cls.push('sel');
  if (o.mark) cls.push('mark-' + o.mark);
  return `<g class="${cls.join(' ')}" data-eid="${esc(e.id)}"${stilAttr(e.stil)}>${s}</g>`;
}

/* Reihenfolge: Lebenslinien vor Aktivierungsbalken */
function nodeOrder(dg) {
  const rank = n => NK[n.kind].back ? -(n.w * n.h) : isLL(n) ? 0 : ATTACHED.includes(n.kind) ? 2 : 1;
  return dg.nodes.slice().sort((a, b) => rank(a) - rank(b));
}
function diagramLayers(dg, o = {}) {
  const marks = o.marks || {};
  const back = [], front = [];
  for (const n of nodeOrder(dg)) (NK[n.kind].back ? back : front).push(svgNode(dg, n, { mark: marks[n.id] }));
  const edges = dg.edges.map(e => svgEdge(dg, e, { sel: o.selEdge === e.id, mark: marks[e.id] }));
  return { back: back.join(''), nodes: front.join(''), edges: edges.join('') };
}

/* Grenzen einer Zeichnung (für "Alles zeigen" und die Musterlösung) */
function bounds(dg) {
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  const add = (x, y) => { x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y); };
  for (const n of dg.nodes) {
    const g = geom(dg, n); add(g.x, g.y); add(g.x + g.w, g.y + g.h);
    if (n.kind === 'actor') { add(g.x + g.w / 2 - 60, g.y + g.h + 36); add(g.x + g.w / 2 + 60, g.y + g.h + 36); }
  }
  for (const e of dg.edges) {
    const pts = edgePoints(dg, e); if (!pts) continue;
    pts.forEach(p => add(p.x, p.y));
    if (e.label) { const o = (e.off && e.off.lab) || { x: 0, y: 0 }, l0 = labelPos(pts, !!EK[e.kind].msg, (!!e.from && e.from === e.to)), lp = { ...l0, x: l0.x + o.x, y: l0.y + o.y }; const w = tw(e.label, 12.5) + 10; add(lp.x - (lp.anchor === 'start' ? 0 : w / 2), lp.y - 22); add(lp.x + (lp.anchor === 'start' ? w : w / 2), lp.y + 8); }
  }
  if (x1 > x2) return { x: 0, y: 0, w: 400, h: 300 };
  return { x: x1 - 30, y: y1 - 40, w: x2 - x1 + 60, h: y2 - y1 + 70 };
}

/* ---------- Kleine Symbole für die Werkzeugleiste ---------- */
function iconNode(kind) {
  const m = {
    start: '<circle cx="22" cy="14" r="7" class="ik"/>',
    end: '<circle cx="22" cy="14" r="9" class="i"/><circle cx="22" cy="14" r="5" class="ik"/>',
    action: '<rect x="4" y="5" width="36" height="18" rx="8" class="i"/>',
    decision: '<polygon points="22,2 34,14 22,26 10,14" class="i"/>',
    merge: '<polygon points="22,2 34,14 22,26 10,14" class="i"/><path d="M4 6 L14 12 M4 22 L14 16 M34 14 H42" class="i"/>',
    bar: '<rect x="4" y="11" width="36" height="5" class="ik"/>',
    note: '<path d="M8 3 H29 L35 9 V25 H8 Z" class="i"/><path d="M29 3 V9 H35" class="i"/>',
    freetext: '<text x="22" y="19" text-anchor="middle" font-size="12" font-family="Segoe UI,Arial,sans-serif" fill="#1d2433">Text</text>',
    actor: '<circle cx="22" cy="6" r="3.6" class="i"/><path d="M22 10 V18 M15 13 H29 M22 18 L17 26 M22 18 L27 26" class="i"/>',
    usecase: '<ellipse cx="22" cy="14" rx="18" ry="10" class="i"/>',
    system: '<rect x="4" y="2" width="36" height="24" class="i"/><path d="M14 7 H30" stroke="#1d2433" stroke-width="2"/>',
    class: '<rect x="7" y="2" width="30" height="24" class="i"/><path d="M7 9 H37 M7 17 H37" class="i"/>',
    state: '<rect x="4" y="5" width="36" height="18" rx="7" class="i"/><path d="M15 14 H29" stroke="#1d2433" stroke-width="1.5"/>',
    lifeline: '<rect x="9" y="1" width="26" height="10" class="i"/><path d="M22 11 V27" class="i" stroke-dasharray="3 2"/>',
    lifelineActor: '<circle cx="22" cy="3.5" r="2.5" class="i"/><path d="M22 6 V10 M18 8 H26 M22 10 L19 14 M22 10 L25 14 M22 15 V27" class="i" stroke-dasharray=""/>',
    activation: '<path d="M22 1 V27" class="i" stroke-dasharray="3 2"/><rect x="18" y="6" width="8" height="16" class="i"/>',
    fragment: '<rect x="3" y="3" width="38" height="22" class="i"/><path d="M3 3 H17 V8 L14 11 H3" class="i"/>',
    flowfinal: '<circle cx="22" cy="14" r="9" class="i"/><path d="M15.6 7.6 L28.4 20.4 M28.4 7.6 L15.6 20.4" class="i"/>',
    objnode: '<rect x="5" y="6" width="34" height="16" class="i"/>',
    sendsig: '<polygon points="4,5 31,5 40,14 31,23 4,23" class="i"/>',
    acceptev: '<polygon points="4,5 40,5 40,23 4,23 13,14" class="i"/>',
    timeev: '<path d="M14 3 H30 L14 25 H30 Z" class="i"/>',
    partition: '<rect x="4" y="2" width="17" height="24" class="i"/><rect x="21" y="2" width="17" height="24" class="i"/><path d="M4 8 H38" class="i"/>',
    actframe: '<rect x="3" y="3" width="38" height="22" rx="6" class="i"/><path d="M8 9 H20" stroke="#1d2433" stroke-width="2"/>',
    compstate: '<rect x="3" y="2" width="38" height="24" rx="6" class="i"/><path d="M3 9 H41" class="i"/><rect x="9" y="13" width="12" height="8" rx="3" class="i"/><rect x="25" y="13" width="12" height="8" rx="3" class="i"/>',
    history: '<circle cx="22" cy="14" r="10" class="i"/><text x="22" y="18.5" font-size="12" font-weight="700" text-anchor="middle" fill="#1d2433">H</text>',
    deephistory: '<circle cx="22" cy="14" r="10" class="i"/><text x="22" y="18.5" font-size="11" font-weight="700" text-anchor="middle" fill="#1d2433">H*</text>',
    junction: '<circle cx="22" cy="14" r="5" class="ik"/>',
    terminate: '<path d="M14 6 L30 22 M30 6 L14 22" class="i" stroke-width="2.4"/>',
    destroy: '<path d="M22 1 V12" class="i" stroke-dasharray="3 2"/><path d="M15 9 L29 23 M29 9 L15 23" class="i" stroke-width="2.4"/>',
    entrypoint: '<rect x="6" y="4" width="22" height="20" rx="5" class="i"/><circle cx="28" cy="14" r="5" class="i"/>',
    exitpoint: '<rect x="6" y="4" width="22" height="20" rx="5" class="i"/><circle cx="28" cy="14" r="5" class="i"/><path d="M24.5 10.5 L31.5 17.5 M31.5 10.5 L24.5 17.5" class="i"/>',
    iface: '<rect x="7" y="2" width="30" height="24" class="i"/><path d="M7 12 H37 M7 18 H37" class="i"/><text x="22" y="9.5" font-size="6.5" text-anchor="middle" fill="#1d2433">«interface»</text>',
    enum: '<rect x="7" y="2" width="30" height="24" class="i"/><path d="M7 12 H37 M7 22 H37" class="i"/><text x="22" y="9.5" font-size="6" text-anchor="middle" fill="#1d2433">«enum»</text>',
    package: '<rect x="4" y="3" width="15" height="6" class="i"/><rect x="4" y="9" width="36" height="17" class="i"/>',
  };
  return `<svg viewBox="0 0 44 28">${m[kind] || ''}</svg>`;
}
function iconEdge(kind) {
  const K = EK[kind]; const a = { x: 4, y: 14 }, b = { x: 40, y: 14 };
  const dash = K.line === 'dash' ? ' stroke-dasharray="4 3"' : '';
  return `<svg viewBox="0 0 44 28"><path d="M4 14 H40" class="eline"${dash}/>${headSvg(K.head, b, a, 0.75)}</svg>`;
}

/* Symbol für „Seitenleiste zu-/aufklappen“: Fenster mit Leiste links oder rechts und einem Pfeil in Klapprichtung */
function leistenSymbol(seite, offen) {
  const links = seite === 'links', zu = links === offen; // Pfeil zeigt dorthin, wohin die Leiste sich bewegt
  const sx = links ? 1 : 13, lx = links ? 7 : 13, cx = links ? 13 : 7;
  const pfeil = zu ? `M${cx + 1.5} 5 L${cx - 1.5} 8 L${cx + 1.5} 11` : `M${cx - 1.5} 5 L${cx + 1.5} 8 L${cx - 1.5} 11`;
  return `<svg viewBox="0 0 20 16" width="20" height="16" aria-hidden="true"><rect x="1" y="1" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/>` +
    `<rect x="${sx}" y="1" width="6" height="14" rx="2" fill="currentColor" opacity="${offen ? '.45' : '.12'}"/><line x1="${lx}" y1="1" x2="${lx}" y2="15" stroke="currentColor" stroke-width="1.5"/>` +
    `<path d="${pfeil}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
