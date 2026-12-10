/* =====================================================================
   Eigene Aufgaben, Speichern/Öffnen, KI-Korrektur
   ===================================================================== */

/* ---------- Eigene Aufgaben (im Browser gespeichert) ---------- */
const Custom = {
  list() { const l = LS.get('custom'); return Array.isArray(l) ? l : []; },
  save(l) { LS.set('custom', l); },
  get(id) { return this.list().find(t => t.id === id); },
  upsert(t) { const l = this.list(), i = l.findIndex(x => x.id === t.id); const c = clone(t); delete c._sol; if (i >= 0) l[i] = c; else l.push(c); this.save(l); },
  remove(id) { this.save(this.list().filter(t => t.id !== id)); },
};
const CUSTOM_PLACEHOLDER = {
  id: '__none', custom: true, placeholder: true, type: null, level: 1, hints: [], title: 'Noch keine eigene Aufgabe',
  text: `Hier legst du eigene Aufgaben an – zum Beispiel aus alten IHK-Prüfungen, aus dem Unterricht oder aus dem Internet.

So geht es:
1. Klicke auf „Neue Aufgabe“.
2. Kopiere den Aufgabentext (z. B. aus einem PDF) und füge ihn mit Strg+V ein. Wähle die Diagrammart.
3. Zeichne einmal die Musterlösung (z. B. nach den Lösungshinweisen). Danach korrigiert das Programm deine Übungen dazu.
   Ohne Musterlösung kannst du die KI-Korrektur nutzen.`
};

function showModal(title, html) { $('#mTitle').textContent = title; $('#mBody').innerHTML = html; $('#modal').hidden = false; }
function showInfo(title, html) { showModal(title, `<div style="padding-top:8px">${html}</div><div class="formBtns"><button class="btn primary" onclick="closeModal()">Verstanden</button></div>`); }

function openTaskDialog(edit) {
  const t = edit ? App.task : { title: '', type: 'activity', level: 2, text: '', hints: [], explain: '', chooseType: false };
  const opt = (v, cur, label) => `<option value="${v}"${v === cur ? ' selected' : ''}>${esc(label)}</option>`;
  showModal(edit ? 'Eigene Aufgabe bearbeiten' : 'Neue eigene Aufgabe', `<div class="form" style="padding-top:10px">
    <label class="pf"><span>Titel</span><input type="text" id="fTitle" value="${esc(t.title)}" placeholder="z. B. IHK Sommer 2023 – Fahrkartenautomat"></label>
    <div class="row2">
      <label class="pf"><span>Diagrammart der Lösung</span><select id="fType">${TYPE_ORDER.map(k => opt(k, t.type, TYPES[k].name)).join('')}</select></label>
      <label class="pf"><span>Schwierigkeit</span><select id="fLevel">${[1, 2, 3].map(l => opt(String(l), String(t.level), LEVEL_NAME[l])).join('')}</select></label>
    </div>
    <label class="pcheck"><input type="checkbox" id="fChoose"${t.chooseType ? ' checked' : ''}> Beim Üben soll ich die Diagrammart selbst herausfinden (wie bei „Gemischt“)</label>
    <label class="pf"><span>Aufgabentext</span><textarea id="fText" class="big" placeholder="Kopiere den Aufgabentext z. B. aus einem PDF oder einer Internetseite und füge ihn hier mit Strg+V ein.">${esc(t.text)}</textarea></label>
    <label class="pf"><span>Hinweise (optional, ein Hinweis pro Zeile)</span><textarea id="fHints" placeholder="z. B. Es gibt zwei Akteure.">${esc((t.hints || []).join('\n'))}</textarea></label>
    <label class="pf"><span>Erklärung zur Musterlösung (optional)</span><textarea id="fExplain" placeholder="Wird bei „Lösung anzeigen“ unter der Musterlösung angezeigt.">${esc(t.explain || '')}</textarea></label>
    <div class="formBtns"><button class="btn" onclick="closeModal()">Abbrechen</button><button class="btn primary" id="fSave">${ic('save')} Aufgabe speichern</button></div>
  </div>`);
  $('#fText').focus();
  $('#fSave').onclick = () => {
    const title = $('#fTitle').value.trim(), text = $('#fText').value.trim(), type = $('#fType').value;
    if (!text) { toast('Bitte füge einen Aufgabentext ein.'); $('#fText').focus(); return; }
    const nt = edit ? clone(App.task) : { id: 'c' + Date.now().toString(36), custom: true, solution: null, created: new Date().toISOString() };
    if (edit && nt.solution && nt.solution.type !== type && nt.solution.nodes.length) {
      if (!confirm('Du hast die Diagrammart geändert. Die bisherige Musterlösung passt dann nicht mehr und wird gelöscht. Fortfahren?')) return;
      nt.solution = null;
    }
    Object.assign(nt, {
      title: title || text.split('\n')[0].slice(0, 60), type, level: +$('#fLevel').value, text, chooseType: $('#fChoose').checked,
      hints: $('#fHints').value.split('\n').map(x => x.trim()).filter(Boolean), explain: $('#fExplain').value.trim(),
    });
    Custom.upsert(nt); closeModal(); openTask('custom', nt.id);
    if (!edit) toast('Aufgabe gespeichert. Klicke auf „Musterlösung zeichnen“, damit das Programm deine Übungen korrigieren kann.');
  };
}
function enterSolEdit() {
  const t = App.task; if (!t || !t.custom || t.placeholder) return;
  if (edOpen()) commitEditor();
  persistNow(); closeResult(); closeSolution();
  App.editSol = true; App.diagType = t.type;
  D = t.solution && t.solution.type === t.type ? clone(t.solution) : newDiagram(t.type);
  D.seq = Math.max(D.seq || 1, 1);
  App.undo = []; App.redo = []; App.sel = null; App.mode = 'select'; App.marks = null;
  ensureCanvasSize(); wrap.scrollTo(0, 0); renderAll();
  toast('Zeichne jetzt die Musterlösung. Tipp: Beschrifte die Elemente mit den Wörtern aus der Aufgabe – daran erkennt das Programm später deine Übung.');
}
function exitSolEdit() {
  if (edOpen()) commitEditor();
  persistNow(); App.editSol = false;
  App.task = Custom.get(App.task.id) || App.task;
  App.diagType = isChoose() ? (LS.get('mixtype.' + App.task.id) || null) : App.task.type;
  loadDrawing(); renderAll();
  toast(App.task.solution && App.task.solution.nodes.length ? 'Musterlösung gespeichert. Jetzt kannst du die Aufgabe üben und kontrollieren.' : 'Die Musterlösung ist noch leer.');
}
$('#cNew').onclick = () => openTaskDialog(false);
$('#cEdit').onclick = () => openTaskDialog(true);
$('#cSol').onclick = () => App.editSol ? exitSolEdit() : enterSolEdit();
$('#cTake').onclick = () => {
  const t = App.task;
  if (App.editSol) { toast('Du bearbeitest gerade schon die Musterlösung.'); return; }
  if (App.diagType !== t.type) { toast(`Deine Zeichnung ist ${App.diagType ? 'ein ' + TYPES[App.diagType].name : 'leer'} – die Aufgabe braucht ein ${TYPES[t.type].name}.`); return; }
  if (!D.nodes.length) { toast('Deine Zeichnung ist leer.'); return; }
  if (t.solution && t.solution.nodes.length && !confirm('Die vorhandene Musterlösung wird durch deine aktuelle Zeichnung ersetzt. Fortfahren?')) return;
  persistNow(); t.solution = clone(D); Custom.upsert(t); renderTaskCard(); toast('Deine Zeichnung ist jetzt die Musterlösung dieser Aufgabe.');
};
$('#cDel').onclick = () => {
  const t = App.task; if (!t || t.placeholder) return;
  if (!confirm(`Die Aufgabe „${t.title}“ und deine Zeichnungen dazu wirklich löschen?`)) return;
  App.editSol = false; Custom.remove(t.id);
  try { Object.keys(localStorage).filter(k => k.startsWith('umltrainer.draw.cust.' + t.id + '.')).forEach(k => localStorage.removeItem(k)); } catch (e) { }
  App.task = null; openTask('custom'); toast('Aufgabe gelöscht.');
};
$('#cExport').onclick = () => {
  const l = Custom.list(); if (!l.length) { toast('Es gibt noch keine eigenen Aufgaben.'); return; }
  persistNow();
  saveFile('UML-Trainer-Aufgaben.json', jsonBlob({ app: 'UML-Trainer', kind: 'tasks', version: 1, date: new Date().toISOString(), tasks: l }), 'UML-Trainer-Aufgaben', '.json');
};
$('#cImport').onclick = () => openAnyFile();

