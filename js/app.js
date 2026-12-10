/* =====================================================================
   UML-Trainer – Bedienung: Zeichenfläche, Werkzeuge, Eigenschaften
   ===================================================================== */
const svg = $('#canvas'), wrap = $('#canvasWrap');
const layBack = $('#layBack'), layEdges = $('#layEdges'), layNodes = $('#layNodes'), layUI = $('#layUI');

/* ---------- Speicher (im Browser) ---------- */
const LS = {
  get(k) { try { const v = localStorage.getItem('umltrainer.' + k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('umltrainer.' + k, JSON.stringify(v)); } catch (e) { } },
};

/* ---------- Zustand ---------- */
let D = null; // aktuelle Zeichnung {type, nodes, edges, seq}
const App = {
  tab: 'activity', task: null, diagType: null,
  sel: null, mode: 'select', connectKind: null, connectFrom: null, edgeKind: {},
  drag: null, zoom: 1, W: 2400, H: 1600, marks: null,
  undo: [], redo: [], pendingSnap: null, hintIdx: 0, solOpen: false, collapsed: false,
};
function newDiagram(type) { return { type, nodes: [], edges: [], seq: 1 }; }
function nid(p) { let id; do { id = p + (D.seq++); } while (D.nodes.some(n => n.id === id) || D.edges.some(e => e.id === id)); return id; }
const byId = id => nodeOf(D, id);
const edgeById = id => edgeOf(D, id);

/* ---------- Rückgängig ---------- */
function pushUndo() {
  App.undo.push(JSON.stringify(D)); if (App.undo.length > 200) App.undo.shift();
  App.redo = []; App.marks = null;
}
function beginEdit() { App.pendingSnap = JSON.stringify(D); }
function markEdit() {
  if (App.pendingSnap) { App.undo.push(App.pendingSnap); App.redo = []; App.pendingSnap = null; App.marks = null; }
}
function undo() {
  if (!App.undo.length) { toast('Nichts mehr rückgängig zu machen.'); return; }
  App.redo.push(JSON.stringify(D)); D = JSON.parse(App.undo.pop()); afterHistory();
}
function redo() {
  if (!App.redo.length) return;
  App.undo.push(JSON.stringify(D)); D = JSON.parse(App.redo.pop()); afterHistory();
}
function afterHistory() {
  if (App.sel && !(App.sel.node ? byId(App.sel.node) : edgeById(App.sel.edge))) App.sel = null;
  App.marks = null; render(); renderProps(); persistSoon();
}

/* ---------- Speichern der Zeichnung ---------- */
function ctxKey() { return App.tab === 'mixed' ? 'mix.' + App.task.id + '.' + App.diagType : App.tab === 'custom' ? 'cust.' + App.task.id + '.' + App.diagType : App.task.id; }
let saveTimer = null;
function persistSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(persistNow, 300); }
function persistNow() {
  clearTimeout(saveTimer);
  if (App.editSol && App.task && App.task.custom) { App.task.solution = clone(D); Custom.upsert(App.task); return; }
  if (App.task && App.diagType && D && !App.task.placeholder) LS.set('draw.' + ctxKey(), D);
}
window.addEventListener('beforeunload', persistNow);

/* ---------- Zeichnen ---------- */
let rafPending = false;
function scheduleRender() { if (!rafPending) { rafPending = true; requestAnimationFrame(() => { rafPending = false; render(); }); } }
function render() {
  const L = diagramLayers(D, { marks: App.marks || {}, selEdge: App.sel && App.sel.edge });
  layBack.innerHTML = L.back; layNodes.innerHTML = L.nodes; layEdges.innerHTML = L.edges;
  // Im Sequenzdiagramm liegen Nachrichten über den Lebenslinien
  if (D.type === 'sequence') { svg.appendChild(layNodes); svg.appendChild(layEdges); }
  else { svg.appendChild(layEdges); svg.appendChild(layNodes); }
  svg.appendChild(layUI);
  layUI.innerHTML = svgUI();
  $('#emptyHint').style.display = (D.nodes.length || !App.diagType) ? 'none' : 'block';
  $('#btnUndo').disabled = !App.undo.length; $('#btnRedo').disabled = !App.redo.length;
  $('#btnDelete').disabled = !App.sel;
  pfeilLeiste();
}
/* Kleine Werkzeugleiste direkt über dem markierten Pfeil (Art, Richtung, rechtwinklig, Text, Löschen) */
let pfeilLeisteSchluessel = '';
function pfeilLeiste() {
  const bar = $('#edgeBar'), e = App.sel && App.sel.edge && edgeById(App.sel.edge), pts = e && edgePoints(D, e);
  if (!pts || (App.drag && App.drag.moved) || App.mode !== 'select' || edOpen()) { bar.hidden = true; pfeilLeisteSchluessel = ''; return; }
  const schl = e.id + '|' + e.kind + '|' + !!e.orth;
  if (schl !== pfeilLeisteSchluessel) {
    pfeilLeisteSchluessel = schl;
    const kinds = allEdges(D.type).filter(k => (k === 'aclink') === (e.kind === 'aclink') && (k === 'noteLink') === (e.kind === 'noteLink'));
    let h = '';
    if (kinds.length > 1) h += `<select data-b="kind" title="Art der Verbindung">${kinds.map(k => `<option value="${k}"${e.kind === k ? ' selected' : ''}>${esc(EK[k].name)}</option>`).join('')}</select>`;
    if (e.kind !== 'aclink' && e.kind !== 'noteLink') h += `<button data-b="rev" title="Richtung umkehren">${ic('swap')}</button>`;
    if (freierPfeil(e)) h += `<button data-b="orth" class="${e.orth ? 'an' : ''}" title="${e.orth ? 'Rechtwinklig an – klicken für gerade Linie' : 'Rechtwinklig führen (nur waagerecht/senkrecht)'}">${ic('corner')}</button>`;
    if (EK[e.kind].msg) h += `<button data-b="up" title="Nachricht früher">${ic('chev-up')}</button><button data-b="down" title="Nachricht später">${ic('chev-down')}</button>`;
    if (e.kind !== 'aclink' && e.kind !== 'noteLink') h += `<button data-b="text" title="Beschriftung schreiben">${ic('text')}</button>`;
    h += `<button data-b="del" title="Pfeil löschen">${ic('x')}</button>`;
    bar.innerHTML = h;
    const sel = bar.querySelector('select');
    if (sel) sel.onchange = () => { pushUndo(); e.kind = sel.value; if (EK[e.kind].mult) { e.sm = e.sm || ''; e.tm = e.tm || ''; } App.edgeKind[D.type] = e.kind; render(); renderProps(); persistSoon(); };
    bar.querySelectorAll('button').forEach(b => b.onclick = () => {
      const a = b.dataset.b;
      if (a === 'rev') reverseEdge(e);
      else if (a === 'orth') { pushUndo(); if (e.orth) delete e.orth; else e.orth = true; render(); renderProps(); persistSoon(); }
      else if (a === 'up' || a === 'down') moveMsg(e, a === 'up' ? -1 : 1);
      else if (a === 'text') openEdgeEditor(e);
      else if (a === 'del') deleteSelection();
    });
  }
  // Position: über der Mitte des Pfeils, in Bildschirmgröße unabhängig vom Zoom
  bar.hidden = false;
  const m = pointAt(pts, 0.5), c = toClient(m.x, m.y), r = wrap.getBoundingClientRect();
  const x = c.x - r.left + wrap.scrollLeft - bar.offsetWidth / 2, y = c.y - r.top + wrap.scrollTop - bar.offsetHeight - 26;
  bar.style.left = Math.max(wrap.scrollLeft + 4, x) + 'px'; bar.style.top = Math.max(wrap.scrollTop + 4, y) + 'px';
}
function canLink(n) { return !['system', 'fragment', 'activation', 'destroy', 'partition', 'actframe', 'package'].includes(n.kind); }
function svgUI() {
  const z = App.zoom, hs = 9 / z; let s = '';
  const sel = App.sel;
  if (sel && sel.node) {
    const n = byId(sel.node);
    if (n) {
      const g = geom(D, n);
      s += `<rect x="${g.x - 4}" y="${g.y - 4}" width="${g.w + 8}" height="${g.h + 8}" class="selbox"/>`;
      const c = { nw: [g.x, g.y], ne: [g.x + g.w, g.y], sw: [g.x, g.y + g.h], se: [g.x + g.w, g.y + g.h] };
      // Griffe an den Seitenmitten (nicht bei Elementen, die immer quadratisch/rund bleiben)
      if (!['start', 'end', 'actor', 'lifeline', 'lifelineActor'].includes(n.kind)) Object.assign(c, { n: [g.x + g.w / 2, g.y], s: [g.x + g.w / 2, g.y + g.h], w: [g.x, g.y + g.h / 2], e: [g.x + g.w, g.y + g.h / 2] });
      for (const k in c) s += `<rect class="handle h-${k}" data-h="${k}" x="${c[k][0] - hs / 2}" y="${c[k][1] - hs / 2}" width="${hs}" height="${hs}"/>`;
      if (canLink(n) && App.mode === 'select' && D.type !== 'sequence' && !App.drag) {
        // Pfeil-Knöpfe an allen vier Seiten: ziehen = Verbindung, klicken = neues verbundenes Element
        const a = 24 / z, r = 10 / z, k = 4 / z, cx = g.x + g.w / 2, cy = g.y + g.h / 2;
        const pos = { n: [cx, g.y - a, 0, -1], s: [cx, g.y + g.h + a, 0, 1], w: [g.x - a, cy, -1, 0], e: [g.x + g.w + a, cy, 1, 0] };
        const tipp = quickKind(n) ? 'Ziehen = Verbindung zu einem Element zeichnen · Klicken = neues verbundenes Element in diese Richtung' : 'Ziehen = Verbindung zu einem Element zeichnen';
        for (const d in pos) {
          const [x, y, dx, dy] = pos[d], px = -dy, py = dx;
          s += `<g class="qarrow" data-h="q-${d}"><title>${tipp}</title><circle cx="${x}" cy="${y}" r="${r}"/>` +
            `<path d="M${x - dx * k + px * k} ${y - dy * k + py * k} L${x + dx * k} ${y + dy * k} L${x - dx * k - px * k} ${y - dy * k - py * k}"/></g>`;
        }
      } else if (canLink(n) && App.mode === 'select') {
        const lx = g.x + g.w + 20 / z, ly = isLL(n) ? g.y + 20 : g.y + g.h / 2, r = 9 / z, k = 4.5 / z;
        s += `<g class="linkh" data-h="link"><title>Ziehen, um eine Verbindung zu zeichnen</title><circle cx="${lx}" cy="${ly}" r="${r}"/><path class="plus" d="M${lx - k} ${ly} H${lx + k} M${lx} ${ly - k} V${ly + k}"/></g>`;
      }
    }
  }
  if (sel && sel.edge) {
    const e = edgeById(sel.edge), pts = e && edgePoints(D, e);
    if (pts) {
      const R = 6.5 / z, last = pts[pts.length - 1], frei = !EK[e.kind].msg && e.from !== e.to && e.kind !== 'aclink';
      const tip = (wer, fest) => frei
        ? `${wer} ziehen: auf ein anderes Element = umhängen, an eine andere Stelle am Rand = Andockpunkt festlegen.${fest ? ' Doppelklick = wieder automatisch andocken.' : ''}`
        : `${wer} an ein anderes Element ziehen`;
      s += `<circle class="ehandle${e.fa ? ' fest' : ''}" data-h="ep0" cx="${pts[0].x}" cy="${pts[0].y}" r="${R}"><title>${tip('Anfang', e.fa)}</title></circle>`;
      s += `<circle class="ehandle${e.ta ? ' fest' : ''}" data-h="ep1" cx="${last.x}" cy="${last.y}" r="${R}"><title>${tip('Ende', e.ta)}</title></circle>`;
      if (EK[e.kind].msg) {
        const mx = (pts[0].x + pts[1].x) / 2, my = pts[0].y, a = 7 / z;
        s += `<rect class="msghandle" data-h="msgy" x="${mx - a}" y="${my - a}" width="${2 * a}" height="${2 * a}" rx="${2 / z}"><title>Nach oben/unten ziehen = Reihenfolge ändern</title></rect>`;
      } else if (e.from !== e.to && e.kind !== 'aclink') {
        (e.pts || []).forEach((p, i) => { s += `<rect class="wphandle" data-h="wp${i}" x="${p.x - hs / 2}" y="${p.y - hs / 2}" width="${hs}" height="${hs}"><title>Knickpunkt ziehen – Doppelklick entfernt ihn</title></rect>`; });
        for (let i = 0; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
          s += `<circle class="midhandle" data-h="mid${i}" cx="${mx}" cy="${my}" r="${4.5 / z}"><title>Ziehen = Knick einfügen</title></circle>`;
        }
      }
    }
  }
  if (App.connectFrom) { const n = byId(App.connectFrom.id); if (n) { const g = geom(D, n); s += `<rect x="${g.x - 6}" y="${g.y - 6}" width="${g.w + 12}" height="${g.h + 12}" rx="6" class="srcbox"/>`; } }
  const d = App.drag;
  const cc = !d && App.mode === 'connect' && App.connectFrom && App.connectCur;
  if (cc && cc.over) { const g = geom(D, cc.over); s += `<rect x="${g.x - 5}" y="${g.y - 5}" width="${g.w + 10}" height="${g.h + 10}" rx="6" class="overbox"/>`; }
  if (cc) s += `<line class="templine" x1="${cc.sx}" y1="${cc.sy}" x2="${cc.cur.x}" y2="${cc.cur.y}"/>`;
  if (d && (d.type === 'link' || d.type === 'relink' || ((d.type === 'quick' || d.type === 'cdrag') && d.moved)) && d.cur) {
    if (d.over) {
      const g = geom(D, d.over); s += `<rect x="${g.x - 5}" y="${g.y - 5}" width="${g.w + 10}" height="${g.h + 10}" rx="6" class="overbox"/>`;
      // Andockpunkte an den Seitenmitten zeigen (nicht bei Nachrichten im Sequenzdiagramm)
      if (d.ports) for (const [fx, fy] of PORTS) {
        const x = g.x + fx * g.w, y = g.y + fy * g.h, an = d.anker && d.anker.x === fx && d.anker.y === fy;
        s += `<circle class="port${an ? ' an' : ''}" cx="${x}" cy="${y}" r="${(an ? 6 : 4.5) / z}"/>`;
      }
    }
    s += `<line class="templine" x1="${d.sx}" y1="${d.sy}" x2="${d.cur.x}" y2="${d.cur.y}"/>`;
  }
  return s;
}

