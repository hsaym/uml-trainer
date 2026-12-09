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
const SVG_EXPORT_CSS = `text{fill:#1d2433;font-family:"Segoe UI",Arial,sans-serif}.shape{fill:#fff;stroke:#1d2433;stroke-width:1.6}.shape.sys{fill:#fbfcff}.shape.note{fill:#fffbe6}.shape.act{fill:#f8fafc}.fill-ink{fill:#1d2433}.sline{fill:none;stroke:#1d2433;stroke-width:1.6}.lline{stroke:#1d2433;stroke-width:1.3;stroke-dasharray:7 5}.frame{fill:none;stroke:#1d2433;stroke-width:1.5}.fhit,.ehit{fill:none;stroke:none}.divider{stroke:#1d2433;stroke-width:1.3;stroke-dasharray:6 4}.hit{fill:none}.eline{fill:none;stroke:#1d2433;stroke-width:1.6}.ehead{fill:none;stroke:#1d2433;stroke-width:1.6}.ehead.filled{fill:#1d2433}.ehead.hollow{fill:#fff}.lblbg{fill:#fff;fill-opacity:.88}`;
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
function diagramToText(dg) {
  if (!dg || !dg.nodes.length) return 'Die Zeichnung ist leer.';
  const L = [], id = new Map(); dg.nodes.forEach((n, i) => id.set(n.id, 'E' + (i + 1)));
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
  const msgs = dg.edges.filter(e => EK[e.kind].msg).sort((a, b) => a.y - b.y), other = dg.edges.filter(e => !EK[e.kind].msg);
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

/* ---------- KI-Korrektur (freiwillig): lokal mit Ollama, jeder andere KI-Dienst oder Claude ---------- */
const AI_MODELS = [['claude-sonnet-5-5', 'Claude Sonnet 5.5 – empfohlen'], ['claude-haiku-5-5', 'Claude Haiku 5.5 – schnell und günstig'], ['claude-opus-5-5', 'Claude Opus 5.5 – am gründlichsten, teurer']];
/* Fertige Adressen für bekannte Dienste (OpenAI-kompatible Schnittstelle). Den Modellnamen trägt man selbst ein. */
const AI_DIENSTE = [
  ['', 'Eigene Adresse eintragen …', ''],
  ['http://localhost:1234/v1', 'LM Studio (lokal auf diesem PC)', 'Modellname aus LM Studio'],
  ['http://localhost:11434/v1', 'Ollama über die OpenAI-Schnittstelle (lokal)', 'z. B. qwen3:4b'],
  ['https://api.openai.com/v1', 'OpenAI (ChatGPT) – kostenpflichtig', 'Modellname aus deinem OpenAI-Konto'],
  ['https://api.mistral.ai/v1', 'Mistral – kostenpflichtig', 'Modellname aus deinem Mistral-Konto'],
  ['https://api.groq.com/openai/v1', 'Groq', 'Modellname aus deinem Groq-Konto'],
  ['https://openrouter.ai/api/v1', 'OpenRouter (viele Modelle)', 'Modellname aus OpenRouter'],
];
/* Diese Einträge sind geheim: Sie werden nie gesichert, exportiert oder in Meldungen angezeigt */
const AI_GEHEIM = ['umltrainer.apikey', 'umltrainer.ai.key', 'umltrainer.ai.user', 'umltrainer.ai.pass'];
const aiArt = () => LS.get('ai.art') || (LS.get('apikey') ? 'claude' : '');
const ollamaUrl = () => (LS.get('ai.ollamaUrl') || 'http://localhost:11434').replace(/\/+$/, '');
function aiName() {
  const a = aiArt();
  if (a === 'ollama') return 'lokale KI (' + (LS.get('ai.ollamaModel') || 'qwen3:4b') + ')';
  if (a === 'openai') return 'KI-Dienst (' + (LS.get('ai.model') || '?') + ')';
  if (a === 'claude') return 'Claude (' + (LS.get('aimodel') || AI_MODELS[0][0]) + ')';
  return 'KI';
}
function aiBereit() {
  const a = aiArt();
  if (a === 'ollama') return !!(LS.get('ai.ollamaModel') || 'qwen3:4b');
  if (a === 'openai') return !!(LS.get('ai.url') && LS.get('ai.model'));
  if (a === 'claude') return !!LS.get('apikey');
  return false;
}
/* Für eine Internetseite (z. B. GitHub Pages) muss Ollama genau diese Adresse erlauben */
function ollamaFreigabe() {
  if (location.protocol === 'http:' || location.protocol === 'https:') return { origin: location.origin, datei: false };
  return { origin: '*', datei: true };
}
function openSettings(reason) {
  const art = aiArt() || 'ollama', fg = ollamaFreigabe();
  const dienst = LS.get('ai.url') || '';
  showModal('KI-Korrektur einrichten (freiwillig)', `<div class="form" style="padding-top:8px">
    ${reason ? `<div class="hint" style="margin-bottom:10px">${esc(reason)}</div>` : ''}
    <p>Die KI-Korrektur ist <b>freiwillig</b>. „Lösung prüfen“ funktioniert immer – ohne KI, ohne Konto und ohne Internet.</p>
    <p class="pdesc">An die KI gesendet werden nur: der Aufgabentext, die Diagrammart, eine Textbeschreibung deiner Zeichnung und – zur Orientierung – die Musterlösung. Keine Namen, keine Dateien.</p>
    <div class="kiWahl">
      <label class="kiOpt"><input type="radio" name="kiArt" value="ollama"${art === 'ollama' ? ' checked' : ''}><span><b>${ic('monitor')} Lokal auf diesem PC</b> (Ollama)<br><small>kostenlos · kein Konto · deine Daten bleiben auf dem PC</small></span></label>
      <label class="kiOpt"><input type="radio" name="kiArt" value="openai"${art === 'openai' ? ' checked' : ''}><span><b>${ic('key')} Anderer KI-Dienst</b> mit Zugangsdaten<br><small>z. B. LM Studio, OpenAI, Mistral, Groq, OpenRouter oder ein Server deiner Schule</small></span></label>
      <label class="kiOpt"><input type="radio" name="kiArt" value="claude"${art === 'claude' ? ' checked' : ''}><span><b>${ic('cloud')} Claude</b> (Anthropic)<br><small>eigener Zugangsschlüssel · kostet Geld</small></span></label>
    </div>

    <div class="kiTeil" data-art="ollama">
      <details class="kiHilfe" open><summary><b>So richtest du die lokale KI ein</b> (einmalig, ca. 10 Minuten)</summary>
        <ol>
          <li>Lade <b>Ollama</b> von <b>ollama.com</b> herunter und installiere es (kostenlos, für Windows, Mac und Linux).</li>
          <li>Öffne die <b>Eingabeaufforderung</b> (Windows-Taste, „cmd“ tippen, Enter) und lade ein Modell herunter:<br>
            <code class="kopier">ollama pull qwen3:4b</code><br>
            <small>qwen3:4b braucht ca. 2,5 GB Speicher und läuft auf normalen PCs mit 8 GB Arbeitsspeicher. Schwächerer PC: <code>qwen3:1.7b</code>. Starker PC: <code>qwen3:8b</code> (bewertet genauer).</small></li>
          <li>Dieses Programm darf Ollama nur benutzen, wenn Ollama es erlaubt. Gib dazu in der Eingabeaufforderung ein:<br>
            <code class="kopier">setx OLLAMA_ORIGINS "${esc(fg.origin)}"</code><br>
            ${fg.datei
              ? `<small>${ic('warn')} Du nutzt das Programm als Datei auf deinem PC. Dafür gibt es nur die Freigabe <b>„*“ = alle</b>. Das bedeutet: Solange Ollama läuft, könnte auch eine fremde Internetseite deine lokale KI benutzen (sie kann damit <b>nicht</b> an deine Dateien, aber Rechenleistung nutzen). Sicherer ist die Internet-Version des Programms (GitHub Pages) – dann steht hier genau ihre Adresse statt „*“. Beende Ollama, wenn du es nicht brauchst (Symbol unten rechts → „Quit Ollama“).</small>`
              : `<small>Damit darf nur genau diese Seite (${esc(fg.origin)}) deine lokale KI benutzen – keine andere Internetseite.</small>`}</li>
          <li><b>Ollama neu starten:</b> unten rechts neben der Uhr auf das Ollama-Symbol (Lama) → „Quit Ollama“, danach Ollama über das Startmenü wieder öffnen.</li>
          <li>Unten auf <b>„Verbindung testen“</b> klicken. Fragt der Browser „Zugriff auf Geräte im lokalen Netzwerk erlauben?“, klicke auf <b>Zulassen</b>.</li>
        </ol>
        <small>Hinweis: Eine kleine lokale KI ist schwächer als große Online-KIs. Sie kann sich öfter irren – nutze sie als zweite Meinung.</small>
      </details>
      <label class="pf"><span>Adresse von Ollama</span><input type="text" id="kOUrl" value="${esc(ollamaUrl())}" spellcheck="false"><small>Normalerweise nicht ändern.</small></label>
      <label class="pf"><span>Modell</span><input type="text" id="kOModel" value="${esc(LS.get('ai.ollamaModel') || 'qwen3:4b')}" list="kOListe" spellcheck="false"><datalist id="kOListe"></datalist>
        <small><button class="btn" id="kOSuchen" type="button" style="padding:1px 8px">Installierte Modelle anzeigen</button></small></label>
    </div>

    <div class="kiTeil" data-art="openai">
      <p class="pdesc">Funktioniert mit jedem Dienst, der die verbreitete <b>OpenAI-Schnittstelle</b> anbietet. Den Zugangsschlüssel (oder Benutzername und Passwort) bekommst du in deinem Konto bei diesem Dienst. <b>Bei Online-Diensten können Kosten entstehen.</b> Nicht jeder Dienst erlaubt den Zugriff direkt aus dem Browser – „Verbindung testen“ zeigt es dir sofort.</p>
      <label class="pf"><span>Dienst</span><select id="kDienst">${AI_DIENSTE.map(([u, n]) => `<option value="${esc(u)}"${u && u === dienst ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label class="pf"><span>Adresse der Schnittstelle</span><input type="text" id="kUrl" value="${esc(dienst)}" placeholder="https://…/v1" spellcheck="false"></label>
      <label class="pf"><span>Modell</span><input type="text" id="kModel" value="${esc(LS.get('ai.model') || '')}" placeholder="Name des Modells" spellcheck="false"></label>
      <label class="pf"><span>Zugangsschlüssel</span><input type="password" id="kKey" value="${esc(LS.get('ai.key') || '')}" autocomplete="off" spellcheck="false" placeholder="leer lassen, wenn nicht nötig (z. B. lokal)"></label>
      <details class="kiHilfe"><summary>Stattdessen mit Benutzername und Passwort anmelden</summary>
        <label class="pf"><span>Benutzername</span><input type="text" id="kUser" value="${esc(LS.get('ai.user') || '')}" autocomplete="off" spellcheck="false"></label>
        <label class="pf"><span>Passwort</span><input type="password" id="kPass" value="${esc(LS.get('ai.pass') || '')}" autocomplete="off"></label>
        <small>Nur für Server, die so eine Anmeldung verlangen (z. B. ein Server deiner Schule). Ist ein Zugangsschlüssel eingetragen, wird dieser verwendet.</small>
      </details>
    </div>

    <div class="kiTeil" data-art="claude">
      <p class="pdesc">Du brauchst ein Konto und einen eigenen <b>Zugangsschlüssel</b> von <b>console.anthropic.com</b>. <b>Die Nutzung kostet Geld</b> – pro Korrektur meist nur wenige Cent, je nach Modell.</p>
      <label class="pf"><span>Zugangsschlüssel</span><input type="password" id="sKey" value="${esc(LS.get('apikey') || '')}" placeholder="sk-ant-…" autocomplete="off" spellcheck="false"></label>
      <label class="pf"><span>Modell</span><select id="sModel">${AI_MODELS.map(([v, l]) => `<option value="${v}"${v === (LS.get('aimodel') || AI_MODELS[0][0]) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
    </div>

    <p class="pdesc kiSicher"><b>Sicherheit:</b> Schlüssel und Passwörter werden nur in diesem Browser auf diesem PC gespeichert – nie in Sicherungen, Exporten oder Fehlermeldungen. Ein Restrisiko bleibt: Wer an deinem PC sitzt oder Schadsoftware auf ihm hat, könnte sie auslesen. Nutze darum am besten einen eigenen Schlüssel mit Ausgabenlimit und lösche ihn an fremden PCs.</p>
    <div id="sTest" class="pdesc"></div>
    <div class="formBtns"><button class="btn" id="sDel">Zugangsdaten löschen</button><button class="btn" id="sTestBtn">Verbindung testen</button><button class="btn primary" id="sSave">Speichern</button></div>
  </div>`);
  const zeige = () => { const a = ($('input[name="kiArt"]:checked') || {}).value || 'ollama'; document.querySelectorAll('.kiTeil').forEach(el => { el.hidden = el.dataset.art !== a; }); };
  document.querySelectorAll('input[name="kiArt"]').forEach(r => { r.onchange = zeige; }); zeige();
  document.querySelectorAll('.kopier').forEach(c => { c.title = 'Klicken zum Kopieren'; c.onclick = () => { try { navigator.clipboard.writeText(c.textContent); toast('Kopiert. In der Eingabeaufforderung mit Rechtsklick einfügen.'); } catch (e) { } }; });
  $('#kDienst').onchange = () => { const d = AI_DIENSTE.find(x => x[0] === $('#kDienst').value); if (d && d[0]) $('#kUrl').value = d[0]; if (d) $('#kModel').placeholder = d[2] || 'Name des Modells'; };
  $('#kOSuchen').onclick = async () => {
    const out = $('#sTest'); out.innerHTML = '<span class="spin"></span>Frage Ollama nach installierten Modellen …';
    try {
      const r = await fetch($('#kOUrl').value.trim().replace(/\/+$/, '') + '/api/tags'); const j = await r.json();
      const namen = (j.models || []).map(m => m.name);
      $('#kOListe').innerHTML = namen.map(n => `<option value="${esc(n)}">`).join('');
      out.innerHTML = namen.length ? ic('check') + ' Installiert: ' + namen.map(esc).join(', ') + '. Klicke in das Feld „Modell“, um eins auszuwählen.' : ic('x') + ' Ollama läuft, aber es ist noch kein Modell installiert. Gib in der Eingabeaufforderung ein: ollama pull qwen3:4b';
    } catch (e) { out.innerHTML = ic('x') + ' ' + esc(ollamaFehlerText()); }
  };
  const store = () => {
    const a = ($('input[name="kiArt"]:checked') || {}).value || 'ollama';
    LS.set('ai.art', a);
    LS.set('ai.ollamaUrl', $('#kOUrl').value.trim()); LS.set('ai.ollamaModel', $('#kOModel').value.trim());
    LS.set('ai.url', $('#kUrl').value.trim().replace(/\/+$/, '')); LS.set('ai.model', $('#kModel').value.trim());
    LS.set('ai.key', $('#kKey').value.trim()); LS.set('ai.user', $('#kUser').value.trim()); LS.set('ai.pass', $('#kPass').value);
    LS.set('apikey', $('#sKey').value.trim()); LS.set('aimodel', $('#sModel').value);
  };
  $('#sSave').onclick = () => { store(); closeModal(); toast('Gespeichert: ' + aiName()); };
  $('#sDel').onclick = () => {
    ['#kKey', '#kUser', '#kPass', '#sKey'].forEach(s => { $(s).value = ''; });
    ['ai.key', 'ai.user', 'ai.pass', 'apikey'].forEach(k => LS.set(k, ''));
    toast('Alle Schlüssel und Passwörter wurden gelöscht.');
  };
  $('#sTestBtn').onclick = async () => {
    store(); const out = $('#sTest'); out.innerHTML = '<span class="spin"></span>Teste die Verbindung … (eine lokale KI braucht beim ersten Mal bis zu einer Minute)';
    try { const r = await callKI('Antworte nur mit dem JSON {"antwort":"bereit"}.', 'Verbindungsprüfung', 60); out.innerHTML = ic('check') + ' Verbindung klappt mit ' + esc(aiName()) + '. Antwort: ' + esc(String(r).slice(0, 60)); }
    catch (e) { out.innerHTML = ic('x') + ' ' + esc(e.message); }
  };
}
$('#btnSettings').onclick = () => openSettings();

function ollamaFehlerText() {
  const fg = ollamaFreigabe();
  return 'Keine Verbindung zu Ollama. Prüfe: 1) Ist Ollama installiert und gestartet (Lama-Symbol unten rechts)? ' +
    '2) Hast du die Freigabe eingetragen (setx OLLAMA_ORIGINS "' + fg.origin + '") und Ollama danach neu gestartet? ' +
    '3) Hat der Browser nach dem Zugriff auf das lokale Netzwerk gefragt? Dann „Zulassen“ wählen.';
}
/* Gemeinsamer Aufruf: wählt je nach Einstellung die passende KI */
async function callKI(system, user, maxTokens = 2500) {
  const a = aiArt();
  if (a === 'ollama') return callOllama(system, user);
  if (a === 'openai') return callOpenAI(system, user, maxTokens);
  if (a === 'claude') return callClaude(system, user, maxTokens);
  throw new Error('Es ist noch keine KI eingerichtet. Klicke oben auf „KI“.');
}
async function mitZeitlimit(ms, f) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
  try { return await f(ctl.signal); } finally { clearTimeout(timer); }
}
async function callOllama(system, user) {
  const model = LS.get('ai.ollamaModel') || 'qwen3:4b';
  const body = { model, stream: false, format: 'json', think: false, options: { temperature: 0.2 }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] };
  const senden = b => mitZeitlimit(300000, signal => fetch(ollamaUrl() + '/api/chat', { method: 'POST', signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }));
  let res;
  try {
    res = await senden(body);
    // Ältere Ollama-Versionen oder Modelle ohne Denk-Modus kennen „think“ nicht → ohne erneut versuchen
    if (res.status === 400) { delete body.think; res = await senden(body); }
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Die lokale KI hat nach 5 Minuten noch nicht geantwortet. Wähle ein kleineres Modell (z. B. qwen3:1.7b) oder schließe andere Programme.');
    throw new Error(ollamaFehlerText());
  }
  if (res.status === 404) throw new Error('Das Modell „' + model + '“ ist nicht installiert. Gib in der Eingabeaufforderung ein: ollama pull ' + model);
  if (res.status === 403) throw new Error('Ollama hat den Zugriff abgelehnt. Trage die Freigabe ein (setx OLLAMA_ORIGINS "' + ollamaFreigabe().origin + '") und starte Ollama neu.');
  if (!res.ok) throw new Error('Die lokale KI meldet einen Fehler (Nummer ' + res.status + '). Starte Ollama neu und versuche es noch einmal.');
  const j = await res.json();
  return (j.message && j.message.content) || '';
}
async function callOpenAI(system, user, maxTokens) {
  const url = (LS.get('ai.url') || '').replace(/\/+$/, ''), model = LS.get('ai.model') || '';
  if (!url) throw new Error('Es ist keine Adresse für den KI-Dienst eingetragen. Klicke oben auf „KI“.');
  if (!model) throw new Error('Es ist kein Modell eingetragen. Klicke oben auf „KI“.');
  const headers = { 'content-type': 'application/json' }, key = LS.get('ai.key'), nutzer = LS.get('ai.user'), pw = LS.get('ai.pass');
  if (key) headers.authorization = 'Bearer ' + key;
  else if (nutzer) headers.authorization = 'Basic ' + btoa(unescape(encodeURIComponent(nutzer + ':' + (pw || ''))));
  let res;
  try {
    res = await mitZeitlimit(180000, signal => fetch(url + '/chat/completions', {
      method: 'POST', signal, headers,
      body: JSON.stringify({ model, temperature: 0.2, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
    }));
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Der KI-Dienst hat zu lange nicht geantwortet. Bitte später noch einmal versuchen.');
    throw new Error(/localhost|127\.0\.0\.1/.test(url)
      ? 'Keine Verbindung zum lokalen Programm. Läuft es, und ist dort der Server gestartet? (LM Studio: Bereich „Developer“ → Server starten und „CORS“ einschalten.)'
      : 'Keine Verbindung zum KI-Dienst. Entweder fehlt das Internet, die Adresse ist falsch, oder der Dienst erlaubt keinen Zugriff direkt aus dem Browser.');
  }
  if (res.status === 401) throw new Error('Die Zugangsdaten wurden abgelehnt. Prüfe Schlüssel bzw. Benutzername und Passwort unter „KI“.');
  if (res.status === 403) throw new Error('Keine Berechtigung für dieses Modell oder diesen Dienst.');
  if (res.status === 404) throw new Error('Adresse oder Modell wurde nicht gefunden. Prüfe beides unter „KI“.');
  if (res.status === 402) throw new Error('Das Guthaben bei diesem Dienst ist aufgebraucht.');
  if (res.status === 429) throw new Error('Zu viele Anfragen oder Guthaben aufgebraucht. Warte kurz und versuche es erneut.');
  if (res.status >= 500) throw new Error('Der KI-Dienst ist gerade gestört. Bitte später noch einmal versuchen.');
  if (!res.ok) throw new Error('Der KI-Dienst meldet einen Fehler (Nummer ' + res.status + ').');
  const j = await res.json();
  const c = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  return Array.isArray(c) ? c.map(x => x.text || '').join('') : (c || '');
}

async function callClaude(system, user, maxTokens = 2500) {
  const key = LS.get('apikey'), model = LS.get('aimodel') || AI_MODELS[0][0];
  if (!key) throw new Error('Es ist kein Zugangsschlüssel eingetragen.');
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 120000);
  let res;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] }),
    });
  } catch (e) {
    clearTimeout(timer);
    throw new Error(e.name === 'AbortError' ? 'Die KI hat zu lange nicht geantwortet. Bitte später noch einmal versuchen.' : 'Keine Verbindung zum Internet (oder die Verbindung wird blockiert, z. B. von einer Netzwerksperre in der Schule/Firma).');
  }
  clearTimeout(timer);
  if (!res.ok) {
    let msg = ''; try { const j = await res.json(); msg = (j.error && j.error.message) || ''; } catch (e) { }
    if (res.status === 401) throw new Error('Der Zugangsschlüssel ist ungültig. Prüfe ihn unter „KI“.');
    if (res.status === 403) throw new Error('Der Zugangsschlüssel hat keine Berechtigung.');
    if (res.status === 404) throw new Error('Das gewählte Modell wurde nicht gefunden. Wähle unter „KI“ ein anderes Modell.');
    if (res.status === 429) throw new Error('Zu viele Anfragen in kurzer Zeit. Warte eine Minute und versuche es erneut.');
    if (res.status === 400 && /credit|balance|billing/i.test(msg)) throw new Error('Dein Guthaben bei Anthropic ist aufgebraucht. Lade es unter console.anthropic.com auf.');
    if (res.status >= 500) throw new Error('Der KI-Dienst ist gerade überlastet oder gestört. Bitte später noch einmal versuchen.');
    throw new Error(`Unbekannter Fehler (Nummer ${res.status}). Bitte später noch einmal versuchen.`);
  }
  const j = await res.json();
  return (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
}
const AI_SYSTEM = `Du bist eine erfahrene, freundliche IHK-Prüferin für Fachinformatiker/innen der Fachrichtung Anwendungsentwicklung und korrigierst UML-Diagramme nach UML 2.5.
Der Prüfling ist Anfänger. Bewerte fachlich korrekt, erkläre aber in einfacher, kurzer Sprache auf Deutsch.
Regeln:
- Es gibt oft mehrere richtige Lösungen. Akzeptiere jede fachlich richtige Modellierung, auch wenn sie von einer Musterlösung abweicht. Eine Musterlösung dient nur zur Orientierung.
- Die Position der Elemente auf der Zeichenfläche ist egal. Im Sequenzdiagramm zählt die Reihenfolge der Nachrichten von oben nach unten.
- Prüfe zuerst, ob die gewählte Diagrammart zur Aufgabe passt.
- Prüfe Vollständigkeit (alles aus der Aufgabe modelliert?), richtige UML-Notation (richtige Elemente, Pfeilarten, Pfeilrichtungen, Beschriftungen, Multiplizitäten, Bedingungen in eckigen Klammern usw.) und die Logik.
- Verrate nicht die komplette Lösung. Gib konkrete Hinweise, was fehlt oder falsch ist, und warum.
- Erfinde nichts, was nicht in der Beschreibung der Zeichnung steht.
Wenn du dir bei etwas nicht sicher bist, schreibe das ehrlich dazu (z. B. „nicht sicher beurteilbar: …“), statt es als Fehler zu werten.
Schreibe alle Texte auf Deutsch.
Antworte AUSSCHLIESSLICH mit gültigem JSON ohne weiteren Text in genau diesem Format:
{"punkte": <Zahl 0 bis 100>, "diagrammart_passt": <true oder false>, "gesamturteil": "<ein bis zwei Sätze>", "richtig": ["..."], "fehler": ["..."], "verbesserungen": ["..."], "tipp": "<ein Lerntipp>"}`;
async function aiCheck() {
  if (edOpen()) commitEditor();
  const t = App.task;
  if (!t || t.placeholder) return;
  if (!App.diagType) { toast('Wähle zuerst die Diagrammart aus.'); return; }
  if (!aiBereit()) { openSettings('Wähle zuerst, welche KI prüfen soll. Alles andere funktioniert auch ohne KI.'); return; }
  const sol = t.custom ? (t.solution && t.solution.nodes.length ? t.solution : null) : buildSolution(t);
  const user = `AUFGABE:\n${t.text}\n\n` +
    (isChoose() ? `Der Prüfling sollte die passende Diagrammart selbst wählen. Gewählt hat er: ${TYPES[App.diagType].name}. Erwartet: ${TYPES[t.type].name}.\n\n` : `Verlangte Diagrammart: ${TYPES[t.type].name}\n\n`) +
    `ZEICHNUNG DES PRÜFLINGS:\n${diagramToText(D)}\n\n` +
    `MUSTERLÖSUNG (nur zur Orientierung, andere richtige Lösungen sind erlaubt):\n${sol ? diagramToText(stripNotes(sol)) : 'Keine Musterlösung vorhanden – bewerte allein anhand der Aufgabe und der UML-Regeln.'}`;
  $('#rdBody').innerHTML = `<div class="aiBox"><span class="spin"></span><b>Die KI prüft deine Zeichnung …</b><br>${aiArt() === 'ollama' ? 'Eine lokale KI braucht je nach PC 20 Sekunden bis 3 Minuten.' : 'Das dauert meist 10 bis 40 Sekunden.'}</div>`;
  $('#resultDrawer').hidden = false;
  try {
    const raw = await callKI(AI_SYSTEM, user);
    showAiResult(raw);
  } catch (e) {
    $('#rdBody').innerHTML = `<div class="ritem bad"><span class="ic">${ic('x')}</span><span>${esc(e.message)}</span></div><p class="pdesc">Die normale Kontrolle („Lösung prüfen“) funktioniert weiterhin ohne KI und ohne Internet.</p>`;
  }
}
function showAiResult(raw) {
  let o = null;
  try { const a = raw.indexOf('{'), b = raw.lastIndexOf('}'); o = JSON.parse(raw.slice(a, b + 1)); } catch (e) { o = null; }
  const item = (st, text) => `<div class="ritem ${st}"><span class="ic">${ic({ ok: 'check', bad: 'x', part: 'half', tip: 'info' }[st])}</span><span>${esc(text)}</span></div>`;
  let h = '';
  if (!o) h = `<div class="aiBox">${esc(raw).replace(/\n/g, '<br>')}</div>`;
  else {
    const p = clamp(Math.round(+o.punkte || 0), 0, 100), cls = p >= 90 ? 'good' : p >= 60 ? 'mid' : 'low';
    h += `<div class="score ${cls}"><b>${ic('ai')} KI-Bewertung: ${p} von 100 Punkten</b><div class="bar"><i style="width:${p}%"></i></div>${esc(o.gesamturteil || '')}</div>`;
    if (o.diagrammart_passt === false) h += item('bad', 'Die gewählte Diagrammart passt laut KI nicht zur Aufgabe.');
    const arr = v => Array.isArray(v) ? v.filter(Boolean) : [];
    if (arr(o.fehler).length) h += `<div class="rsec">Fehlt oder falsch</div>` + arr(o.fehler).map(x => item('bad', x)).join('');
    if (arr(o.verbesserungen).length) h += `<div class="rsec">Verbesserungen</div>` + arr(o.verbesserungen).map(x => item('part', x)).join('');
    if (arr(o.richtig).length) h += `<div class="rsec">Schon richtig</div>` + arr(o.richtig).map(x => item('ok', x)).join('');
    if (o.tipp) h += `<div class="rsec">Lerntipp</div>` + item('tip', o.tipp);
  }
  h += `<div class="disclaimer"><b>KI-Rückmeldungen können Fehler enthalten.</b> Diese Bewertung stammt von: ${esc(aiName())}. Die Punkte sind Übungspunkte, keine IHK-Bewertung. Vergleiche im Zweifel mit der Musterlösung oder frag deine Ausbilderin bzw. deinen Ausbilder.</div>`;
  $('#rdBody').innerHTML = h; $('#rdBody').scrollTop = 0;
}