/* ---------- Dateien speichern und öffnen ---------- */
const jsonBlob = o => new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' });
const safeName = s => String(s || 'Zeichnung').replace(/[^A-Za-z0-9ÄÖÜäöüß _.-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Zeichnung';
async function saveFile(name, blob, desc, ext) {
  if (window.showSaveFilePicker) {
    try {
      const h = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: desc, accept: { [blob.type || 'application/octet-stream']: [ext] } }] });
      const w = await h.createWritable(); await w.write(blob); await w.close();
      toast('Gespeichert: ' + h.name); return true;
    } catch (e) { if (e && e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  toast('Gespeichert im Ordner für heruntergeladene Dateien: ' + name); return true;
}
function pickFile(accept) {
  return new Promise(res => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = accept;
    i.onchange = () => { const f = i.files[0]; if (!f) return res(null); const r = new FileReader(); r.onload = () => res({ name: f.name, text: r.result }); r.onerror = () => res(null); r.readAsText(f); };
    i.click();
  });
}
async function openAnyFile() {
  const f = await pickFile('.json,application/json'); if (!f) return;
  let o; try { o = JSON.parse(f.text); } catch (e) { toast('Diese Datei kann nicht gelesen werden (kein UML-Trainer-Format).'); return; }
  if (!o || o.app !== 'UML-Trainer') { toast('Diese Datei stammt nicht vom UML-Trainer.'); return; }
  if (o.kind === 'tasks') {
    const l = Custom.list(), ids = new Set(l.map(t => t.id)); let n = 0;
    for (const t of o.tasks || []) {
      if (!t || !t.text || !TYPES[t.type]) continue;
      const c = clone(t); c.custom = true; if (ids.has(c.id)) c.id = 'c' + Date.now().toString(36) + n; ids.add(c.id); l.push(c); n++;
    }
    Custom.save(l); openTask('custom', l.length ? l[l.length - n] && l[l.length - n].id : undefined);
    toast(n + ' Aufgabe(n) importiert. Du findest sie unter „Eigene“.'); return;
  }
  if (o.kind === 'backup') {
    if (!confirm('Sicherung laden? Deine aktuellen Zeichnungen, eigenen Aufgaben und dein Fortschritt werden durch die Sicherung ersetzt.')) return;
    try {
      Object.keys(localStorage).filter(k => k.startsWith('umltrainer.') && !AI_GEHEIM.includes(k)).forEach(k => localStorage.removeItem(k));
      for (const [k, v] of Object.entries(o.data || {})) if (k.startsWith('umltrainer.') && !AI_GEHEIM.includes(k)) localStorage.setItem(k, v);
    } catch (e) { toast('Sicherung konnte nicht geladen werden: ' + e.message); return; }
    window.removeEventListener('beforeunload', persistNow);
    location.reload(); return;
  }
  if (o.kind === 'drawing') {
    const d = o.diagram;
    if (!d || !Array.isArray(d.nodes) || !TYPES[d.type]) { toast('Die Zeichnung in der Datei ist beschädigt.'); return; }
    if (!App.diagType || App.task.placeholder) { toast('Öffne zuerst eine Aufgabe (bei „Gemischt“: Diagrammart wählen).'); return; }
    if (d.type !== App.diagType) { toast(`Die Datei enthält ein ${TYPES[d.type].name}. Öffne zuerst eine Aufgabe dieser Diagrammart.`); return; }
    if ((D.nodes.length || D.edges.length) && !confirm('Die aktuelle Zeichnung durch die Zeichnung aus der Datei ersetzen? (Mit Strg+Z kannst du das rückgängig machen.)')) return;
    pushUndo(); D = clone(d); D.seq = Math.max(D.seq || 1, 1000); App.sel = null; ensureCanvasSize(); render(); renderProps(); persistSoon(); zoomFit();
    toast('Zeichnung geladen: ' + f.name); return;
  }
  toast('Unbekannter Dateityp.');
}
const SVG_EXPORT_CSS = `text{fill:var(--textfarbe,#1d2433);font-family:"Segoe UI",Arial,sans-serif}.shape{fill:var(--fuell,#fff);stroke:var(--linie,#1d2433);stroke-width:var(--dicke,1.6)}.shape.sys{fill:var(--fuell,#fbfcff)}.shape.note{fill:var(--fuell,#fffbe6)}.shape.act{fill:var(--fuell,#f8fafc)}.fill-ink{fill:var(--linie,#1d2433)}.sline{fill:none;stroke:var(--linie,#1d2433);stroke-width:var(--dicke,1.6)}.lline{stroke:var(--linie,#1d2433);stroke-width:1.3;stroke-dasharray:7 5}.frame{fill:none;stroke:var(--linie,#1d2433);stroke-width:var(--dicke,1.5)}.fhit,.ehit{fill:none;stroke:none}.divider{stroke:var(--linie,#1d2433);stroke-width:1.3;stroke-dasharray:6 4}.hit{fill:none}.eline{fill:none;stroke:var(--linie,#1d2433);stroke-width:var(--dicke,1.6)}.ehead{fill:none;stroke:var(--linie,#1d2433);stroke-width:var(--dicke,1.6)}.ehead.filled{fill:var(--linie,#1d2433)}.ehead.hollow{fill:#fff}.lblbg{fill:#fff;fill-opacity:.88}`;
function standaloneSvg(dg, title) {
  const b = bounds(dg), L = diagramLayers(dg), top = title ? 30 : 0;
  const body = dg.type === 'sequence' ? L.back + L.nodes + L.edges : L.back + L.edges + L.nodes;
  const w = Math.ceil(b.w), h = Math.ceil(b.h + top);
  return { w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${b.x} ${b.y - top} ${w} ${h}"><style>${SVG_EXPORT_CSS}</style><rect x="${b.x}" y="${b.y - top}" width="${w}" height="${h}" fill="#fff"/>` +
    (title ? `<text x="${b.x + 12}" y="${b.y - top + 20}" font-size="14" font-weight="700">${esc(title)}</text>` : '') + body + '</svg>' };
}
async function svgToPng(o, scale = 2) {
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('Bild konnte nicht erzeugt werden')); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.svg); });
  const c = document.createElement('canvas'); c.width = Math.ceil(o.w * scale); c.height = Math.ceil(o.h * scale);
  const ctx = c.getContext('2d'); ctx.scale(scale, scale); ctx.drawImage(img, 0, 0, o.w, o.h);
  return await new Promise(r => c.toBlob(r, 'image/png'));
}
async function fileAction(act) {
  $('#fileMenu').hidden = true;
  if (edOpen()) commitEditor();
  persistNow();
  const title = App.task && !App.task.placeholder ? App.task.title : 'Zeichnung';
  if (act === 'png' || act === 'drawing') {
    if (!App.diagType || !D || !D.nodes.length) { toast('Die Zeichnung ist leer – es gibt nichts zu speichern.'); return; }
  }
  if (act === 'png') {
    try {
      const blob = await svgToPng(standaloneSvg(D, `${TYPES[D.type].name} – ${title}${App.editSol ? ' (Musterlösung)' : ''}`));
      await saveFile(safeName(title) + '.png', blob, 'PNG-Bild', '.png');
    } catch (e) { toast('Das Bild konnte nicht gespeichert werden: ' + e.message); }
  } else if (act === 'drawing') {
    await saveFile(safeName(title) + '.uml.json', jsonBlob({ app: 'UML-Trainer', kind: 'drawing', version: 1, task: title, diagram: D }), 'UML-Trainer-Zeichnung', '.json');
  } else if (act === 'open') openAnyFile();
  else if (act === 'backup') {
    const data = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('umltrainer.') && !AI_GEHEIM.includes(k)) data[k] = localStorage.getItem(k); } } catch (e) { }
    const d = new Date(), ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    await saveFile(`UML-Trainer-Sicherung-${ds}.json`, jsonBlob({ app: 'UML-Trainer', kind: 'backup', version: 1, date: d.toISOString(), data }), 'UML-Trainer-Sicherung', '.json');
  }
}
$('#btnFile').onclick = ev => { ev.stopPropagation(); $('#fileMenu').hidden = !$('#fileMenu').hidden; };
$('#fileMenu').addEventListener('click', ev => { const b = ev.target.closest('[data-act]'); if (b) fileAction(b.dataset.act); });
document.addEventListener('click', ev => { if (!ev.target.closest('.menuWrap')) $('#fileMenu').hidden = true; });