/* ---------- Größe der Zeichenfläche & Zoom ---------- */
function ensureCanvasSize() {
  let mx = 0, my = 0;
  for (const n of D.nodes) { const g = geom(D, n); mx = Math.max(mx, g.x + g.w); my = Math.max(my, g.y + g.h); }
  App.W = Math.max(2400, Math.ceil((mx + 500) / 100) * 100); App.H = Math.max(1600, Math.ceil((my + 500) / 100) * 100);
  applyZoom();
}
function applyZoom() {
  svg.setAttribute('viewBox', `0 0 ${App.W} ${App.H}`);
  svg.setAttribute('width', App.W * App.zoom); svg.setAttribute('height', App.H * App.zoom);
  $('#zoomLabel').textContent = Math.round(App.zoom * 100) + '%';
}
function setZoom(z, cx, cy) {
  z = clamp(Math.round(z * 100) / 100, 0.3, 2);
  const r = wrap.getBoundingClientRect();
  if (cx == null) { cx = r.width / 2; cy = r.height / 2; }
  const lx = (wrap.scrollLeft + cx) / App.zoom, ly = (wrap.scrollTop + cy) / App.zoom;
  App.zoom = z; applyZoom();
  wrap.scrollLeft = lx * z - cx; wrap.scrollTop = ly * z - cy;
  render(); hideEditor(true);
}
function zoomFit() {
  if (!D.nodes.length) { setZoom(1); wrap.scrollTo(0, 0); return; }
  const b = bounds(D), r = wrap.getBoundingClientRect();
  App.zoom = clamp(Math.min(r.width / b.w, r.height / b.h, 1.3), 0.3, 2); applyZoom(); render();
  wrap.scrollLeft = Math.max(0, b.x * App.zoom - 10); wrap.scrollTop = Math.max(0, b.y * App.zoom - 10);
}
function svgPt(ev) { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
function toClient(x, y) { const p = svg.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(svg.getScreenCTM()); }
const snap = v => Math.round(v / 5) * 5;

/* ---------- Auswahl ---------- */
function select(sel) { App.sel = sel; render(); renderProps(); }

/* ---------- Elemente anlegen ---------- */
function makeNode(kind, cx, cy) {
  const K = NK[kind];
  const n = { id: nid('n'), kind: K.alias || kind, x: snap(cx - K.w / 2), y: snap(cy - K.h / 2), w: K.w, h: K.h, text: K.text ?? '' };
  if (kind === 'iface') { n.text = 'IName'; n.attrs = ''; n.ops = '+ methode(): void'; n.stereo = 'interface'; n.abstract = false; return n; }
  if (kind === 'enum') { n.text = 'Farbe'; n.attrs = 'ROT\nGELB\nGRUEN'; n.ops = ''; n.stereo = 'enumeration'; n.abstract = false; return n; }
  if (kind === 'usecase') n.ext = '';
  if (kind === 'class') { n.attrs = ''; n.ops = ''; n.stereo = ''; n.abstract = false; }
  if (kind === 'state') n.acts = '';
  if (kind === 'fragment') { n.op = 'alt'; n.g1 = '[Bedingung]'; n.g2 = '[else]'; n.split = 0.5; }
  if (isLL(n)) n.y = Math.max(10, snap(cy - 20));
  return n;
}
function snapActivation(a) {
  let best = null, bd = 90;
  for (const l of D.nodes.filter(isLL)) { const d = Math.abs(llX(D, l) - (a.x + a.w / 2)); if (d < bd) { bd = d; best = l; } }
  if (best) {
    a.on = best.id; a.x = Math.round(llX(D, best) - a.w / 2); a.y = Math.max(a.y, best.y + llHead(best) + 4);
    if (a.kind === 'destroy') best.h = Math.max(llHead(best) + 20, Math.round(a.y + a.h / 2 - best.y));
  }
  else delete a.on;
}
function addNode(kind, cx, cy, fromClick) {
  pushUndo();
  if (fromClick) {
    // sinnvolle Startposition bei Klick statt Ziehen
    const lls = D.nodes.filter(isLL);
    if (isLL({ kind })) { cx = lls.length ? Math.max(...lls.map(l => l.x + l.w)) + 140 : 140; cy = 60; }
    if (ATTACHED.includes(kind)) {
      const target = (App.sel && App.sel.node && isLL(byId(App.sel.node))) ? byId(App.sel.node) : lls[0];
      if (target) { cx = llX(D, target); cy = kind === 'destroy' ? target.y + target.h - 12 : target.y + llHead(target) + 70; }
    }
    if (kind === 'partition') {
      const ps = D.nodes.filter(n => n.kind === 'partition');
      if (ps.length) { const r = ps.reduce((a, b) => (a.x + a.w > b.x + b.w ? a : b)); cx = r.x + r.w + NK.partition.w / 2; cy = r.y + r.h / 2; }
      else { cx = 60 + NK.partition.w / 2; cy = 20 + NK.partition.h / 2; }
    }
    if (kind === 'actframe' || kind === 'package' || kind === 'compstate' || kind === 'system') { cx = Math.max(cx, NK[kind].w / 2 + 20); cy = Math.max(cy, NK[kind].h / 2 + 20); }
  }
  const n = makeNode(kind, cx, cy);
  if (NK[kind].back) { n.y = Math.max(10, n.y); n.x = Math.max(10, n.x); }
  D.nodes.push(n);
  if (ATTACHED.includes(kind)) snapActivation(n);
  App.sel = { node: n.id }; ensureCanvasSize(); render(); renderProps(); persistSoon();
  if (['action', 'state', 'usecase', 'actor', 'class', 'iface', 'enum', 'lifeline', 'lifelineActor', 'note', 'system', 'objnode', 'sendsig', 'acceptev', 'timeev', 'partition', 'actframe', 'compstate', 'package'].includes(kind)) {
    openEditor(n, null);
  }
  return n;
}
function viewCenter() {
  const r = wrap.getBoundingClientRect(); const k = (App.clickCount = (App.clickCount || 0) + 1) % 6;
  return { x: (wrap.scrollLeft + r.width / 2) / App.zoom - 100 + k * 30, y: (wrap.scrollTop + r.height / 2) / App.zoom - 80 + k * 30 };
}

/* ---------- Verbindungen anlegen ---------- */
function resolveTarget(n) {
  if (!n) return null;
  if (D.type === 'sequence' && ATTACHED.includes(n.kind) && n.on) return byId(n.on) || n;
  return n;
}
function edgeProblem(kind, a, b) {
  const t = D.type, ks = [a.kind, b.kind];
  if (kind === 'noteLink') {
    if (!ks.includes('note')) return { block: true, msg: 'Eine Notiz-Verbindung braucht an einem Ende eine Notiz.' };
    return null;
  }
  if (ks.includes('note')) return { block: true, msg: 'Notizen verbindest du mit der „Notiz-Verbindung“ (gestrichelte Linie).' };
  if (ks.includes('system')) return { block: true, msg: 'Die Systemgrenze wird nicht verbunden – sie umrahmt nur die Anwendungsfälle. Verbinde Akteure direkt mit den Anwendungsfällen.' };
  if (ks.includes('fragment')) return { block: true, msg: 'Ein Fragment wird nicht verbunden. Lege es als Rahmen um die Nachrichten.' };
  if (ks.some(k => ['partition', 'actframe', 'package'].includes(k))) return { block: true, msg: 'Bereiche, Rahmen und Pakete werden nicht verbunden – sie umrahmen nur andere Elemente.' };
  if (kind === 'aclink') return { block: true, msg: 'Für eine Assoziationsklasse: erst die Klasse anklicken, dann die Assoziationslinie.' };
  if (t === 'sequence' && (!isLL(a) || !isLL(b))) return { block: true, msg: 'Nachrichten verbinden zwei Lebenslinien (oder Aktivierungsbalken auf einer Lebenslinie).' };
  if (t === 'activity' || t === 'state') {
    if (b.kind === 'start') return { msg: 'Hinweis: In einen Startpunkt führen normalerweise keine Pfeile hinein.' };
    if (a.kind === 'end') return { msg: 'Hinweis: Aus einem Endpunkt gehen normalerweise keine Pfeile heraus.' };
  }
  if (t === 'usecase') {
    if ((kind === 'include' || kind === 'extend') && (a.kind !== 'usecase' || b.kind !== 'usecase')) return { msg: 'Hinweis: «include» und «extend» verbinden zwei Anwendungsfälle miteinander.' };
    if (kind === 'assoc' && a.kind === 'usecase' && b.kind === 'usecase') return { msg: 'Hinweis: Eine einfache Linie verbindet normalerweise einen Akteur mit einem Anwendungsfall.' };
    if (kind === 'gen' && a.kind !== b.kind) return { msg: 'Hinweis: Eine Generalisierung verbindet zwei Akteure oder zwei Anwendungsfälle.' };
  }
  return null;
}
function currentEdgeKind() { const k = App.edgeKind[D.type]; return k && k !== 'aclink' && k !== 'noteLink' ? k : TYPES[D.type].edges[0]; }
function linkKindFor(a, b) { return (a && a.kind === 'note') || (b && b.kind === 'note') ? 'noteLink' : currentEdgeKind(); }
function createAcLink(cls, edge) {
  if (!cls || cls.kind !== 'class') { toast('Eine Assoziationsklasse beginnt an einer Klasse.'); return null; }
  if (!edge || !['assoc', 'dirassoc', 'agg', 'comp'].includes(edge.kind)) { toast('Klicke als Ziel auf eine Assoziationslinie zwischen zwei Klassen.'); return null; }
  pushUndo();
  const e = { id: nid('e'), kind: 'aclink', from: cls.id, to: edge.id, label: '', pts: [] };
  D.edges.push(e); App.sel = { edge: e.id }; render(); renderProps(); persistSoon();
  return e;
}
function createEdge(fromN, toN, kind, y) {
  const a = resolveTarget(fromN), b = resolveTarget(toN);
  if (!a || !b) return null;
  const pr = edgeProblem(kind, a, b);
  if (pr && pr.block) { toast(pr.msg); return null; }
  pushUndo();
  const e = { id: nid('e'), kind, from: a.id, to: b.id, label: '', pts: [] };
  if (EK[kind].msg) {
    const minY = Math.max(a.y + llHead(a), b.y + llHead(b)) + 12;
    e.y = Math.round(Math.max(minY, y ?? minY + 30));
  }
  if (EK[kind].mult) { e.sm = ''; e.tm = ''; e.sr = ''; e.tr = ''; }
  D.edges.push(e);
  App.sel = { edge: e.id }; render(); renderProps(); persistSoon();
  if (pr) toast(pr.msg);
  else if (kind === 'agg' || kind === 'comp') toast('Die Raute sitzt jetzt bei „' + (b.text || 'Ziel') + '“ (dem Ganzen). Falsch herum? In der Pfeil-Leiste auf „Richtung umkehren“ klicken.');
  return e;
}
function startConnectMode(kind, fromNode) {
  hideEditor(true);
  App.mode = 'connect'; App.connectKind = kind; App.edgeKind[D.type] = kind;
  App.connectFrom = fromNode ? { id: fromNode.id, y: isLL(fromNode) ? fromNode.y + llHead(fromNode) + 40 : null } : null;
  App.sel = null; renderPalette(); render(); renderProps(); updateStatus();
}
function endConnectMode() {
  App.mode = 'select'; App.connectKind = null; App.connectFrom = null; App.connectCur = null;
  renderPalette(); render(); updateStatus();
}
function connectClick(node, p, edge) {
  if (App.connectKind === 'aclink') {
    if (!App.connectFrom) { if (!node || node.kind !== 'class') { toast('Klicke zuerst auf die Klasse, die zur Assoziationsklasse werden soll.'); return; } App.connectFrom = { id: node.id }; render(); updateStatus(); return; }
    if (!edge) { toast('Klicke jetzt auf die Assoziationslinie zwischen zwei Klassen.'); return; }
    const c = byId(App.connectFrom.id); App.connectFrom = null; createAcLink(c, edge); App.sel = null; render(); renderProps(); updateStatus(); return;
  }
  if (!node) return;
  node = resolveTarget(node);
  if (!App.connectFrom) {
    if (D.type === 'sequence' && !isLL(node) && App.connectKind !== 'noteLink') { toast('Klicke auf eine Lebenslinie (oder ihren Kopf).'); return; }
    App.connectFrom = { id: node.id, y: p.y }; render(); updateStatus(); return;
  }
  const from = byId(App.connectFrom.id), y = App.connectFrom.y;
  App.connectFrom = null; App.connectCur = null;
  createEdge(from, node, App.connectKind, y);
  App.sel = null; render(); renderProps(); updateStatus();
}

/* ---------- Löschen ---------- */
function deleteSelection() {
  const s = App.sel; if (!s) return;
  pushUndo();
  if (s.node) {
    const n = byId(s.node);
    D.nodes = D.nodes.filter(x => x.id !== s.node);
    D.edges = D.edges.filter(e => e.from !== s.node && e.to !== s.node);
    if (n && isLL(n)) D.nodes = D.nodes.filter(x => !(ATTACHED.includes(x.kind) && x.on === n.id));
  } else D.edges = D.edges.filter(e => e.id !== s.edge);
  const eids = new Set(D.edges.map(e => e.id));
  D.edges = D.edges.filter(e => e.kind !== 'aclink' || eids.has(e.to));
  App.sel = null; render(); renderProps(); persistSoon();
}
function reverseEdge(e) {
  pushUndo();
  [e.from, e.to] = [e.to, e.from];
  if ('sm' in e || 'tm' in e) [e.sm, e.tm] = [e.tm || '', e.sm || ''];
  if ('sr' in e || 'tr' in e) [e.sr, e.tr] = [e.tr || '', e.sr || ''];
  if (e.pts) e.pts.reverse();
  // Andockpunkte und verschobene Beschriftungen gehören zum jeweiligen Element und wandern mit
  const fa = e.fa, ta = e.ta; delete e.fa; delete e.ta; if (ta) e.fa = ta; if (fa) e.ta = fa;
  if (e.off) { const o = e.off; e.off = { lab: o.lab }; if (o.tm) e.off.sm = o.tm; if (o.sm) e.off.tm = o.sm; if (o.tr) e.off.sr = o.tr; if (o.sr) e.off.tr = o.sr; }
  render(); renderProps(); persistSoon();
}
function moveMsg(e, dir) {
  const msgs = D.edges.filter(x => EK[x.kind].msg).sort((a, b) => a.y - b.y);
  const i = msgs.indexOf(e), j = i + dir;
  pushUndo();
  if (j < 0 || j >= msgs.length) e.y = Math.max(60, e.y + dir * 40);
  else { const t = e.y; e.y = msgs[j].y; msgs[j].y = t; if (e.y === msgs[j].y) e.y += dir * 10; }
  render(); renderProps(); persistSoon();
}

/* ---------- Maus auf der Zeichenfläche ---------- */
function nodeAtClient(cx, cy) {
  const el = document.elementFromPoint(cx, cy);
  const g = el && el.closest && el.closest('#canvas [data-nid]');
  return g ? byId(g.dataset.nid) : null;
}
function minSize(n) {
  switch (n.kind) {
    case 'class': { const L = classLayout({ ...n, w: 0, h: 0 }); return [L.minW, L.minH]; }
    case 'state': { const L = stateLayout({ ...n, w: 60, h: 0 }); return [L.minW, L.minH]; }
    case 'start': case 'end': return [16, 16];
    case 'bar': return [4, 4];
    case 'activation': return [8, 20];
    case 'flowfinal': case 'history': case 'deephistory': case 'terminate': case 'destroy': return [14, 14];
    case 'junction': case 'entrypoint': case 'exitpoint': return [10, 10];
    case 'timeev': return [16, 24];
    case 'partition': case 'compstate': case 'package': case 'actframe': return [120, 100];
    case 'lifeline': case 'lifelineActor': return [60, 120];
    case 'decision': case 'merge': return [26, 26];
    case 'actor': return [20, 40];
    case 'system': return [140, 100];
    case 'fragment': return [120, 60];
    default: return [50, 28];
  }
}
function capture(ev) { try { svg.setPointerCapture(ev.pointerId); } catch (e) { } }

let lastDown = { t: 0, x: 0, y: 0 };
svg.addEventListener('pointerdown', ev => {
  if (ev.button !== 0) return;
  const now = Date.now();
  if (App.mode === 'select' && now - lastDown.t < 350 && Math.hypot(ev.clientX - lastDown.x, ev.clientY - lastDown.y) < 7) {
    lastDown.t = 0; ev.preventDefault(); App.drag = null; handleDbl(ev); return;
  }
  lastDown = { t: now, x: ev.clientX, y: ev.clientY };
  if (edOpen()) commitEditor();
  const p = svgPt(ev), t = ev.target;
  const hEl = t.closest && t.closest('[data-h]'), nEl = t.closest && t.closest('[data-nid]'), eEl = t.closest && t.closest('[data-eid]');
  if (App.mode === 'connect') {
    if (nEl) {
      const vorher = App.connectFrom;
      connectClick(byId(nEl.dataset.nid), p, null);
      // Erster Klick setzt den Start – mit gedrückter Maustaste kann man jetzt direkt zum Ziel ziehen
      if (!vorher && App.connectFrom && App.connectKind !== 'aclink') {
        const q = byId(App.connectFrom.id), g = geom(D, q), seq = D.type === 'sequence';
        App.drag = { type: 'cdrag', from: q.id, sp: p, sx: seq ? p.x : g.x + g.w / 2, sy: seq ? p.y : g.y + g.h / 2, moved: false, raus: false };
        capture(ev);
      }
    }
    else if (eEl) connectClick(null, p, edgeById(eEl.dataset.eid));
    return;
  }
  if (hEl) { startHandleDrag(hEl.dataset.h, p, ev); return; }
  if (nEl) {
    const n = byId(nEl.dataset.nid);
    if (!App.sel || App.sel.node !== n.id) select({ node: n.id });
    startMove(n, p); capture(ev); return;
  }
  if (eEl) {
    const e = edgeById(eEl.dataset.eid), labEl = t.closest('[data-lab]');
    if (!App.sel || App.sel.edge !== e.id) select({ edge: e.id });
    if (labEl) {
      // Beschriftung oder Multiplizität verschieben
      const k = labEl.dataset.lab, o = (e.off && e.off[k]) || { x: 0, y: 0 };
      App.drag = { type: 'lab', id: e.id, k, sp: p, o: { x: o.x, y: o.y }, moved: false };
    } else if (EK[e.kind].msg) App.drag = { type: 'msgy', id: e.id, sy: p.y, oy: e.y, moved: false };
    else if (e.from !== e.to && e.kind !== 'aclink') App.drag = { type: 'bend', id: e.id, sp: p, moved: false };
    capture(ev); return;
  }
  if (App.sel) select(null);
  App.drag = { type: 'pan', cx: ev.clientX, cy: ev.clientY, sl: wrap.scrollLeft, st: wrap.scrollTop };
  svg.style.cursor = 'grabbing'; capture(ev);
});
function startMove(n, p) {
  const ids = new Set([n.id]);
  if (CONTAINERS.includes(n.kind)) {
    const g = geom(D, n);
    for (const m of D.nodes) {
      if (m === n) continue;
      const h = geom(D, m);
      if (NK[m.kind].back) { if (h.x >= g.x && h.y >= g.y && h.x + h.w <= g.x + g.w && h.y + h.h <= g.y + g.h && h.w * h.h < g.w * g.h) ids.add(m.id); continue; }
      const cx = h.x + h.w / 2, cy = h.y + h.h / 2; if (cx > g.x && cx < g.x + g.w && cy > g.y && cy < g.y + g.h) ids.add(m.id);
    }
  }
  if (isLL(n)) D.nodes.forEach(m => { if (ATTACHED.includes(m.kind) && m.on === n.id) ids.add(m.id); });
  const orig = new Map([...ids].map(id => { const m = byId(id); return [id, { x: m.x, y: m.y }]; }));
  const origPts = new Map(D.edges.filter(e => ids.has(e.from) && ids.has(e.to) && e.pts && e.pts.length).map(e => [e.id, clone(e.pts)]));
  App.drag = { type: 'move', id: n.id, sp: p, orig, origPts, moved: false };
}
function startHandleDrag(h, p, ev) {
  const s = App.sel;
  if (s && s.node) {
    const n = byId(s.node); if (!n) return;
    if (h.startsWith('q-')) {
      const d = h.slice(2), g = geom(D, n), an = { n: [0.5, 0], s: [0.5, 1], w: [0, 0.5], e: [1, 0.5] }[d];
      App.drag = { type: 'quick', dir: d, from: n.id, sp: p, sx: g.x + an[0] * g.w, sy: g.y + an[1] * g.h, cur: p, over: null, ports: true, anker: null, moved: false };
    } else if (h === 'link') {
      const g = geom(D, n);
      App.drag = { type: 'link', from: n.id, sx: g.x + g.w / 2, sy: isLL(n) ? p.y : g.y + g.h / 2, cur: p, over: null, ports: D.type !== 'sequence', anker: null };
    } else {
      const g = geom(D, n);
      App.drag = { type: 'resize', id: n.id, corner: h, sp: p, o: { x: n.x, y: n.y, w: g.w, h: g.h }, moved: false };
    }
  } else if (s && s.edge) {
    const e = edgeById(s.edge); if (!e) return;
    const pts = edgePoints(D, e);
    if (h === 'ep0' || h === 'ep1') {
      const fixed = h === 'ep0' ? pts[pts.length - 1] : pts[0];
      App.drag = { type: 'relink', id: e.id, end: h === 'ep0' ? 0 : 1, sx: fixed.x, sy: fixed.y, cur: p, over: null, ports: freierPfeil(e), anker: null };
    } else if (h.startsWith('wp')) {
      App.drag = { type: 'wp', id: e.id, i: +h.slice(2), moved: false };
    } else if (h.startsWith('mid')) {
      App.drag = { type: 'mid', id: e.id, i: +h.slice(3), sp: p, moved: false };
    } else if (h === 'msgy') {
      App.drag = { type: 'msgy', id: e.id, sy: p.y, oy: e.y, moved: false };
    }
  }
  capture(ev);
}
/* Andockpunkte: Seitenmitten oben, rechts, unten, links (als Anteil von Breite/Höhe) */
const PORTS = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]];
/* Wo soll ein Pfeil an Element n andocken, wenn die Maus bei p losgelassen wird?
   nah an einer Seitenmitte → genau dort; nah an der Mitte → automatisch (null); sonst → an dieser Stelle des Randes */