/* ---------- Zeichnung als Text (für die KI) ---------- */
const oneLine = t => String(t || '').replace(/\s*\n\s*/g, ' / ').trim();
function diagramToText(dg, praefix = 'E') {
  if (!dg || !dg.nodes.length) return 'Die Zeichnung ist leer.';
  const L = [], id = new Map(); dg.nodes.forEach((n, i) => id.set(n.id, praefix + (i + 1)));
  const ref = nid => { const n = nodeOf(dg, nid); return n ? `${id.get(nid)}${n.text ? ' ' + q(oneLine(n.text)) : ''}` : '?'; };
  L.push('Diagrammart: ' + TYPES[dg.type].name, '', 'Elemente:');
  for (const n of dg.nodes) {
    let d = `- ${id.get(n.id)}: ${n.kind === 'class' && n.stereo ? 'Klasse «' + n.stereo + '»' : nkName(n.kind, dg.type)}`;
    if (n.kind === 'fragment') d += ` mit Operator ${q(n.op)}${n.g1 ? ' ' + n.g1 : ''}${(n.op === 'alt' || n.op === 'par') && n.g2 ? '; zweiter Bereich: ' + n.g2 : ''}`;
    else if (n.text) d += ' ' + q(oneLine(n.text));
    if (n.kind === 'class') { if (n.abstract) d += ' (abstrakt)'; d += ` | Attribute: ${oneLine(n.attrs) || '–'} | Methoden: ${oneLine(n.ops) || '–'}`; }
    if (n.kind === 'state' && n.acts) d += ` | interne Aktivitäten: ${oneLine(n.acts)}`;
    if (n.kind === 'usecase' && n.ext) d += ` | Erweiterungspunkte: ${oneLine(n.ext)}`;
    if (ATTACHED.includes(n.kind)) d += n.on ? ` auf der Lebenslinie von ${ref(n.on)}` : ' (liegt auf keiner Lebenslinie)';
    if (n.kind === 'activation' && n.on) { const m = dg.edges.filter(e => EK[e.kind].msg).sort((a, b) => a.y - b.y); const inside = m.map((e, i) => (e.y >= n.y && e.y <= n.y + n.h) ? i + 1 : 0).filter(Boolean); if (inside.length) d += ` (umfasst die Nachrichten ${inside.join(', ')})`; }
    const cont = dg.nodes.filter(c => CONTAINERS.includes(c.kind) && c !== n && centerIn(dg, n, c));
    if (cont.length) d += ` – liegt innerhalb von ${cont.map(c => ref(c.id)).join(', ')}`;
    L.push(d);
  }
  const msgs = dg.edges.filter(e => EK[e.kind].msg).sort((a, b) => a.y - b.y), other = dg.edges.filter(e => !EK[e.kind].msg && e.from && e.to);
  if (msgs.length) {
    L.push('', 'Nachrichten in zeitlicher Reihenfolge (von oben nach unten):');
    msgs.forEach((e, i) => {
      const fr = dg.nodes.filter(f => f.kind === 'fragment' && e.y > f.y && e.y < f.y + f.h).map(f => {
        const part = (f.op === 'alt' || f.op === 'par') ? (e.y > f.y + f.h * (f.split ?? 0.5) ? ' (unterer Bereich ' + (f.g2 || '') + ')' : ' (oberer Bereich ' + (f.g1 || '') + ')') : '';
        return `${id.get(f.id)} ${f.op}${part}`;
      });
      L.push(`${i + 1}. ${ref(e.from)} → ${ref(e.to)}: ${EK[e.kind].name}${e.label ? ' ' + q(oneLine(e.label)) : ' (ohne Beschriftung)'}${fr.length ? ' – innerhalb Fragment ' + fr.join(', ') : ''}`);
    });
  }
  if (other.length) {
    L.push('', 'Verbindungen:');
    const dir = { gen: ' (leeres Dreieck zeigt auf das Ziel)', real: ' (gestrichelt, leeres Dreieck zeigt auf das Ziel)', agg: ' (leere Raute beim Ziel)', comp: ' (gefüllte Raute beim Ziel)', include: ' (Pfeil zeigt auf das Ziel)', extend: ' (Pfeil zeigt auf das Ziel)', dirassoc: ' (Pfeilspitze beim Ziel)', dep: ' (Pfeil zeigt auf das Ziel)', flow: ' (Pfeil zeigt auf das Ziel)', transition: ' (Pfeil zeigt auf das Ziel)' };
    for (const e of other) {
      if (e.kind === 'aclink') { const te = edgeOf(dg, e.to); L.push(`- ${ref(e.from)} ist Assoziationsklasse der Beziehung ${te ? ref(te.from) + ' – ' + ref(te.to) : '?'}`); continue; }
      if (e.kind === 'noteLink') { L.push(`- Notiz-Verbindung ${ref(e.from)} – ${ref(e.to)}`); continue; }
      let d = `- ${ref(e.from)} ${e.kind === 'assoc' ? '–' : '→'} ${ref(e.to)}: ${EK[e.kind].name}${dir[e.kind] || ''}`;
      if (e.label) d += `, Beschriftung ${q(oneLine(e.label))}`;
      if (dg.type === 'class') {
        if (e.sm || e.tm) d += `, Multiplizität bei ${id.get(e.from)}: ${e.sm || '–'}, bei ${id.get(e.to)}: ${e.tm || '–'}`;
        if (e.sr || e.tr) d += `, Rollenname bei ${id.get(e.from)}: ${e.sr || '–'}, bei ${id.get(e.to)}: ${e.tr || '–'}`;
      }
      L.push(d);
    }
  }
  return L.join('\n');
}