function ankerFuer(n, p, nurPorts) {
  const g = geom(D, n), r = 16 / App.zoom;
  for (const [fx, fy] of PORTS) if (Math.hypot(g.x + fx * g.w - p.x, g.y + fy * g.h - p.y) < r) return { x: fx, y: fy };
  if (nurPorts) return null;
  const fx = clamp((p.x - g.x) / (g.w || 1), 0, 1), fy = clamp((p.y - g.y) / (g.h || 1), 0, 1);
  if (Math.abs(fx - 0.5) < 0.22 && Math.abs(fy - 0.5) < 0.22) return null;
  return { x: Math.round(fx * 100) / 100, y: Math.round(fy * 100) / 100 };
}
/* Welches Element entsteht beim Klick auf einen Pfeil-Knopf? (null = keins, z. B. nach dem Endknoten) */
function quickKind(n) {
  if (['end', 'flowfinal', 'terminate', 'note', 'destroy'].includes(n.kind)) return null;
  const haupt = D.type === 'state' ? 'state' : 'action';
  const m = { start: haupt, decision: haupt, merge: haupt, bar: haupt, objnode: 'action', sendsig: 'action', acceptev: 'action', timeev: 'action', junction: 'state', history: 'state', deephistory: 'state', entrypoint: 'state', exitpoint: 'state', actor: 'usecase', compstate: 'state' };
  const k = m[n.kind] || n.kind;
  return NK[k] && TYPES[D.type].nodes.concat(TYPES[D.type].more || []).some(x => x === k || (NK[x] && NK[x].alias === k)) ? k : null;
}
/* Klick auf einen Pfeil-Knopf: neues Element in dieser Richtung anlegen und gleich verbinden */
function quickClone(n, dir) {
  const k = quickKind(n);
  if (!k) { toast('Von hier aus kann kein neues Element entstehen. Ziehe den Pfeil stattdessen zu einem vorhandenen Element.'); return; }
  const g = geom(D, n), K = NK[k], v = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[dir], abstand = 70;
  let cx = g.x + g.w / 2 + v[0] * (g.w / 2 + abstand + K.w / 2), cy = g.y + g.h / 2 + v[1] * (g.h / 2 + abstand + K.h / 2);
  // nicht auf ein vorhandenes Element legen: notfalls weiter rücken
  for (let i = 0; i < 6; i++) {
    const frei = !D.nodes.some(m => { if (NK[m.kind].back) return false; const h = geom(D, m); return cx + K.w / 2 > h.x - 10 && cx - K.w / 2 < h.x + h.w + 10 && cy + K.h / 2 > h.y - 10 && cy - K.h / 2 < h.y + h.h + 10; });
    if (frei) break;
    cx += v[0] * (K.w + 40); cy += v[1] * (K.h + 40);
  }
  if (cx - K.w / 2 < 10 || cy - K.h / 2 < 10) { toast('Hier ist kein Platz mehr am Rand. Verschiebe das Element etwas nach rechts oder unten.'); return; }
  const kind = n.kind === 'actor' ? TYPES[D.type].edges[0] : linkKindFor(n, { kind: k });
  const pr = edgeProblem(kind, n, { kind: k, id: '' });
  if (pr && pr.block) { toast(pr.msg); return; }
  pushUndo();
  const m = makeNode(k, cx, cy); D.nodes.push(m);
  const gegen = { n: 's', s: 'n', w: 'e', e: 'w' }, P = { n: { x: 0.5, y: 0 }, s: { x: 0.5, y: 1 }, w: { x: 0, y: 0.5 }, e: { x: 1, y: 0.5 } };
  const e = { id: nid('e'), kind, from: n.id, to: m.id, label: '', pts: [], fa: P[dir], ta: P[gegen[dir]] };
  if (EK[kind].mult) { e.sm = ''; e.tm = ''; e.sr = ''; e.tr = ''; }
  D.edges.push(e);
  App.sel = { node: m.id }; ensureCanvasSize(); render(); renderProps(); persistSoon();
  if (['action', 'state', 'usecase', 'class'].includes(k)) openEditor(m, null);
}
const freierPfeil = e => e && !EK[e.kind].msg && e.from !== e.to && e.kind !== 'aclink';
/* Knickpunkt an Nachbarpunkte ausrichten, damit gerade (waagerechte/senkrechte) Linien leicht gelingen */
function ausrichten(q, nachbarn) {
  const t = 8 / App.zoom;
  for (const m of nachbarn) { if (!m) continue; if (Math.abs(q.x - m.x) < t) q.x = Math.round(m.x); if (Math.abs(q.y - m.y) < t) q.y = Math.round(m.y); }
  return q;
}
/* Einfügestelle für einen neuen Knickpunkt in e.pts (auch bei rechtwinkliger Führung richtig) */
function knickIndex(e, p) {
  const pts = edgePoints(D, e);
  return nearestSegment([pts[0], ...(e.pts || []), pts[pts.length - 1]], p);
}
function nearestSegment(pts, p) {
  let bi = 0, bd = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1;
    const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / L2, 0, 1);
    const d = Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
    if (d < bd) { bd = d; bi = i; }
  }
  return bi;
}
svg.addEventListener('pointermove', ev => {
  const d = App.drag;
  if (!d && App.mode === 'connect' && App.connectFrom && App.connectKind !== 'aclink') {
    // Nach dem ersten Klick folgt eine Linie der Maus bis zum Ziel
    const q = byId(App.connectFrom.id); if (!q) return;
    const g = geom(D, q), p = svgPt(ev), t = resolveTarget(nodeAtClient(ev.clientX, ev.clientY));
    App.connectCur = { sx: D.type === 'sequence' ? p.x : g.x + g.w / 2, sy: D.type === 'sequence' ? App.connectFrom.y : g.y + g.h / 2, cur: p, over: t && canLink(t) ? t : null };
    layUI.innerHTML = svgUI(); return;
  }
  if (!d) return;
  if (d.type === 'pan') { wrap.scrollLeft = d.sl - (ev.clientX - d.cx); wrap.scrollTop = d.st - (ev.clientY - d.cy); return; }
  const p = svgPt(ev);
  switch (d.type) {
    case 'move': {
      const dx = p.x - d.sp.x, dy = p.y - d.sp.y;
      if (!d.moved) { if (Math.hypot(dx, dy) < 3) return; pushUndo(); d.moved = true; }
      for (const [id, o] of d.orig) { const n = byId(id); n.x = snap(o.x + dx); n.y = snap(o.y + dy); }
      for (const [eid, pts] of d.origPts) { const e = edgeById(eid); e.pts = pts.map(q => ({ x: snap(q.x + dx), y: snap(q.y + dy) })); }
      break;
    }
    case 'resize': {
      const n = byId(d.id), o = d.o, c = d.corner, [mw, mh] = minSize(n);
      let dx = p.x - d.sp.x, dy = p.y - d.sp.y;
      if (!d.moved) { if (Math.hypot(dx, dy) < 2) return; pushUndo(); d.moved = true; }
      let x = o.x, y = o.y, w = o.w, h = o.h;
      if (c.includes('e')) w = o.w + dx; if (c.includes('s')) h = o.h + dy;
      if (c.includes('w')) w = o.w - dx; if (c.includes('n')) h = o.h - dy;
      w = Math.max(mw, w); h = Math.max(mh, h);
      if (n.kind === 'start' || n.kind === 'end') { const sz = Math.max(w, h); w = h = sz; }
      if (c.includes('w')) x = o.x + o.w - w; if (c.includes('n')) y = o.y + o.h - h;
      n.x = Math.round(x); n.y = Math.round(y); n.w = Math.round(w); n.h = Math.round(h);
      break;
    }
    case 'quick': if (!d.moved) { if (Math.hypot(p.x - d.sp.x, p.y - d.sp.y) < 5) return; d.moved = true; }
    // weiter wie beim Verbinden
    case 'cdrag': {
      if (!d.moved) { if (Math.hypot(p.x - d.sp.x, p.y - d.sp.y) < 6) return; d.moved = true; }
      d.cur = p; const t = resolveTarget(nodeAtClient(ev.clientX, ev.clientY));
      if (!t || t.id !== d.from) d.raus = true;
      d.over = t && canLink(t) && (t.id !== d.from || d.raus) ? t : null;
      layUI.innerHTML = svgUI(); return;
    }
    case 'link': case 'relink': {
      d.cur = p; const t = resolveTarget(nodeAtClient(ev.clientX, ev.clientY));
      d.over = t && canLink(t) ? t : null;
      d.anker = d.over && d.ports ? ankerFuer(d.over, p, true) : null;
      layUI.innerHTML = svgUI(); return;
    }
    case 'lab': {
      const e = edgeById(d.id), dx = p.x - d.sp.x, dy = p.y - d.sp.y;
      if (!d.moved) { if (Math.hypot(dx, dy) < 3) return; pushUndo(); d.moved = true; }
      e.off = e.off || {}; e.off[d.k] = { x: Math.round(d.o.x + dx), y: Math.round(d.o.y + dy) };
      break;
    }
    case 'bend': {
      if (!d.moved) {
        if (Math.hypot(p.x - d.sp.x, p.y - d.sp.y) < 5) return;
        const e = edgeById(d.id), i = knickIndex(e, d.sp);
        pushUndo(); e.pts = e.pts || []; e.pts.splice(i, 0, { x: snap(p.x), y: snap(p.y) });
        Object.assign(d, { type: 'wp', i, moved: true });
      }
      break;
    }
    case 'mid': {
      if (!d.moved) {
        if (Math.hypot(p.x - d.sp.x, p.y - d.sp.y) < 2) return;
        const e = edgeById(d.id), i = e.orth ? knickIndex(e, d.sp) : d.i;
        pushUndo(); e.pts = e.pts || []; e.pts.splice(i, 0, { x: snap(p.x), y: snap(p.y) });
        Object.assign(d, { type: 'wp', i, moved: true });
      }
      break;
    }
    case 'wp': {
      const e = edgeById(d.id); if (!d.moved) { pushUndo(); d.moved = true; }
      // Nachbarn: vorheriger/nächster Knick oder die Mitte des Elements am Ende
      const mitte = (id, an) => { const n = byId(id); if (!n) return null; const g = geom(D, n), a = an || { x: 0.5, y: 0.5 }; return { x: g.x + a.x * g.w, y: g.y + a.y * g.h }; };
      const vor = d.i > 0 ? e.pts[d.i - 1] : mitte(e.from, e.fa), nach = d.i < e.pts.length - 1 ? e.pts[d.i + 1] : mitte(e.to, e.ta);
      e.pts[d.i] = ausrichten({ x: snap(p.x), y: snap(p.y) }, [vor, nach]); break;
    }
    case 'msgy': {
      const e = edgeById(d.id), dy = p.y - d.sy;
      if (!d.moved) { if (Math.abs(dy) < 3) return; pushUndo(); d.moved = true; }
      e.y = Math.max(20, Math.round(d.oy + dy)); break;
    }
  }
  scheduleRender();
});
svg.addEventListener('pointerup', ev => {
  const d = App.drag; App.drag = null; svg.style.cursor = '';
  if (!d) return;
  switch (d.type) {
    case 'move':
      if (d.moved) { const n = byId(d.id); if (n && ATTACHED.includes(n.kind)) snapActivation(n); ensureCanvasSize(); persistSoon(); }
      break;
    case 'link': {
      const t = resolveTarget(nodeAtClient(ev.clientX, ev.clientY));
      const fromN = byId(d.from);
      if (t) {
        const ne = createEdge(fromN, t, linkKindFor(fromN, t), svgPt(ev).y);
        // An einer Seitenmitte losgelassen → dort fest andocken
        if (ne && freierPfeil(ne)) { const an = ankerFuer(t, svgPt(ev), true); if (an) { ne.ta = an; render(); persistSoon(); } }
      }
      else toast('Lass die Maustaste über dem Ziel-Element los, um die Verbindung zu erstellen.');
      break;
    }
    case 'quick': {
      const fromN = byId(d.from), an = { n: { x: 0.5, y: 0 }, s: { x: 0.5, y: 1 }, w: { x: 0, y: 0.5 }, e: { x: 1, y: 0.5 } }[d.dir];
      if (!d.moved) { quickClone(fromN, d.dir); return; }
      const t = resolveTarget(nodeAtClient(ev.clientX, ev.clientY));
      if (t && t !== fromN) {
        const ne = createEdge(fromN, t, linkKindFor(fromN, t), svgPt(ev).y);
        if (ne && freierPfeil(ne)) { ne.fa = an; const ta = ankerFuer(t, svgPt(ev), true); if (ta) ne.ta = ta; render(); persistSoon(); }
      } else toast('Lass die Maustaste über dem Ziel-Element los – oder klicke nur kurz auf den Pfeil, dann entsteht ein neues Element.');
      break;
    }
    case 'cdrag': {
      if (!d.moved) break; // nur geklickt: jetzt das Ziel anklicken
      const t = resolveTarget(nodeAtClient(ev.clientX, ev.clientY));
      if (t && (t.id !== d.from || d.raus)) { connectClick(t, svgPt(ev), null); return; }
      App.connectFrom = null; App.connectCur = null; updateStatus();
      toast('Lass die Maustaste über dem Ziel-Element los, dann entsteht die Verbindung.');
      break;
    }
    case 'relink': {
      const t = resolveTarget(nodeAtClient(ev.clientX, ev.clientY)), e = edgeById(d.id);
      if (e && e.kind === 'aclink') { if (d.end === 0 && t && t.kind === 'class') { pushUndo(); e.from = t.id; persistSoon(); } }
      else if (t && e) {
        const a = d.end === 0 ? t : byId(e.from), b = d.end === 0 ? byId(e.to) : t;
        const pr = edgeProblem(e.kind, a, b);
        if (pr && pr.block) toast(pr.msg);
        else {
          pushUndo(); if (d.end === 0) e.from = t.id; else e.to = t.id;
          // Andockpunkt dort, wo losgelassen wurde (Mitte des Elements = automatisch)
          if (freierPfeil(e)) { const an = ankerFuer(t, svgPt(ev), false); if (d.end === 0) { if (an) e.fa = an; else delete e.fa; } else { if (an) e.ta = an; else delete e.ta; } }
          if (pr) toast(pr.msg); persistSoon();
        }
      }
      break;
    }
    default: if (d.moved) persistSoon();
  }
  render(); renderProps();
});
function handleDbl(ev) {
  if (App.mode === 'connect') return;
  const el = document.elementFromPoint(ev.clientX, ev.clientY), p = svgPt(ev);
  const hEl = el && el.closest('[data-h]');
  if (hEl && hEl.dataset.h.startsWith('wp') && App.sel && App.sel.edge) {
    const e = edgeById(App.sel.edge); pushUndo(); e.pts.splice(+hEl.dataset.h.slice(2), 1); render(); persistSoon(); return;
  }
  if (hEl && /^ep[01]$/.test(hEl.dataset.h) && App.sel && App.sel.edge) {
    // Doppelklick auf einen Endpunkt: wieder automatisch andocken
    const e = edgeById(App.sel.edge), k = hEl.dataset.h === 'ep0' ? 'fa' : 'ta';
    if (e[k]) { pushUndo(); delete e[k]; render(); renderProps(); persistSoon(); toast('Der Pfeil dockt hier wieder automatisch an.'); return; }
  }
  if (hEl && App.sel && App.sel.node) { openEditor(byId(App.sel.node), p); return; }
  if (hEl && App.sel && App.sel.edge) { openEdgeEditor(edgeById(App.sel.edge)); return; }
  const nEl = el && el.closest('[data-nid]'), eEl = el && el.closest('[data-eid]');
  if (eEl) { const e = edgeById(eEl.dataset.eid); select({ edge: e.id }); openEdgeEditor(e); }
  else if (nEl) { const n = byId(nEl.dataset.nid); select({ node: n.id }); openEditor(n, p); }
}
wrap.addEventListener('wheel', ev => {
  if (!ev.ctrlKey) return;
  ev.preventDefault();
  const r = wrap.getBoundingClientRect();
  setZoom(App.zoom * (ev.deltaY < 0 ? 1.1 : 1 / 1.1), ev.clientX - r.left, ev.clientY - r.top);
}, { passive: false });

/* ---------- Text direkt auf der Zeichenfläche bearbeiten ---------- */
const ed = $('#inlineEd');
let edState = null;
const edOpen = () => !!edState;
function editFields(n, p) {
  const g = geom(D, n);
  switch (n.kind) {
    case 'class': {
      const L = classLayout(n), ry = p ? p.y - n.y : 0;
      if (p && ry > L.nameH + L.attrH) return { f: 'ops', box: { x: g.x, y: g.y + L.nameH + L.attrH, w: Math.max(g.w, 220), h: Math.max(L.opsH, 70) }, multi: true, ph: '+ methode(): Typ' };
      if (p && ry > L.nameH) return { f: 'attrs', box: { x: g.x, y: g.y + L.nameH, w: Math.max(g.w, 220), h: Math.max(L.attrH, 70) }, multi: true, ph: '- attribut: Typ' };
      return { f: 'text', box: { x: g.x, y: g.y, w: g.w, h: L.nameH }, multi: false };
    }
    case 'state': {
      const L = stateLayout(n);
      if (p && p.y - n.y > L.nameH && L.acts.length) return { f: 'acts', box: { x: g.x, y: g.y + L.nameH, w: Math.max(g.w, 220), h: Math.max(g.h - L.nameH, 60) }, multi: true };
      return { f: 'text', box: g, multi: false };
    }
    case 'actor': return { f: 'text', box: { x: g.x + g.w / 2 - 80, y: g.y + g.h, w: 160, h: 34 }, multi: false };
    case 'lifeline': return { f: 'text', box: { x: g.x, y: g.y, w: g.w, h: 40 }, multi: false };
    case 'lifelineActor': return { f: 'text', box: { x: g.x + g.w / 2 - 70, y: g.y + 44, w: 140, h: 26 }, multi: false };
    case 'system': return { f: 'text', box: { x: g.x, y: g.y, w: g.w, h: 36 }, multi: false };
    case 'fragment': {
      const dy = g.y + g.h * (n.split ?? 0.5);
      if (p && (n.op === 'alt' || n.op === 'par') && p.y > dy) return { f: 'g2', box: { x: g.x, y: dy, w: 220, h: 30 }, multi: false };
      return { f: 'g1', box: { x: g.x + 50, y: g.y, w: 220, h: 30 }, multi: false };
    }
    case 'note': return { f: 'text', box: g, multi: true };
    case 'partition': case 'compstate': return { f: 'text', box: { x: g.x, y: g.y, w: g.w, h: 32 }, multi: false };
    case 'actframe': case 'package': return { f: 'text', box: { x: g.x, y: g.y, w: 220, h: 30 }, multi: false };
    case 'timeev': return { f: 'text', box: { x: g.x + g.w / 2 - 80, y: g.y + g.h, w: 160, h: 30 }, multi: false };
    case 'entrypoint': case 'exitpoint': return { f: 'text', box: { x: g.x + g.w + 2, y: g.y - 18, w: 160, h: 28 }, multi: false };
    case 'usecase': {
      if (p && n.ext && p.y > g.y + g.h / 2) return { f: 'ext', box: { x: g.x, y: g.y + g.h / 2, w: g.w, h: Math.max(50, g.h / 2) }, multi: true };
      return { f: 'text', box: g, multi: false };
    }
    case 'flowfinal': case 'history': case 'deephistory': case 'junction': case 'terminate': case 'destroy': return null;
    case 'decision': case 'merge': return { f: 'text', box: { x: g.x - 40, y: g.y + g.h / 2 - 18, w: g.w + 80, h: 36 }, multi: false };
    case 'start': case 'end': case 'bar': case 'activation': return null;
    default: return { f: 'text', box: g, multi: false };
  }
}
function placeEditor(box) {
  const a = toClient(box.x, box.y), r = wrap.getBoundingClientRect();
  const w = Math.max(140, box.w * App.zoom), h = Math.max(32, box.h * App.zoom);
  ed.style.left = (a.x - r.left + wrap.scrollLeft) + 'px'; ed.style.top = (a.y - r.top + wrap.scrollTop) + 'px';
  ed.style.width = w + 'px'; ed.style.height = h + 'px';
  ed.style.fontSize = Math.max(12, 14 * App.zoom) + 'px';
}
function openEditor(n, p) {
  if (!n) return;
  hideEditor(true);
  const F = editFields(n, p);
  if (!F) { toast('Dieses Element hat keinen Text.'); return; }
  edState = { kind: 'node', id: n.id, f: F.f, orig: n[F.f] ?? '', multi: F.multi };
  beginEdit();
  ed.value = n[F.f] ?? ''; ed.placeholder = F.ph || '';
  ed.title = F.multi ? 'Eingabetaste = neue Zeile · Strg+Eingabetaste oder Klick daneben = fertig · Esc = abbrechen' : 'Eingabetaste = fertig · Umschalt+Eingabetaste = neue Zeile · Esc = abbrechen';
  placeEditor(F.box); ed.style.display = 'block'; ed.focus(); ed.select();
  updateStatus(F.multi ? 'Text eingeben: Eingabetaste = neue Zeile, Strg+Eingabetaste = fertig, Esc = abbrechen' : 'Text eingeben: Eingabetaste = fertig, Umschalt+Eingabetaste = neue Zeile, Esc = abbrechen');
}
function openEdgeEditor(e) {
  hideEditor(true);
  const pts = edgePoints(D, e); if (!pts) return;
  const lp = labelPos(pts, !!EK[e.kind].msg, e.from === e.to);
  const lo = (e.off && e.off.lab) || { x: 0, y: 0 }; lp.x += lo.x; lp.y += lo.y;
  $('#edgeBar').hidden = true;
  edState = { kind: 'edge', id: e.id, f: 'label', orig: e.label || '', multi: false };
  beginEdit();
  ed.value = e.label || '';
  ed.placeholder = { flow: '[Bedingung]', transition: 'Ereignis [Bedingung] / Aktion', sync: 'methode(parameter)', async: 'nachricht()', ret: 'rückgabewert' }[e.kind] || 'Beschriftung';
  placeEditor({ x: lp.x - (lp.anchor === 'start' ? 0 : 100), y: lp.y - 30, w: 200, h: 30 });
  ed.style.display = 'block'; ed.focus(); ed.select();
  updateStatus('Beschriftung eingeben: Eingabetaste = fertig, Esc = abbrechen');
}
ed.addEventListener('input', () => {
  if (!edState) return;
  const obj = edState.kind === 'node' ? byId(edState.id) : edgeById(edState.id); if (!obj) return;
  markEdit(); obj[edState.f] = ed.value; render(); persistSoon();
});
ed.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { ev.preventDefault(); cancelEditor(); return; }
  if (ev.key === 'Enter') {
    if (ev.ctrlKey || (!edState.multi && !ev.shiftKey)) { ev.preventDefault(); commitEditor(); }
  }
  ev.stopPropagation();
});
ed.addEventListener('blur', () => { if (edState) commitEditor(); });
function commitEditor() { if (!edState) return; hideEditor(false); renderProps(); render(); persistSoon(); }
function cancelEditor() {
  if (!edState) return;
  const obj = edState.kind === 'node' ? byId(edState.id) : edgeById(edState.id);
  if (obj) obj[edState.f] = edState.orig;
  if (!App.pendingSnap && App.undo.length) App.undo.pop();
  hideEditor(false); render(); renderProps();
}
function hideEditor(commit) {
  if (!edState) return;
  edState = null; App.pendingSnap = null; ed.style.display = 'none'; updateStatus();
  if (commit) { render(); renderProps(); persistSoon(); }
}