/* ---------- KI-Prüfung (freiwillig): Aus, Lokal (Ollama) oder eigener Dienst (OpenAI-Schnittstelle) ----------
   Standard ist „Aus“. Ohne ausdrückliche Auswahl fragt die App keine KI an – auch nicht,
   wenn auf dem PC eine lokale KI läuft oder der Ordner „lokale-ki“ vorhanden ist. */

/* Geheime Einträge: nie in Sicherungen oder Exporten (alte Namen bleiben drin, damit sie auch aus alten Speicherständen nie herausgehen) */
const AI_GEHEIM = ['umltrainer.apikey', 'umltrainer.ai.key', 'umltrainer.ai.user', 'umltrainer.ai.pass', 'umltrainer.ai.email'];
/* Passwort und Anmelde-Token liegen nur im Arbeitsspeicher dieser Seite – nie im Browser-Speicher */
const KI_SITZUNG = { pass: '', token: '' };
const KI_MELDUNG = {
  ok: 'Verbindung erfolgreich',
  angemeldet: 'Angemeldet',
  offline: 'Server nicht erreichbar',
  anmeldung: 'Anmeldung fehlgeschlagen',
  verboten: 'Zugriff verweigert',
  keinModell: 'Kein Modell gefunden',
  modellFehlt: 'Modell nicht gefunden',
  zeit: 'Keine Antwort (Zeitüberschreitung)',
  keineEmail: 'Dieser Dienst unterstützt keine Anmeldung per E-Mail',
};

/* Alte Einstellungen übernehmen und nicht mehr erlaubte Einträge entfernen */
(function kiEinstellungenAufraeumen() {
  const weg = k => { try { localStorage.removeItem('umltrainer.' + k); } catch (e) { } };
  const alt = LS.get('ai.art');
  if (alt != null && LS.get('ai.modus') == null) LS.set('ai.modus', alt === 'ollama' ? 'lokal' : alt === 'openai' ? 'dienst' : 'aus');
  if (LS.get('ai.auth') == null) { if (LS.get('ai.key')) LS.set('ai.auth', 'schluessel'); else if (LS.get('ai.user')) LS.set('ai.auth', 'benutzer'); }
  // Passwörter werden nicht mehr gespeichert; der frühere Claude-Zugang entfällt
  ['ai.art', 'ai.pass', 'apikey', 'aimodel'].forEach(weg);
})();

const aiModus = () => { const m = LS.get('ai.modus'); return m === 'lokal' || m === 'dienst' ? m : 'aus'; };
const ohneSlash = u => String(u || '').trim().replace(/\/+$/, '');
const lokalUrl = () => ohneSlash(LS.get('ai.ollamaUrl') || 'http://localhost:11434');
const dienstUrl = () => ohneSlash(LS.get('ai.url'));
const dienstAuth = () => LS.get('ai.auth') || 'keine';
const kiUrsprung = url => { try { return new URL(url).origin; } catch (e) { return ''; } };
/* Bei der E-Mail-Anmeldung (Open-WebUI-Schnittstelle) laufen Anmeldung, Modelle und Chat über <Server>/api */
const dienstBasis = (url, auth) => auth === 'email' && kiUrsprung(url) ? kiUrsprung(url) + '/api' : ohneSlash(url);

function aiName() {
  const m = aiModus();
  if (m === 'lokal') return 'Lokale KI (' + (LS.get('ai.ollamaModel') || '–') + ')';
  if (m === 'dienst') return 'Eigener Dienst (' + (LS.get('ai.model') || '–') + ')';
  return 'Aus';
}
/* Leer = bereit, sonst ein kurzer Grund */
function aiFehlt() {
  const m = aiModus();
  if (m === 'aus') return 'Die KI-Prüfung ist ausgeschaltet.';
  if (m === 'lokal') return LS.get('ai.ollamaModel') ? '' : 'Bitte ein Modell auswählen.';
  if (!dienstUrl()) return 'Bitte die Adresse eintragen.';
  if (!LS.get('ai.model')) return 'Bitte ein Modell eintragen.';
  const a = dienstAuth();
  if (a === 'schluessel' && !LS.get('ai.key')) return 'Bitte den API-Schlüssel eintragen.';
  if (a === 'benutzer' && !(LS.get('ai.user') && KI_SITZUNG.pass)) return 'Bitte anmelden.';
  if (a === 'email' && !KI_SITZUNG.token) return 'Bitte anmelden.';
  return '';
}
function kiHeaders(auth, w) {
  const h = { 'content-type': 'application/json' };
  if (auth === 'schluessel' && w.key) h.authorization = 'Bearer ' + w.key;
  if (auth === 'benutzer' && w.user) h.authorization = 'Basic ' + btoa(unescape(encodeURIComponent(w.user + ':' + (w.pass || ''))));
  if (auth === 'email' && w.token) h.authorization = 'Bearer ' + w.token;
  return h;
}
async function mitZeitlimit(ms, f) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
  try { return await f(ctl.signal); } finally { clearTimeout(timer); }
}
/* Netzwerkfehler werden zu kurzen, festen Meldungen – nie mit Adresse, Schlüssel oder Passwort */
async function kiFetch(url, opt = {}, ms = 15000) {
  try { return await mitZeitlimit(ms, signal => fetch(url, { ...opt, signal, credentials: 'omit', referrerPolicy: 'no-referrer' })); }
  catch (e) { throw new Error(e.name === 'AbortError' ? KI_MELDUNG.zeit : KI_MELDUNG.offline); }
}
function kiStatusText(status, wofuer) {
  if (status === 401) return KI_MELDUNG.anmeldung;
  if (status === 403) return KI_MELDUNG.verboten;
  if (status === 404) return wofuer === 'modell' ? KI_MELDUNG.modellFehlt : 'Adresse nicht gefunden';
  if (status === 402 || status === 429) return 'Limit erreicht – später erneut versuchen';
  return 'Fehler vom Server (' + status + ')';
}