/* ---------- Tastatur ---------- */
document.addEventListener('keydown', ev => {
  const tag = (ev.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  if (!$('#modal').hidden) { if (ev.key === 'Escape') closeModal(); return; }
  if (ev.key === 'Escape' && !$('#fileMenu').hidden) { $('#fileMenu').hidden = true; return; }
  if (!App.diagType) return;
  const k = ev.key;
  if ((ev.ctrlKey || ev.metaKey) && k.toLowerCase() === 'z' && !ev.shiftKey) { ev.preventDefault(); undo(); return; }
  if ((ev.ctrlKey || ev.metaKey) && (k.toLowerCase() === 'y' || (k.toLowerCase() === 'z' && ev.shiftKey))) { ev.preventDefault(); redo(); return; }
  if (k === 'Delete' || k === 'Backspace') { if (App.sel) { ev.preventDefault(); deleteSelection(); } return; }
  if (k === 'Escape') { if (App.mode === 'connect') endConnectMode(); else if (App.sel) select(null); return; }
  if (k === 'F2' || (k === 'Enter' && App.sel)) {
    ev.preventDefault();
    if (App.sel.node) openEditor(byId(App.sel.node), null); else if (App.sel.edge) openEdgeEditor(edgeById(App.sel.edge));
    return;
  }
  if (App.sel && App.sel.node && k.startsWith('Arrow')) {
    ev.preventDefault();
    const n = byId(App.sel.node), st = ev.shiftKey ? 20 : 5;
    pushUndo();
    if (k === 'ArrowLeft') n.x -= st; if (k === 'ArrowRight') n.x += st; if (k === 'ArrowUp') n.y -= st; if (k === 'ArrowDown') n.y += st;
    if (isLL(n)) D.nodes.forEach(m => { if (m.kind === 'activation' && m.on === n.id) { if (k === 'ArrowLeft') m.x -= st; if (k === 'ArrowRight') m.x += st; if (k === 'ArrowUp') m.y -= st; if (k === 'ArrowDown') m.y += st; } });
    render(); persistSoon();
  }
});

/* ---------- Werkzeugleiste links ---------- */
function renderPalette() {
  const pal = $('#palette'), mini = !!LS.get('palMini');
  pal.classList.toggle('mini', mini);
  // Gespeicherte Breite nur im großen Zustand; im kleinen Zustand gibt es keinen Zieh-Griff
  pal.style.width = !mini && LS.get('palW') ? LS.get('palW') + 'px' : '';
  const pr = $('#palResizer'); if (pr) pr.classList.toggle('aus', mini);
  const tog = `<button class="palToggle" id="palToggle" title="${mini ? 'Werkzeugleiste vergrößern' : 'Werkzeugleiste verkleinern'}" aria-label="${mini ? 'Werkzeugleiste vergrößern' : 'Werkzeugleiste verkleinern'}">${leistenSymbol('links', !mini)}</button>`;
  if (!App.diagType) {
    pal.innerHTML = tog + (mini ? '' : '<div class="palEmpty"><b>Diagrammart wählen</b><br>Wähle oben zuerst die passende Diagrammart. Danach erscheinen hier nur die Werkzeuge für dieses Diagramm.</div>');
    $('#palToggle').onclick = () => { LS.set('palMini', !mini); renderPalette(); };
    return;
  }
  const T = TYPES[App.diagType], open = !!LS.get('moreOpen.' + App.diagType);
  const short = k => (SHORT_TYPE[App.diagType] && SHORT_TYPE[App.diagType][k]) || SHORT[k] || nkName(k, App.diagType);
  const nodeItem = k => `<div class="pitem pnode" data-kind="${k}" title="${esc(nkName(k, App.diagType) + ': ' + nkDesc(k, App.diagType))}">${iconNode(k)}<span>${esc(short(k))}</span></div>`;
  const edgeItem = k => `<div class="pitem pedge${App.mode === 'connect' && App.connectKind === k ? ' on' : ''}" data-ekind="${k}" title="${esc(EK[k].name + ': ' + ekDesc(k, App.diagType))}">${iconEdge(k)}<span>${esc(App.diagType === 'usecase' && k === 'gen' ? 'Generali\u00adsierung' : (SHORT_E[k] || EK[k].name))}</span></div>`;
  let h = tog + `<div class="palType">${esc(T.name)}</div>`;
  h += `<h3>Elemente</h3><div class="pgrid">${T.nodes.map(nodeItem).join('')}</div>`;
  h += `<h3>Verbindungen</h3><div class="pgrid">${T.edges.map(edgeItem).join('')}</div>`;
  const moreN = T.more || [], moreE = T.edgesMore || [];
  if (moreN.length || moreE.length) {
    h += `<button class="palMore" id="palMore" title="Seltene Elemente ein-/ausblenden">${ic(open ? 'chev-down' : 'chev-right')} Weitere <small>(${moreN.length + moreE.length})</small></button>`;
    if (open) h += `<div class="pgrid">${moreN.map(nodeItem).join('')}${moreE.map(edgeItem).join('')}</div>`;
  }
  h += `<div class="palHelp">Ziehen oder anklicken = einfügen.<br>Verbindung: Werkzeug anklicken, dann mit gedrückter Maustaste vom Start- zum Ziel-Element ziehen (oder beide nacheinander anklicken).${App.diagType === 'class' ? '<br>Raute und Dreieck sitzen am <b>Ziel</b>: also vom Teil zum Ganzen und von der Unterklasse zur Oberklasse ziehen.' : ''}</div>`;
  pal.innerHTML = h;
  $('#palToggle').onclick = () => { LS.set('palMini', !mini); renderPalette(); };
  const mb = $('#palMore'); if (mb) mb.onclick = () => { LS.set('moreOpen.' + App.diagType, !open); renderPalette(); };
}
const SHORT = {
  start: 'Start', end: 'Ende', action: 'Aktion', decision: 'Entscheidung', merge: 'Zusammen­führung', bar: 'Gabelung', partition: 'Bereich',
  flowfinal: 'Ablaufende', objnode: 'Objekt', sendsig: 'Signal senden', acceptev: 'Ereignis', timeev: 'Zeit', actframe: 'Rahmen', note: 'Notiz',
  actor: 'Akteur', usecase: 'Anwendungs­fall', system: 'System­grenze', class: 'Klasse', iface: 'Schnitt­stelle', enum: 'Aufzählung', package: 'Paket',
  lifelineActor: 'Akteur', lifeline: 'Objekt', activation: 'Aktivierung', fragment: 'Fragment', destroy: 'Zerstörung',
  state: 'Zustand', compstate: 'Ober­zustand', history: 'Historie H', deephistory: 'Historie H*', junction: 'Kreuzung', entrypoint: 'Eintritt', exitpoint: 'Austritt', terminate: 'Beendigung',
};
const SHORT_TYPE = { state: { decision: 'Auswahl' }, usecase: {}, activity: {}, class: {}, sequence: {} };
const SHORT_E = {
  flow: 'Ablaufpfeil', transition: 'Übergang', assoc: 'Assoziation', include: '«include»', extend: '«extend»', gen: 'Vererbung',
  dirassoc: 'gerichtet', real: 'Realisierung', agg: 'Aggregation', comp: 'Komposition', dep: 'Abhängigkeit', aclink: 'Assoz.-Klasse',
  noteLink: 'Notiz-Linie', sync: 'synchron', async: 'asynchron', ret: 'Antwort', create: '«create»',
};
let palDrag = null, palEdge = null;
$('#palette').addEventListener('pointerdown', ev => {
  const it = ev.target.closest('.pitem'); if (!it || ev.button !== 0) return;
  if (it.dataset.ekind) {
    const k = it.dataset.ekind;
    if (App.mode === 'connect' && App.connectKind === k) endConnectMode(); else startConnectMode(k);
    // Werkzeug lässt sich auch auf ein Element ziehen: dort beginnt dann die Verbindung
    palEdge = { x: ev.clientX, y: ev.clientY, moved: false };
    return;
  }
  ev.preventDefault();
  if (App.mode === 'connect') endConnectMode();
  palDrag = { kind: it.dataset.kind, x: ev.clientX, y: ev.clientY, moved: false };
});
window.addEventListener('pointermove', ev => {
  if (palEdge && App.mode === 'connect') {
    const gh = $('#ghost');
    if (!palEdge.moved && Math.hypot(ev.clientX - palEdge.x, ev.clientY - palEdge.y) > 5) {
      palEdge.moved = true; gh.innerHTML = iconEdge(App.connectKind) + '<span>auf das Start-Element ziehen</span>'; gh.style.display = 'flex';
    }
    if (palEdge.moved) { gh.style.left = (ev.clientX + 10) + 'px'; gh.style.top = (ev.clientY + 10) + 'px'; }
    return;
  }
  if (!palDrag) return;
  if (!palDrag.moved && Math.hypot(ev.clientX - palDrag.x, ev.clientY - palDrag.y) > 5) {
    palDrag.moved = true;
    const gh = $('#ghost'); gh.innerHTML = iconNode(palDrag.kind) + '<span>' + esc(nkName(palDrag.kind, App.diagType)) + '</span>'; gh.style.display = 'flex';
  }
  if (palDrag.moved) { const gh = $('#ghost'); gh.style.left = (ev.clientX + 10) + 'px'; gh.style.top = (ev.clientY + 10) + 'px'; }
});
window.addEventListener('pointerup', ev => {
  if (palEdge) {
    const pe = palEdge; palEdge = null;
    $('#ghost').style.display = 'none';
    if (pe.moved && App.mode === 'connect') {
      const n = resolveTarget(nodeAtClient(ev.clientX, ev.clientY));
      if (n && canLink(n)) { App.connectFrom = { id: n.id, y: svgPt(ev).y }; render(); updateStatus(); }
    }
    return;
  }
  if (!palDrag) return;
  const d = palDrag; palDrag = null; $('#ghost').style.display = 'none';
  if (!d.moved) { const c = viewCenter(); addNode(d.kind, c.x, c.y, true); return; }
  const r = wrap.getBoundingClientRect();
  if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
    const p = svgPt(ev); addNode(d.kind, p.x, p.y, false);
  }
});

/* ---------- Statuszeile ---------- */
/* Welches Element ist Start, welches Ziel? (für Anfänger: vom Teil zum Ganzen usw.) */
function verbindRollen(k) {
  const t = D && D.type;
  if (k === 'agg' || k === 'comp') return ['vom Teil', 'zum Ganzen', 'das Ganze', 'Die Raute erscheint am Ganzen.'];
  if (k === 'gen') return t === 'class' ? ['von der Unterklasse', 'zur Oberklasse', 'die Oberklasse', 'Das Dreieck zeigt auf die Oberklasse.'] : ['vom speziellen Element', 'zum allgemeinen Element', 'das allgemeine Element', 'Das Dreieck zeigt auf das allgemeine Element.'];
  if (k === 'real') return ['von der Klasse', 'zur Schnittstelle', 'die Schnittstelle', 'Das Dreieck zeigt auf die Schnittstelle.'];
  if (k === 'include') return ['vom Basis-Anwendungsfall', 'zum eingebundenen Anwendungsfall', 'den eingebundenen Anwendungsfall', 'Der Pfeil zeigt auf den eingebundenen Fall.'];
  if (k === 'extend') return ['vom Erweiterungsfall', 'zum Basis-Anwendungsfall', 'den Basis-Anwendungsfall', 'Der Pfeil zeigt auf den Basisfall.'];
  if (k === 'dep') return ['vom abhängigen Element', 'zum benutzten Element', 'das benutzte Element', 'Die Pfeilspitze zeigt auf das benutzte Element.'];
  if (k === 'dirassoc') return ['von der kennenden Klasse', 'zur gekannten Klasse', 'die gekannte Klasse', 'Die Pfeilspitze zeigt in Navigationsrichtung.'];
  if (k === 'aclink') return ['von der Assoziationsklasse', 'zur Assoziationslinie', 'die Assoziationslinie', ''];
  if (t === 'sequence') return ['vom Sender', 'zum Empfänger', 'den Empfänger', ''];
  return ['vom Start-Element', 'zum Ziel-Element', 'das Ziel-Element', ''];
}
function updateStatus(msg) {
  const st = $('#status');
  $('#btnSelectMode').classList.toggle('on', App.mode === 'select');
  if (msg) { st.className = ''; st.textContent = msg; return; }
  if (App.mode === 'connect') {
    st.className = 'connect';
    const r = verbindRollen(App.connectKind);
    st.title = r[3];
    st.innerHTML = '<b>' + esc(EK[App.connectKind].name) + ':</b> ' + (App.connectFrom ? 'Jetzt ' + esc(r[2]) + ' anklicken.' : 'Mit gedrückter Maustaste ' + esc(r[0]) + ' ' + esc(r[1]) + ' ziehen (oder beide nacheinander anklicken).') + (r[3] ? ' ' + esc(r[3]) : '') +
      ' <button class="btn" id="btnEndConnect">Fertig (Esc)</button>';
    $('#btnEndConnect').onclick = endConnectMode;
    return;
  }
  st.className = '';
  st.textContent = App.diagType ? 'Doppelklick = Text bearbeiten · Ziehen = verschieben · Freie Fläche ziehen = Ansicht verschieben · Strg+Mausrad = vergrößern/verkleinern' : '';
}