/* --- Verbindungen --- */
async function lokaleModelle(url) {
  const res = await kiFetch(ohneSlash(url) + '/api/tags');
  if (!res.ok) throw new Error(kiStatusText(res.status));
  const j = await res.json().catch(() => ({}));
  return (j.models || []).map(m => m.name).filter(Boolean);
}
async function dienstModelle(url, auth, w) {
  const res = await kiFetch(dienstBasis(url, auth) + '/models', { headers: kiHeaders(auth, w) });
  if (!res.ok) throw new Error(kiStatusText(res.status));
  const j = await res.json().catch(() => ({}));
  return (Array.isArray(j.data) ? j.data : Array.isArray(j.models) ? j.models : []).map(m => m.id || m.name).filter(Boolean);
}
/* Unterstützt der Server Anmeldung per E-Mail und Registrierung? (Open-WebUI-Schnittstelle: GET /api/config) */
async function dienstKonfig(url) {
  const o = kiUrsprung(url);
  if (!o) return null;
  try {
    const res = await kiFetch(o + '/api/config', {}, 8000);
    if (!res.ok) return null;
    const j = await res.json(), f = j && j.features;
    if (!f) return null;
    return { email: f.enable_login_form !== false, registrieren: !!f.enable_signup, seite: o + '/auth' };
  } catch (e) { return null; }
}
async function emailAnmelden(url, email, pass) {
  const o = kiUrsprung(url);
  if (!o) throw new Error('Adresse ungültig');
  const res = await kiFetch(o + '/api/v1/auths/signin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: pass }) });
  if (res.status === 404 || res.status === 405) throw new Error(KI_MELDUNG.keineEmail);
  if (res.status === 400 || res.status === 401 || res.status === 403) throw new Error(KI_MELDUNG.anmeldung);
  if (!res.ok) throw new Error(kiStatusText(res.status));
  const j = await res.json().catch(() => ({}));
  if (!j.token) throw new Error(KI_MELDUNG.anmeldung);
  return j.token;
}

/* Gemeinsamer Aufruf: nutzt nur die ausdrücklich gewählte KI */
async function callKI(system, user, maxTokens = 2500, fortschritt) {
  const m = aiModus();
  if (m === 'lokal') return callLokal(system, user, fortschritt);
  if (m === 'dienst') return callDienst(system, user, maxTokens);
  throw new Error('Die KI-Prüfung ist ausgeschaltet.');
}
/* Lokale KI: Antwort wird gestreamt, damit die App den Fortschritt anzeigen kann.
   keep_alive: Modell bleibt 30 Minuten geladen (sonst dauert jede Prüfung 20 s länger). */
async function callLokal(system, user, fortschritt) {
  const model = LS.get('ai.ollamaModel');
  if (!model) throw new Error('Bitte unter „KI“ ein Modell auswählen.');
  const body = { model, stream: true, format: 'json', think: false, keep_alive: '30m', options: { temperature: 0.2, num_predict: 500 }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] };
  const senden = b => kiFetch(lokalUrl() + '/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }, 300000);
  let res = await senden(body);
  // Ältere Versionen oder Modelle ohne Denk-Modus kennen „think“ nicht → ohne erneut versuchen
  if (res.status === 400) { delete body.think; res = await senden(body); }
  if (res.status === 500) throw new Error('Die lokale KI ist abgestürzt. Schließe das Ollama-Fenster und starte ollama-starten.cmd neu.');
  if (!res.ok) throw new Error(kiStatusText(res.status, 'modell'));
  if (!res.body || !res.body.getReader) { const j = await res.json(); return (j.message && j.message.content) || ''; }
  const leser = res.body.getReader(), dec = new TextDecoder();
  let rest = '', text = '', teile = 0;
  for (;;) {
    const { done, value } = await leser.read();
    if (done) break;
    rest += dec.decode(value, { stream: true });
    const zeilen = rest.split('\n'); rest = zeilen.pop();
    for (const z of zeilen) {
      if (!z.trim()) continue;
      let j; try { j = JSON.parse(z); } catch (e) { continue; }
      if (j.error) throw new Error('Die lokale KI meldet einen Fehler.');
      if (j.message && j.message.content) { text += j.message.content; teile++; if (fortschritt) fortschritt(teile); }
    }
  }
  return text;
}
async function callDienst(system, user, maxTokens) {
  const auth = dienstAuth(), model = LS.get('ai.model');
  const w = { key: LS.get('ai.key') || '', user: LS.get('ai.user') || '', pass: KI_SITZUNG.pass, token: KI_SITZUNG.token };
  const res = await kiFetch(dienstBasis(dienstUrl(), auth) + '/chat/completions', {
    method: 'POST', headers: kiHeaders(auth, w),
    body: JSON.stringify({ model, temperature: 0.2, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
  }, 180000);
  if (!res.ok) throw new Error(kiStatusText(res.status, 'modell'));
  const j = await res.json();
  const c = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  return Array.isArray(c) ? c.map(x => x.text || '').join('') : (c || '');
}

/* --- Einstellungsdialog --- */
const geheimFeld = (id, name, ac, wert, was) => `<div class="pwFeld">
  <input type="password" id="${id}" name="${name}" autocomplete="${ac}" value="${esc(wert)}" spellcheck="false" autocapitalize="off">
  <button type="button" class="btn pwZeigen" data-fuer="${id}" data-an="${was} anzeigen" data-aus="${was} verbergen" aria-controls="${id}" aria-label="${was} anzeigen" title="${was} anzeigen">${ic('eye')}</button></div>`;

function openSettings(reason) {
  const modus = aiModus(), auth = dienstAuth(), email = LS.get('ai.email') || '';
  const lModell = LS.get('ai.ollamaModel') || '';
  const authOpt = [['keine', 'Keine Anmeldung'], ['schluessel', 'API-Schlüssel'], ['benutzer', 'Benutzername und Passwort'], ['email', 'E-Mail-Adresse und Passwort']];
  showModal('KI-Prüfung', `<form id="kiForm" class="form kiForm" novalidate>
    ${reason ? `<div class="hint">${esc(reason)}</div>` : ''}
    <p class="pdesc">„Lösung prüfen“ funktioniert immer – auch ohne KI und ohne Internet.</p>
    <fieldset class="kiWahl"><legend>KI-Prüfung</legend>
      ${[['aus', 'Aus'], ['lokal', 'Lokal'], ['dienst', 'Eigener Dienst']].map(([v, l]) => `<label class="kiOpt"><input type="radio" name="kiModus" value="${v}"${v === modus ? ' checked' : ''}><span>${l}</span></label>`).join('')}
    </fieldset>

    <div class="kiTeil" data-modus="lokal" hidden>
      <label class="pf"><span>Adresse</span><input type="url" id="kLUrl" value="${esc(lokalUrl())}" spellcheck="false" autocomplete="off"></label>
      <div class="pf"><label for="kLModell">Modell</label>
        <div class="kiZeile"><select id="kLModell">${lModell ? `<option selected>${esc(lModell)}</option>` : '<option value="">–</option>'}</select><button type="button" class="btn" id="kLLaden">Modelle laden</button></div></div>
    </div>

    <div class="kiTeil" data-modus="dienst" hidden>
      <label class="pf"><span>Adresse</span><input type="url" id="kUrl" value="${esc(dienstUrl())}" placeholder="https://server/v1" spellcheck="false" autocomplete="off"></label>
      <label class="pf"><span>Anmeldung</span><select id="kAuth">${authOpt.map(([v, l]) => `<option value="${v}"${v === auth ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <div class="pf" data-auth="schluessel"><label for="kKey">API-Schlüssel</label>${geheimFeld('kKey', 'api-key', 'off', LS.get('ai.key') || '', 'Schlüssel')}</div>
      <label class="pf" data-auth="benutzer"><span>Benutzername</span><input type="text" id="kUser" name="username" autocomplete="username" value="${esc(LS.get('ai.user') || '')}" spellcheck="false" autocapitalize="off"></label>
      <label class="pf" data-auth="email"><span>E-Mail-Adresse</span><input type="email" id="kEmail" name="email" autocomplete="username" value="${esc(email)}" spellcheck="false"></label>
      <div class="pf" data-auth="benutzer email"><label for="kPass">Passwort</label>${geheimFeld('kPass', 'password', 'current-password', '', 'Passwort')}</div>
      <label class="kiCheck" data-auth="email"><input type="checkbox" id="kEmailMerken"${email ? ' checked' : ''}> E-Mail-Adresse auf diesem PC merken</label>
      <div class="kiZeile" data-auth="benutzer email"><button type="submit" class="btn" id="kAnmelden">Anmelden</button><a id="kRegistrieren" class="btn" target="_blank" rel="noopener noreferrer" hidden>Registrieren</a></div>
      <label class="pf"><span>Modell</span><input type="text" id="kModel" list="kModelListe" value="${esc(LS.get('ai.model') || '')}" spellcheck="false" autocomplete="off"><datalist id="kModelListe"></datalist></label>
    </div>

    <div id="sTest" class="kiMeldung" role="status" aria-live="polite"></div>
    <div class="formBtns"><button type="button" class="btn" id="sDel">Zugangsdaten löschen</button><button type="button" class="btn" id="sTestBtn">Verbindung testen</button><button type="button" class="btn primary" id="sSave">Speichern</button></div>
  </form>`);

  const gewaehlt = () => ($('input[name="kiModus"]:checked') || {}).value || 'aus';
  let lauf = 0;   // nur die Antwort der letzten Anfrage anzeigen
  const meldung = (art, text) => { const o = $('#sTest'); o.className = 'kiMeldung ' + art; o.innerHTML = art === 'lade' ? '<span class="spin"></span>' + esc(text) : (art ? ic(art === 'ok' ? 'check' : 'x') + ' ' : '') + esc(text); };
  const werte = () => ({ key: $('#kKey').value.trim(), user: $('#kUser').value.trim(), pass: $('#kPass').value || KI_SITZUNG.pass, token: KI_SITZUNG.token });

  const zeige = () => {
    const m = gewaehlt(), a = $('#kAuth').value;
    document.querySelectorAll('.kiTeil').forEach(el => { el.hidden = el.dataset.modus !== m; });
    document.querySelectorAll('#kiForm [data-auth]').forEach(el => { el.hidden = !el.dataset.auth.split(' ').includes(a); });
    $('#sTestBtn').hidden = m === 'aus';
    $('#sDel').hidden = m !== 'dienst';
  };

  const ladeLokal = async () => {
    const nr = ++lauf, sel = $('#kLModell'), vorher = sel.value || lModell;
    meldung('lade', 'Suche Modelle …');
    try {
      const namen = await lokaleModelle($('#kLUrl').value);
      if (nr !== lauf) return;
      sel.innerHTML = namen.length ? namen.map(n => `<option${n === vorher ? ' selected' : ''}>${esc(n)}</option>`).join('') : '<option value="">–</option>';
      meldung(namen.length ? 'ok' : 'fehler', namen.length ? `${KI_MELDUNG.ok} · ${namen.length} ${namen.length === 1 ? 'Modell' : 'Modelle'}` : KI_MELDUNG.keinModell);
    } catch (e) { if (nr === lauf) meldung('fehler', e.message); }
  };

  /* Registrierungsseite nur anzeigen, wenn der Dienst eine anbietet */
  const pruefeKonfig = async () => {
    const r = $('#kRegistrieren'); r.hidden = true;
    if (gewaehlt() !== 'dienst' || !['benutzer', 'email'].includes($('#kAuth').value) || !kiUrsprung($('#kUrl').value)) return null;
    const k = await dienstKonfig($('#kUrl').value);
    if (k && k.registrieren) { r.href = k.seite; r.hidden = false; }
    return k;
  };

  const testeDienst = async () => {
    const nr = ++lauf, url = ohneSlash($('#kUrl').value), a = $('#kAuth').value;
    if (!kiUrsprung(url)) { meldung('fehler', 'Bitte eine gültige Adresse eintragen'); return false; }
    if (a === 'email' && !KI_SITZUNG.token) return anmelden();
    meldung('lade', 'Teste Verbindung …');
    try {
      const namen = await dienstModelle(url, a, werte());
      if (nr !== lauf) return false;
      $('#kModelListe').innerHTML = namen.map(n => `<option value="${esc(n)}">`).join('');
      meldung('ok', KI_MELDUNG.ok + (namen.length ? ` · ${namen.length} ${namen.length === 1 ? 'Modell' : 'Modelle'}` : ''));
      return true;
    } catch (e) { if (nr === lauf) meldung('fehler', e.message); return false; }
  };

  const anmelden = async () => {
    const a = $('#kAuth').value, url = ohneSlash($('#kUrl').value);
    if (!kiUrsprung(url)) { meldung('fehler', 'Bitte eine gültige Adresse eintragen'); return false; }
    if (a === 'benutzer') {
      if (!$('#kUser').value.trim() || !$('#kPass').value) { meldung('fehler', 'Bitte Benutzername und Passwort eingeben'); return false; }
      KI_SITZUNG.pass = $('#kPass').value;
      const ok = await testeDienst();
      if (ok) meldung('ok', KI_MELDUNG.angemeldet); else KI_SITZUNG.pass = '';
      return ok;
    }
    if (a === 'email') {
      const mail = $('#kEmail').value.trim(), pw = $('#kPass').value;
      if (!mail || !pw) { meldung('fehler', 'Bitte E-Mail-Adresse und Passwort eingeben'); return false; }
      const nr = ++lauf; meldung('lade', 'Melde an …');
      try {
        KI_SITZUNG.token = await emailAnmelden(url, mail, pw);
        if ($('#kEmailMerken').checked) LS.set('ai.email', mail); else { try { localStorage.removeItem('umltrainer.ai.email'); } catch (e) { } }
        try { $('#kModelListe').innerHTML = (await dienstModelle(url, 'email', werte())).map(n => `<option value="${esc(n)}">`).join(''); } catch (e) { }
        if (nr === lauf) meldung('ok', KI_MELDUNG.angemeldet);
        return true;
      } catch (e) {
        KI_SITZUNG.token = '';
        if (nr === lauf) meldung('fehler', e.message);
        return false;
      }
    }
    return testeDienst();
  };

  const speichern = () => {
    const m = gewaehlt();
    LS.set('ai.modus', m);
    if (m === 'lokal') { LS.set('ai.ollamaUrl', ohneSlash($('#kLUrl').value)); LS.set('ai.ollamaModel', $('#kLModell').value); }
    if (m === 'dienst') {
      const a = $('#kAuth').value, url = ohneSlash($('#kUrl').value);
      if (url !== dienstUrl() || a !== dienstAuth()) KI_SITZUNG.token = '';   // Anmeldung gilt nur für diesen Server
      LS.set('ai.url', url); LS.set('ai.auth', a); LS.set('ai.model', $('#kModel').value.trim());
      if (a === 'schluessel') LS.set('ai.key', $('#kKey').value.trim());
      if (a === 'benutzer') { LS.set('ai.user', $('#kUser').value.trim()); if ($('#kPass').value) KI_SITZUNG.pass = $('#kPass').value; }
      if (a === 'email' && !$('#kEmailMerken').checked) { try { localStorage.removeItem('umltrainer.ai.email'); } catch (e) { } }
    }
  };

  document.querySelectorAll('input[name="kiModus"]').forEach(r => {
    r.onchange = () => { zeige(); meldung('', ''); if (r.value === 'lokal') ladeLokal(); if (r.value === 'dienst') pruefeKonfig(); };
  });
  $('#kAuth').onchange = () => { zeige(); meldung('', ''); pruefeKonfig(); };
  $('#kUrl').onchange = () => { KI_SITZUNG.token = ''; pruefeKonfig(); };
  $('#kLLaden').onclick = ladeLokal;
  document.querySelectorAll('.pwZeigen').forEach(b => {
    b.onclick = () => {
      const f = $('#' + b.dataset.fuer), zeigen = f.type === 'password';
      f.type = zeigen ? 'text' : 'password';
      const text = zeigen ? b.dataset.aus : b.dataset.an;
      b.innerHTML = ic(zeigen ? 'eye-off' : 'eye'); b.setAttribute('aria-label', text); b.title = text;
    };
  });
  $('#kiForm').onsubmit = ev => { ev.preventDefault(); if (gewaehlt() === 'dienst') anmelden(); else if (gewaehlt() === 'lokal') ladeLokal(); };
  $('#sTestBtn').onclick = () => { if (gewaehlt() === 'lokal') ladeLokal(); else if (['benutzer', 'email'].includes($('#kAuth').value)) anmelden(); else testeDienst(); };
  $('#sSave').onclick = () => { speichern(); closeModal(); toast('KI-Prüfung: ' + (aiModus() === 'aus' ? 'aus' : aiName())); };
  $('#sDel').onclick = () => {
    ['ai.key', 'ai.user', 'ai.email'].forEach(k => { try { localStorage.removeItem('umltrainer.' + k); } catch (e) { } });
    KI_SITZUNG.pass = ''; KI_SITZUNG.token = '';
    ['#kKey', '#kUser', '#kEmail', '#kPass'].forEach(s => { $(s).value = ''; });
    $('#kEmailMerken').checked = false;
    meldung('ok', 'Zugangsdaten gelöscht');
  };

  zeige();
  // Nur wenn der Benutzer „Lokal“ bereits gewählt hat, werden beim Öffnen die Modelle abgefragt
  if (modus === 'lokal') ladeLokal();
  if (modus === 'dienst') {
    pruefeKonfig();
    if ((auth === 'email' && KI_SITZUNG.token) || (auth === 'benutzer' && KI_SITZUNG.pass)) meldung('ok', KI_MELDUNG.angemeldet);
  }
}
$('#btnSettings').onclick = () => openSettings();

const AI_SYSTEM = `Du bist eine freundliche IHK-Prüferin und korrigierst UML-Diagramme (UML 2.5) von Anfängern. Schreibe kurz, einfach und auf Deutsch.
Regeln:
- Jede fachlich richtige Lösung zählt, auch wenn sie von der Musterlösung abweicht. Die Musterlösung dient nur zur Orientierung.
- Die Position der Elemente ist egal. Im Sequenzdiagramm zählt die Reihenfolge der Nachrichten von oben nach unten.
- Prüfe: passende Diagrammart, Vollständigkeit, richtige Notation (Elemente, Pfeilart, Pfeilrichtung, Beschriftung, Multiplizität, [Bedingungen]) und Logik.
- Verrate nicht die ganze Lösung. Sag konkret, was fehlt oder falsch ist.
- Erfinde nichts, was nicht in der Zeichnung steht. Bist du unsicher, schreib „nicht sicher: …“.
- Nenne Elemente mit ihrem Namen oder ihrer Art (z. B. „Endpunkt“), nie mit Kürzeln wie E1 oder M1.
- Höchstens 3 Einträge pro Liste, jeder Eintrag ein kurzer Satz. Das Gesamturteil ist genau ein kurzer Satz.
Antworte NUR mit gültigem JSON in genau diesem Format:
{"punkte": <0 bis 100>, "diagrammart_passt": <true oder false>, "gesamturteil": "<ein Satz>", "richtig": ["..."], "fehler": ["..."], "verbesserungen": ["..."], "tipp": "<ein Satz>"}`;
async function aiCheck() {
  if (edOpen()) commitEditor();
  const t = App.task;
  if (!t || t.placeholder) return;
  if (!App.diagType) { toast('Wähle zuerst die Diagrammart aus.'); return; }
  const fehlt = aiFehlt();
  if (fehlt) { openSettings(aiModus() === 'aus' ? 'Wähle „Lokal“ oder „Eigener Dienst“, um die KI-Prüfung zu nutzen.' : fehlt); return; }
  const sol = t.custom ? (t.solution && t.solution.nodes.length ? t.solution : null) : buildSolution(t);
  // Was sich nicht ändert, steht vorne: Beim erneuten Prüfen derselben Aufgabe muss die lokale KI nur noch die Zeichnung neu lesen.
  const user = `AUFGABE:\n${t.text}\n\n` +
    (isChoose() ? `Der Prüfling sollte die passende Diagrammart selbst wählen. Erwartet: ${TYPES[t.type].name}.\n\n` : `Verlangte Diagrammart: ${TYPES[t.type].name}\n\n`) +
    `MUSTERLÖSUNG (nur zur Orientierung):\n${sol ? diagramToText(stripNotes(sol), 'M') : 'Keine – bewerte allein nach Aufgabe und UML-Regeln.'}\n\n` +
    (isChoose() ? `Gewählte Diagrammart: ${TYPES[App.diagType].name}\n\n` : '') +
    `ZEICHNUNG DES PRÜFLINGS:\n${diagramToText(D)}`;
  const lokal = aiModus() === 'lokal', start = Date.now();
  let teile = 0;
  $('#rdBody').innerHTML = `<div class="aiBox"><span class="spin"></span><b id="aiPhase">Die KI liest die Aufgabe …</b><br><span id="aiZeit" class="pdesc"></span></div>`;
  $('#resultDrawer').hidden = false;
  const zeige = () => {
    const s = Math.round((Date.now() - start) / 1000), ph = $('#aiPhase'), z = $('#aiZeit');
    if (!ph) return;
    ph.textContent = teile ? 'Die KI schreibt die Bewertung …' : 'Die KI liest die Aufgabe …';
    z.textContent = (teile ? Math.min(99, Math.round(teile / 3)) + ' % · ' : '') + s + ' s';
  };
  const uhr = setInterval(zeige, 1000); zeige();
  try {
    const raw = await callKI(AI_SYSTEM, user, lokal ? 500 : 1200, n => { teile = n; });
    const namen = new Map([...kiNamen(D, 'E'), ...(sol ? kiNamen(stripNotes(sol), 'M') : [])]);
    showAiResult(raw, Math.round((Date.now() - start) / 1000), namen);
  } catch (e) {
    $('#rdBody').innerHTML = `<div class="ritem bad"><span class="ic">${ic('x')}</span><span>${esc(e.message)}</span></div><p class="pdesc">„Lösung prüfen“ funktioniert weiterhin ohne KI.</p>`;
  } finally { clearInterval(uhr); }
}
function showAiResult(raw, sekunden, namen) {
  const sauber = s => namen ? ohneKuerzel(s, namen) : String(s);
  let o = null;
  try { const a = raw.indexOf('{'), b = raw.lastIndexOf('}'); o = JSON.parse(raw.slice(a, b + 1)); } catch (e) { o = null; }
  const item = (st, text) => `<div class="ritem ${st}"><span class="ic">${ic({ ok: 'check', bad: 'x', part: 'half', tip: 'info' }[st])}</span><span>${esc(sauber(text))}</span></div>`;
  const auf = (titel, inhalt) => `<details class="rmehr"><summary>${titel}</summary>${inhalt}</details>`;
  let h = '';
  if (!o) h = `<div class="aiBox">${esc(sauber(raw)).replace(/\n/g, '<br>')}</div>`;
  else {
    const p = clamp(Math.round(+o.punkte || 0), 0, 100), cls = p >= 90 ? 'good' : p >= 60 ? 'mid' : 'low';
    h += `<div class="score ${cls}"><b>${ic('ai')} KI: ${p} von 100</b><div class="bar"><i style="width:${p}%"></i></div>${esc(sauber(o.gesamturteil || ''))}</div>`;
    const arr = v => Array.isArray(v) ? v.filter(Boolean).map(String) : [];
    const naechstes = [...(o.diagrammart_passt === false ? [['bad', 'Die Diagrammart passt nicht zur Aufgabe.']] : []), ...arr(o.fehler).map(x => ['bad', x]), ...arr(o.verbesserungen).map(x => ['part', x])];
    if (naechstes.length) {
      h += `<div class="rsec">Als Nächstes</div>` + naechstes.slice(0, 3).map(([s, x]) => item(s, x)).join('');
      if (naechstes.length > 3) h += auf(`${naechstes.length - 3} weitere anzeigen`, naechstes.slice(3).map(([s, x]) => item(s, x)).join(''));
    }
    if (arr(o.richtig).length) h += auf(`${ic('check')} ${arr(o.richtig).length} schon richtig`, arr(o.richtig).map(x => item('ok', x)).join(''));
    if (o.tipp) h += auf(`${ic('info')} Tipp`, item('tip', String(o.tipp)));
  }
  h += auf('Hinweis zur KI', `<div class="disclaimer"><b>Die KI kann sich irren.</b> Bewertung von: ${esc(aiName())}${sekunden ? ` · ${sekunden} s` : ''}. Übungspunkte, keine IHK-Note. Im Zweifel mit der Musterlösung vergleichen.</div>`);
  $('#rdBody').innerHTML = h; $('#rdBody').scrollTop = 0;
}
/* Lesbare Namen für die Kürzel (E1 … in der Zeichnung, M1 … in der Musterlösung), damit sie nie in der KI-Antwort stehen */
function kiNamen(dg, praefix) {
  const m = new Map();
  (dg ? dg.nodes : []).forEach((n, i) => m.set(praefix + (i + 1), n.text ? q(oneLine(n.text)) : nkName(n.kind, dg.type)));
  return m;
}
function ohneKuerzel(text, namen) {
  return String(text).replace(/\b([EM]\d{1,3})\b(\s*(„[^“”]*[“”]|"[^"]*"|'[^']*'))?/g, (alles, k, name, _n, pos, ganz) => {
    if (name) return name.trim();                       // „E3 „Wasser einfüllen““ → „Wasser einfüllen“
    const n = namen.get(k) || '';
    return n && !ganz.slice(0, pos).trimEnd().endsWith(n) ? n : '';   // „Endpunkt E4“ → „Endpunkt“, unbekannte Kürzel fallen weg
  }).replace(/ {2,}/g, ' ').replace(/ ([.,;:!?])/g, '$1');
}