/* ---------- Eigenschaften rechts ---------- */
function pfield(label, f, val, o = {}) {
  if (o.area) return `<label class="pf"><span>${label}</span><textarea data-f="${f}" placeholder="${esc(o.ph || '')}" rows="${o.rows || 3}">${esc(val)}</textarea>${o.help ? `<small>${o.help}</small>` : ''}</label>`;
  return `<label class="pf"><span>${label}</span><input type="text" data-f="${f}" value="${esc(val)}" placeholder="${esc(o.ph || '')}"${o.list ? ` list="${o.list}"` : ''}>${o.help ? `<small>${o.help}</small>` : ''}</label>`;
}
function renderProps() {
  const el = $('#props');
  if (!App.diagType) { el.innerHTML = '<div class="ptitle">Eigenschaften</div><p class="pdesc">Wähle zuerst die passende Diagrammart.</p>'; return; }
  const s = App.sel, type = D.type;
  let h = '';
  if (s && s.node && byId(s.node)) {
    const n = byId(s.node);
    h += `<div class="ptitle">${esc(nkName(n.kind, type))}</div><p class="pdesc">${esc(nkDesc(n.kind, type))}</p>`;
    switch (n.kind) {
      case 'class':
        h += pfield('Klassenname', 'text', n.text, { ph: 'z. B. Kunde' });
        h += pfield('Stereotyp (optional)', 'stereo', n.stereo || '', { ph: 'z. B. interface', help: 'Wird als «interface» über dem Namen angezeigt.' });
        h += `<label class="pcheck"><input type="checkbox" data-f="abstract"${n.abstract ? ' checked' : ''}> abstrakte Klasse (Name kursiv)</label>`;
        h += pfield('Attribute (eine Zeile pro Attribut)', 'attrs', n.attrs || '', { area: true, rows: 4, ph: '- name: String\n- alter: int', help: 'Sichtbarkeit: - privat, + öffentlich, # geschützt' });
        h += pfield('Methoden (eine Zeile pro Methode)', 'ops', n.ops || '', { area: true, rows: 3, ph: '+ berechnePreis(): double' });
        break;
      case 'state':
        h += pfield('Name des Zustands', 'text', n.text, { ph: 'z. B. Bezahlt' });
        h += pfield('Interne Aktivitäten (optional)', 'acts', n.acts || '', { area: true, rows: 3, ph: 'entry / …\ndo / …\nexit / …', help: 'entry = beim Betreten, do = solange im Zustand, exit = beim Verlassen' });
        break;
      case 'fragment':
        h += `<label class="pf"><span>Operator</span><select data-f="op">${['alt', 'opt', 'loop', 'par', 'break', 'ref', 'critical', 'neg', 'seq', 'strict', 'ignore', 'consider', 'assert'].map(o => `<option${n.op === o ? ' selected' : ''}>${o}</option>`).join('')}</select><small>alt = entweder/oder · opt = optional · loop = Schleife · par = parallel · break = Abbruch · ref = Verweis auf anderes Diagramm · critical = darf nicht unterbrochen werden</small></label>`;
        h += pfield(n.op === 'ref' ? 'Name des verwiesenen Diagramms' : 'Bedingung (oben)', 'g1', n.g1 || '', { ph: n.op === 'ref' ? 'z. B. Anmelden' : n.op === 'loop' ? '[für jeden Artikel]  oder  loop(1,3)' : '[Bedingung]' });
        if (n.op === 'alt' || n.op === 'par') {
          h += pfield('Bedingung (unterer Teil)', 'g2', n.g2 || '', { ph: '[else]' });
          h += `<label class="pf"><span>Position der Trennlinie</span><input type="range" min="0.1" max="0.9" step="0.02" data-f="split" value="${n.split ?? 0.5}"></label>`;
        }
        break;
      case 'start': case 'end': case 'bar': case 'activation': case 'flowfinal': case 'history': case 'deephistory': case 'junction': case 'terminate': case 'destroy': break;
      case 'usecase':
        h += pfield('Name des Anwendungsfalls', 'text', n.text, { ph: 'z. B. Buch ausleihen' });
        h += pfield('Erweiterungspunkte (optional)', 'ext', n.ext || '', { area: true, rows: 2, ph: 'z. B. Gutschein', help: 'Stellen, an denen ein «extend»-Anwendungsfall eingreifen kann. Erscheinen unter „extension points“.' });
        break;
      case 'entrypoint': case 'exitpoint': h += pfield('Name (optional)', 'text', n.text, {}); break;
      case 'lifeline': h += pfield('Name', 'text', n.text, { ph: ':Klasse oder name:Klasse' }); break;
      case 'decision': case 'merge': h += pfield('Text (optional)', 'text', n.text, { ph: 'z. B. PIN korrekt?' }); break;
      default: h += pfield('Text', 'text', n.text, { area: n.kind === 'note' || n.kind === 'action', rows: 2 });
    }
    if (n.kind === 'activation') h += `<div class="pinfo">${n.on && byId(n.on) ? 'Liegt auf der Lebenslinie ' + esc(q(byId(n.on).text)) + '.' : 'Liegt auf keiner Lebenslinie – ziehe den Balken auf eine Lebenslinie.'}</div>`;
    h += '<div class="pbtns">';
    if (canLink(n)) h += `<button class="btn small" id="pLink">${ic('arrow')} Verbindung von hier</button>`;
    h += `<button class="btn small" id="pDel">${ic('x')} Löschen</button></div>`;
    el.innerHTML = h;
    bindFields(n);
    if ($('#pLink')) $('#pLink').onclick = () => startConnectMode(currentEdgeKind(), n);
    $('#pDel').onclick = deleteSelection;
    return;
  }
  if (s && s.edge && edgeById(s.edge)) {
    const e = edgeById(s.edge), a = byId(e.from), b = e.kind === 'aclink' ? null : byId(e.to);
    const nm = n => n ? (n.text && n.text.trim() ? n.text : nkName(n.kind, type)) : '?';
    h += `<div class="ptitle">${esc(EK[e.kind].name)}</div><p class="pdesc">${esc(ekDesc(e.kind, type))}</p>`;
    h += e.kind === 'aclink' ? `<div class="pinfo">Klasse <b>${esc(q(nm(a)))}</b> ist Assoziationsklasse.</div>` : `<div class="pinfo">Von <b>${esc(q(nm(a)))}</b><br>nach <b>${esc(q(nm(b)))}</b></div>`;
    const kinds = allEdges(type).filter(k => (k === 'aclink') === (e.kind === 'aclink') && (k === 'noteLink') === (e.kind === 'noteLink'));
    if (kinds.length > 1) h += `<label class="pf"><span>Art der Verbindung</span><select data-f="kind">${kinds.map(k => `<option value="${k}"${e.kind === k ? ' selected' : ''}>${esc(EK[k].name)}</option>`).join('')}</select></label>`;
    const ph = { flow: '[ja]  oder  [PIN korrekt]', transition: 'Ereignis [Bedingung] / Aktion', sync: 'methode(parameter)', async: 'nachricht()', ret: 'rückgabewert', assoc: 'z. B. bestellt', include: '', extend: 'optional: Bedingung' }[e.kind] || '';
    const help = { flow: 'Nach einer Entscheidung: Bedingung in eckigen Klammern.', transition: 'Beispiel: Münze einwerfen [Guthaben ≥ Preis] / Getränk ausgeben', sync: 'Beispiel: pruefePIN(pin)' }[e.kind] || '';
    h += pfield(EK[e.kind].msg ? 'Nachricht (Beschriftung)' : 'Beschriftung', 'label', e.label || '', { ph, help });
    if (EK[e.kind].mult && type === 'class') {
      h += pfield(`Multiplizität bei ${q(nm(a))} (Start)`, 'sm', e.sm || '', { ph: 'z. B. 1', list: 'multList' });
      h += pfield(`Multiplizität bei ${q(nm(b))} (Ziel)`, 'tm', e.tm || '', { ph: 'z. B. 0..*', list: 'multList', help: 'Die Zahl steht bei der Klasse, deren Anzahl sie angibt.' });
      h += pfield(`Rollenname bei ${q(nm(a))} (optional)`, 'sr', e.sr || '', { ph: 'z. B. kaeufer' });
      h += pfield(`Rollenname bei ${q(nm(b))} (optional)`, 'tr', e.tr || '', { ph: 'z. B. bestellungen' });
      h += '<datalist id="multList"><option>1</option><option>0..1</option><option>*</option><option>0..*</option><option>1..*</option></datalist>';
    }
    if (freierPfeil(e)) h += `<label class="pf"><span>Linienführung</span><select id="pOrth"><option value="">gerade (schräg erlaubt)</option><option value="1"${e.orth ? ' selected' : ''}>rechtwinklig (nur waagerecht/senkrecht)</option></select></label>`;
    h += '<div class="pbtns">';
    if (e.kind !== 'aclink' && e.kind !== 'noteLink') h += `<button class="btn small" id="pRev">${ic('swap')} Richtung umkehren</button>`;
    if (EK[e.kind].msg) h += `<button class="btn small" id="pUp">${ic('chev-up')} früher</button><button class="btn small" id="pDown">${ic('chev-down')} später</button>`;
    else if (e.pts && e.pts.length) h += `<button class="btn small" id="pStraight">Knicke entfernen</button>`;
    if (e.fa || e.ta) h += `<button class="btn small" id="pAnker" title="Der Pfeil sucht sich den Andockpunkt am Rand wieder selbst">Andockpunkte automatisch</button>`;
    if (e.off && Object.values(e.off).some(o => o && (o.x || o.y))) h += `<button class="btn small" id="pLabReset" title="Verschobene Beschriftungen wieder an ihren Standardplatz setzen">Beschriftung zurücksetzen</button>`;
    h += `<button class="btn small" id="pDel">${ic('x')} Löschen</button></div>`;
    if (!EK[e.kind].msg) h += `<div class="pdesc" style="margin-top:10px"><b>So bearbeitest du den Pfeil:</b><ul class="plist">
      <li>Pfeil ziehen = Knick einfügen, Knick ziehen = verschieben (rastet waagerecht/senkrecht ein), Doppelklick auf Knick = entfernen</li>
      <li>Runden Endpunkt ziehen: auf ein anderes Element = umhängen, an eine Stelle am Rand = dort andocken (die blauen Punkte an den Seitenmitten rasten ein). Doppelklick auf den Endpunkt = wieder automatisch</li>
      <li>Beschriftung oder Multiplizität anfassen und ziehen = verschieben</li></ul></div>`;
    else h += `<p class="pdesc" style="margin-top:10px">Tipp: Ziehe die Nachricht am blauen Quadrat nach oben oder unten, um die Reihenfolge zu ändern. Die Beschriftung kannst du anfassen und verschieben.</p>`;
    el.innerHTML = h;
    bindFields(e);
    if ($('#pRev')) $('#pRev').onclick = () => reverseEdge(e);
    if ($('#pUp')) { $('#pUp').onclick = () => moveMsg(e, -1); $('#pDown').onclick = () => moveMsg(e, 1); }
    if ($('#pStraight')) $('#pStraight').onclick = () => { pushUndo(); e.pts = []; render(); renderProps(); persistSoon(); };
    if ($('#pOrth')) $('#pOrth').onchange = ev => { pushUndo(); if (ev.target.value) e.orth = true; else delete e.orth; render(); renderProps(); persistSoon(); };
    if ($('#pAnker')) $('#pAnker').onclick = () => { pushUndo(); delete e.fa; delete e.ta; render(); renderProps(); persistSoon(); };
    if ($('#pLabReset')) $('#pLabReset').onclick = () => { pushUndo(); delete e.off; render(); renderProps(); persistSoon(); };
    $('#pDel').onclick = deleteSelection;
    return;
  }
  // nichts ausgewählt
  const T = TYPES[type];
  // Blauer Kasten = Knopf: Erklärung darunter auf- und zuklappen (Zustand bleibt gespeichert)
  const erklZu = !!LS.get('erklZu');
  h += `<button type="button" class="palType paneHead erklKnopf" id="pErkl" aria-expanded="${!erklZu}" title="${erklZu ? 'Erklärung aufklappen' : 'Erklärung zuklappen'}">${esc(T.name)} ${ic(erklZu ? 'chev-down' : 'chev-up')}</button>`;
  h += `<div class="erkl"${erklZu ? ' hidden' : ''}><p class="pdesc">${esc(T.what)}</p>`;
  h += `<div class="ptitle" style="font-size:13px">Merksätze</div><ul class="plist">${T.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  h += `<div class="ptitle" style="font-size:13px">Bedienung</div><ul class="plist">
    <li>Element anklicken = auswählen, hier bearbeiten</li>
    <li><span class="kbd">Doppelklick</span> = Text direkt ändern</li>
    <li><span class="kbd">Entf</span> = löschen</li>
    <li><span class="kbd">Strg</span>+<span class="kbd">Z</span> = rückgängig</li>
    <li><span class="kbd">Esc</span> = Verbinden beenden</li>
    <li>Pfeiltasten = Element fein verschieben</li></ul>`;
  h += `<p class="pdesc">Deine Zeichnung wird automatisch in diesem Browser gespeichert.</p></div>`;
  el.innerHTML = h;
  $('#pErkl').onclick = () => { LS.set('erklZu', !erklZu); renderProps(); };
}
function bindFields(obj) {
  $('#props').querySelectorAll('[data-f]').forEach(inp => {
    const f = inp.dataset.f;
    inp.addEventListener('focus', beginEdit);
    const apply = () => {
      if (!App.pendingSnap) beginEdit();
      markEdit();
      if (inp.type === 'checkbox') obj[f] = inp.checked;
      else if (inp.type === 'range') obj[f] = parseFloat(inp.value);
      else obj[f] = inp.value;
      if (f === 'kind') { if (EK[obj.kind].mult) { obj.sm = obj.sm || ''; obj.tm = obj.tm || ''; } if (EK[obj.kind].msg && obj.y == null) obj.y = 200; App.edgeKind[D.type] = obj.kind; }
      render(); persistSoon();
      if (f === 'kind' || f === 'op' || inp.type === 'checkbox') renderProps();
    };
    inp.addEventListener(inp.tagName === 'SELECT' || inp.type === 'checkbox' ? 'change' : 'input', apply);
  });
}

/* ---------- Kleine Helfer für Meldungen ---------- */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
}
window.addEventListener('error', ev => toast('Programmfehler: ' + ev.message));
