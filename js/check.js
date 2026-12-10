/* =====================================================================
   Musterlösung aufbauen + Kontrolle der Zeichnung
   ===================================================================== */
function norm(s) {
  return String(s ?? '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
function kwHit(text, kw) {
  const h = norm(text), k = norm(kw);
  if (!h || !k) return 0;
  if (k.length <= 3) return new RegExp('(^| )' + k + '( |$)').test(h) ? k.length : 0;
  return (h.includes(k) || h.replace(/ /g, '').includes(k.replace(/ /g, ''))) ? k.length : 0;
}
function kwScore(text, kws, sum) { let b = 0; for (const k of kws || []) { const h = kwHit(text, k); b = sum ? b + h : Math.max(b, h); } return b; }
const NEGW = ['nicht', 'kein', 'nein', 'falsch', 'ungueltig', 'sonst', 'else', 'no', 'not', 'false', 'fehl'];
const isNegGroup = g => g.some(k => NEGW.some(w => norm(k).includes(w)));
function groupHit(label, g, polarity) {
  if (polarity && isNegGroup(g)) g = g.concat(['sonst', 'else', 'andernfalls']);
  if (!kwScore(label, g)) return false;
  if (polarity && !isNegGroup(g) && kwScore(label, NEGW)) return false;
  return true;
}
function memberName(line) {
  let s = String(line).replace(/^[\s+\-#~]+/, '');
  const paren = s.indexOf('(');
  if (paren >= 0) return s.slice(0, paren).trim() + '()';
  return s.split(':')[0].trim();
}
function normMult(m) {
  let s = String(m ?? '').toLowerCase().replace(/\s+/g, '').replace(/…|\.{3}/g, '..');
  if (/^[0-9.*n]+$/.test(s)) s = s.replace(/n/g, '*');
  if (s === '*' || s === '0..*') return '0..*';
  if (s === '1..1') return '1';
  return s;
}

/* ---------- Musterlösung aus den Aufgabendaten erzeugen ---------- */
const GRID = {
  activity: { x0: 120, y0: 50, gx: 200, gy: 85 },
  state: { x0: 110, y0: 80, gx: 210, gy: 120 },
  usecase: { x0: 100, y0: 60, gx: 200, gy: 95 },
  class: { x0: 150, y0: 40, gx: 290, gy: 230 },
};
function buildSolution(t) {
  if (t._sol) return t._sol;
  const dg = { type: t.type, nodes: [], edges: [], seq: 1000 };
  const nk = a => (a || []).map(norm).filter(Boolean);
  if (t.type === 'activity' || t.type === 'state' || t.type === 'usecase') {
    const G = GRID[t.type], P = (c, r) => ({ x: G.x0 + c * G.gx, y: G.y0 + r * G.gy });
    for (const [id, kind, c, r, text = '', kw = [], ex = {}] of t.nodes) {
      const K = NK[kind], n = { id, kind, text, w: ex.w || K.w, h: ex.h || K.h, meta: { kw: nk(kw) } };
      if (ex.box) [n.x, n.y, n.w, n.h] = ex.box;
      else { const p = P(c, r); n.x = Math.round(p.x - n.w / 2); n.y = Math.round(p.y - n.h / 2); }
      if (kind === 'state') n.acts = ex.acts || '';
      dg.nodes.push(n);
    }
    const defK = { activity: 'flow', state: 'transition', usecase: 'assoc' }[t.type];
    t.edges.forEach(([from, to, label = '', ex = {}], i) => dg.edges.push({
      id: 'e' + i, kind: ex.k || defK, from, to, label, pts: (ex.pts || []).map(([c, r]) => P(c, r)),
      meta: { lk: (ex.lk || []).map(nk), opt: !!ex.opt }
    }));
  } else if (t.type === 'class') {
    const G = GRID.class;
    for (const [id, c, r, name, kw, attrs = [], ops = [], ex = {}] of t.classes) {
      const n = { id, kind: 'class', text: name, attrs: attrs.join('\n'), ops: ops.join('\n'), stereo: ex.stereo || '', abstract: !!ex.abstract, w: 170, h: 60,
        meta: { kw: nk(kw), ak: (ex.ak || []).map(nk), ok: (ex.ok || []).map(nk), akl: attrs.map(memberName), okl: ops.map(memberName), abstract: !!ex.abstract } };
      const L = classLayout(n); n.x = Math.round(G.x0 + c * G.gx - L.w / 2); n.y = Math.round(G.y0 + r * G.gy);
      dg.nodes.push(n);
    }
    t.rels.forEach(([from, to, kind, ex = {}], i) => dg.edges.push({ id: 'r' + i, kind, from, to, label: ex.label || '', sm: ex.sm || '', tm: ex.tm || '', pts: [], meta: { alt: ex.alt || [], opt: !!ex.opt } }));
  } else if (t.type === 'sequence') {
    const LX = c => 120 + c * 230, Y0 = 135, DY = 50, msgs = t.msgs, bottom = Y0 + msgs.length * DY + 30;
    const col = {};
    for (const [id, kind, c, text, kw] of t.lifelines) {
      const w = kind === 'lifeline' ? 150 : 90; col[id] = c;
      dg.nodes.push({ id, kind, text, x: LX(c) - w / 2, y: 30, w, h: bottom - 30, meta: { kw: nk(kw) } });
    }
    msgs.forEach(([from, to, kind, label, ex = {}], i) => dg.edges.push({ id: 'm' + i, kind, from, to, label, y: Y0 + i * DY, meta: { kw: nk(ex.kw), alt: ex.alt || [] } }));
    msgs.forEach(([from, to, kind], i) => {
      if (kind === 'ret' || from === to) return;
      const ll = nodeOf(dg, to); if (!ll || ll.kind === 'lifelineActor') return;
      let end = null;
      if (kind === 'sync') {
        for (let j = i + 1; j < msgs.length; j++) { const m = msgs[j]; if (m[0] === from && m[1] === to && m[2] !== 'ret') break; if (m[2] === 'ret' && m[0] === to && m[1] === from) end = j; }
      } else { for (let j = i + 1; j < msgs.length; j++) if (msgs[j][0] === to) { end = j; break; } }
      const y1 = Y0 + i * DY, y2 = end != null ? Y0 + end * DY : y1 + 30;
      dg.nodes.push({ id: 'act' + i, kind: 'activation', x: LX(col[to]) - 8, y: y1 - 5, w: 16, h: y2 - y1 + 10, on: to, meta: {} });
    });
    (t.frags || []).forEach((f, k) => {
      const ids = new Set(); for (let i = f.from; i <= f.to; i++) { ids.add(msgs[i][0]); ids.add(msgs[i][1]); }
      const xs = [...ids].map(id => LX(col[id]));
      const x = Math.min(...xs) - 75, x2 = Math.max(...xs) + 75, y = Y0 + f.from * DY - 40, y2 = Y0 + f.to * DY + 22;
      const sy = Y0 + (f.split - 0.5) * DY;
      dg.nodes.push({ id: 'frag' + k, kind: 'fragment', op: f.op, g1: f.g1, g2: f.g2, x, y, w: x2 - x, h: y2 - y, split: (sy - y) / (y2 - y), meta: { ops: f.ops, covers: [f.from, f.to] } });
    });
  }
  t._sol = dg;
  return dg;
}

/* ---------- Gemeinsame Helfer ---------- */
function newRes() { return { items: [], wrong: [], tips: [], marks: {} }; }
const MRANK = { ok: 1, warn: 2, bad: 3 };
function mark(R, ids, m) { for (const id of ids || []) if (!R.marks[id] || MRANK[m] > MRANK[R.marks[id]]) R.marks[id] = m; }
/* extra: { fehlt: true } = Element fehlt ganz · { folge: true } = Folgefehler, weil ein Element fehlt (wird zunächst ausgeblendet) */
function add(R, st, text, ids, extra) { R.items.push(Object.assign({ st, text, ids: ids || [] }, extra)); }
function tip(R, text, ids) { if (!R.tips.some(t => t.text === text)) R.tips.push({ text, ids: ids || [] }); }
/* Ordnet Elemente der Musterlösung den Elementen der Zeichnung über Stichwörter zu */
function assign(sNodes, uNodes, textOf, compat) {
  const pairs = [];
  for (const s of sNodes) for (const u of uNodes) {
    if (compat && !compat(s, u)) continue;
    const sc = kwScore(textOf(u), s.meta.kw, s.meta.kwSum); if (sc > 0) pairs.push([sc, s, u]);
  }
  pairs.sort((a, b) => b[0] - a[0]);
  const s2u = new Map(), u2s = new Map();
  for (const [, s, u] of pairs) { if (s2u.has(s.id) || u2s.has(u.id)) continue; s2u.set(s.id, u.id); u2s.set(u.id, s.id); }
  return { s2u, u2s };
}
function degrees(dg) {
  const d = {}; dg.nodes.forEach(n => d[n.id] = { in: 0, out: 0 });
  dg.edges.forEach(e => { if (d[e.from]) d[e.from].out++; if (d[e.to]) d[e.to].in++; });
  return d;
}

/* =====================================================================
   Aktivitäts- und Zustandsdiagramm
   Verbindungen werden "durch" Rauten und Balken hindurch verglichen.
   Dadurch ist es egal, ob z. B. eine Zusammenführung gezeichnet wird.
   ===================================================================== */
const CONTROL = ['decision', 'merge', 'bar', 'junction'];
const FIXED_ANCHOR = { start: 'START', end: 'END', flowfinal: 'FEND', terminate: 'TERM', history: 'HIST', deephistory: 'DHIST' };
const ANCHOR_NAME = { FEND: 'Ablaufende (Kreis mit X)', TERM: 'Beendigung (X)', HIST: 'Historie (H)', DHIST: 'tiefe Historie (H*)' };
const LAB_KINDS = { activity: ['action', 'objnode', 'sendsig', 'acceptev', 'timeev'], state: ['state', 'compstate', 'entrypoint', 'exitpoint'] };
const LAB_GROUP = k => (k === 'state' || k === 'compstate') ? 'state' : k;
function relations(dg, anchorOf, deg) {
  const out = [], outE = {};
  dg.edges.forEach(e => (outE[e.from] = outE[e.from] || []).push(e));
  for (const n of dg.nodes) {
    const a = anchorOf(n); if (a == null || a === '#') continue;
    const walk = (e, labels, eids, f, visited) => {
      if (out.length > 3000) return;
      const tn = nodeOf(dg, e.to); if (!tn) return;
      const ta = anchorOf(tn); if (ta == null) return;
      const L = e.label && String(e.label).trim() ? labels.concat([e.label]) : labels, E = eids.concat([e.id]);
      if (ta !== '#') { out.push({ from: a, to: ta, labels: L, edges: E, ...f }); return; }
      if (visited.has(tn.id) || E.length > 40) return;
      const v = new Set(visited); v.add(tn.id);
      const dd = deg[tn.id] || { in: 0, out: 0 };
      const nf = {
        viaDec: f.viaDec || ((tn.kind === 'decision' || tn.kind === 'merge') && dd.out >= 2),
        viaFork: f.viaFork || (tn.kind === 'bar' && dd.out >= 2),
        viaJoin: f.viaJoin || (tn.kind === 'bar' && dd.in >= 2),
      };
      for (const e2 of (outE[tn.id] || [])) walk(e2, L, E, nf, v);
    };
    for (const e of (outE[n.id] || [])) walk(e, [], [], { viaDec: false, viaFork: false, viaJoin: false }, new Set());
  }
  return out;
}
function checkFlow(U, Sd, t) {
  const R = newRes(), isAct = U.type === 'activity';
  const LABS = LAB_KINDS[U.type], word = isAct ? 'Aktion' : 'Zustand', arrow = isAct ? 'Ablaufpfeil' : 'Übergang';
  const isLab = n => LABS.includes(n.kind);
  const sLab = Sd.nodes.filter(isLab), uLab = U.nodes.filter(isLab);
  const { s2u, u2s } = assign(sLab, uLab, n => n.text, (a, b) => LAB_GROUP(a.kind) === LAB_GROUP(b.kind));
  const kindWord = n => nkName(n.kind, U.type);
  const sN = id => nodeOf(Sd, id), uN = id => nodeOf(U, id), sE = id => edgeOf(Sd, id);
  const nm = k => k === 'START' ? (isAct ? 'Startpunkt' : 'Startzustand') : k === 'END' ? (isAct ? 'Endpunkt' : 'Endzustand') : ANCHOR_NAME[k] ? ANCHOR_NAME[k] :
    k.startsWith('U:') ? q(uN(k.slice(2)).text) : s2u.has(k) ? q(uN(s2u.get(k)).text) : q(sN(k).text);

  const uStarts = U.nodes.filter(n => n.kind === 'start'), uEnds = U.nodes.filter(n => n.kind === 'end');
  if (Sd.nodes.some(n => n.kind === 'start')) {
    add(R, uStarts.length ? 'ok' : 'bad', uStarts.length ? `${nm('START')} ist vorhanden.` : `Es fehlt der ${nm('START')} (schwarzer Punkt).`, uStarts.map(n => n.id));
    mark(R, uStarts.map(n => n.id), 'ok');
  }
  if (uStarts.length > 1) tip(R, 'Du hast mehrere Startpunkte. Normalerweise gibt es genau einen.', uStarts.map(n => n.id));
  if (Sd.nodes.some(n => n.kind === 'end')) {
    add(R, uEnds.length ? 'ok' : 'bad', uEnds.length ? `${nm('END')} ist vorhanden.` : `Es fehlt ein ${nm('END')} (Kreis mit schwarzem Punkt).`, uEnds.map(n => n.id));
    mark(R, uEnds.map(n => n.id), 'ok');
  } else if (uEnds.length) tip(R, 'In dieser Aufgabe ist kein Endzustand nötig. ' + (t.noEndWhy || ''), uEnds.map(n => n.id));

  for (const sn of sLab) {
    const u = s2u.get(sn.id);
    if (u) {
      const uk = uN(u).kind;
      if (uk !== sn.kind && !(LAB_GROUP(uk) === 'state' && LAB_GROUP(sn.kind) === 'state')) add(R, 'part', `${q(uN(u).text)} ist vorhanden, sollte aber als ${kindWord(sn)} gezeichnet werden.`, [u]);
      else add(R, 'ok', `${kindWord(uN(u))} ${q(uN(u).text)} ist vorhanden.`, [u]);
      mark(R, [u], 'ok');
    }
    else add(R, 'bad', `Es fehlt: ${kindWord(sn)} ${q(sn.text)}`, [], { fehlt: true });
  }
  for (const [kind, key] of Object.entries(FIXED_ANCHOR)) {
    if (kind === 'start' || kind === 'end') continue;
    const has = U.nodes.filter(n => n.kind === kind);
    if (Sd.nodes.some(n => n.kind === kind)) add(R, has.length ? 'ok' : 'bad', has.length ? `${ANCHOR_NAME[key]} ist vorhanden.` : `Es fehlt: ${ANCHOR_NAME[key]}.`, has.map(n => n.id));
  }

  const anchorS = n => FIXED_ANCHOR[n.kind] || (isLab(n) ? n.id : CONTROL.includes(n.kind) ? '#' : null);
  const anchorU = n => FIXED_ANCHOR[n.kind] || (isLab(n) ? (u2s.get(n.id) || 'U:' + n.id) : CONTROL.includes(n.kind) ? '#' : null);
  const relS = relations(Sd, anchorS, degrees(Sd)), relU = relations(U, anchorU, degrees(U));
  const expected = [], seen = new Set();
  for (const r of relS) { const k = r.from + '>' + r.to; if (!seen.has(k)) { seen.add(k); expected.push(r); } }
  const fixedKind = k => Object.keys(FIXED_ANCHOR).find(x => FIXED_ANCHOR[x] === k);
  const hasU = k => fixedKind(k) ? U.nodes.some(n => n.kind === fixedKind(k)) : s2u.has(k);
  const okEdges = new Set(), reversed = new Set();
  for (const r of expected) {
    const groups = r.edges.flatMap(id => sE(id).meta.lk || []);
    const sample = r.edges.map(id => sE(id).label).filter(Boolean).join(' ');
    const cands = relU.filter(u => u.from === r.from && u.to === r.to);
    if (!cands.length) {
      if (!hasU(r.from) || !hasU(r.to)) { add(R, 'bad', `Verbindung ${nm(r.from)} → ${nm(r.to)} fehlt.`, [], { folge: true }); continue; }
      const rev = relU.find(u => u.from === r.to && u.to === r.from);
      if (rev && r.from !== r.to) {
        reversed.add(rev.from + '>' + rev.to);
        add(R, 'bad', `Der Pfeil zwischen ${nm(r.from)} und ${nm(r.to)} zeigt in die falsche Richtung. Richtig: von ${nm(r.from)} nach ${nm(r.to)}. (Rechts: „Richtung umkehren“)`, rev.edges);
        mark(R, rev.edges, 'bad'); continue;
      }
      const via = isAct && (r.viaDec || r.viaFork || r.viaJoin) ? ' (über eine Raute bzw. einen Balken)' : '';
      add(R, 'bad', `Es fehlt ein ${arrow} von ${nm(r.from)} nach ${nm(r.to)}${via}${r.from === r.to ? ' – also ein Pfeil, der zum selben Element zurückführt' : ''}.`);
      continue;
    }
    let best = null, bestSc = -1;
    for (const c of cands) {
      // Jede erwartete Bedingung muss in EINER Beschriftung des Weges stehen (bei zwei Rauten hintereinander
      // darf ein „nein“ aus der ersten Bedingung die zweite nicht ungültig machen)
      const lOk = groups.every(g => c.labels.some(l => groupHit(l, g, isAct))), dOk = !r.viaDec || c.viaDec, fOk = !r.viaFork || c.viaFork, jOk = !r.viaJoin || c.viaJoin;
      const sc = (lOk ? 4 : 0) + (dOk ? 2 : 0) + (fOk ? 1 : 0) + (jOk ? 1 : 0);
      if (sc > bestSc) { bestSc = sc; best = { c, lOk, dOk, fOk, jOk }; }
    }
    const probs = [];
    if (!best.lOk) probs.push(`die Beschriftung fehlt oder passt nicht (erwartet ähnlich wie ${q(sample)})`);
    if (!best.dOk) probs.push('hier fehlt eine Entscheidung (Raute), von der mehrere Wege abgehen');
    if (!best.fOk) probs.push('hier fehlt eine Gabelung (schwarzer Balken), weil die Schritte parallel laufen');
    if (!best.jOk) probs.push('hier fehlt eine Vereinigung (schwarzer Balken), die auf alle parallelen Schritte wartet');
    const userLab = best.c.labels.join(' ');
    if (!probs.length) {
      add(R, 'ok', `${nm(r.from)} → ${nm(r.to)}${userLab ? ' mit ' + q(userLab) : ''} ist richtig verbunden.`, best.c.edges);
      best.c.edges.forEach(id => okEdges.add(id));
    } else {
      add(R, 'part', `${nm(r.from)} → ${nm(r.to)}: ${probs.join('; ')}.`, best.c.edges);
      mark(R, best.c.edges, 'warn');
    }
  }
  mark(R, [...okEdges], 'ok');
  const expKeys = new Set(expected.map(r => r.from + '>' + r.to)), reported = new Set();
  for (const u of relU) {
    if (u.from.startsWith('U:') || u.to.startsWith('U:')) continue;
    const k = u.from + '>' + u.to;
    if (expKeys.has(k) || reported.has(k) || reversed.has(k)) continue;
    reported.add(k);
    R.wrong.push({ text: `Diese Verbindung passt nicht zur Aufgabe: ${nm(u.from)} → ${nm(u.to)}.`, ids: u.edges });
    mark(R, u.edges.filter(id => !okEdges.has(id)), 'bad');
  }
  checkContainment(R, U, Sd, isAct ? 'partition' : 'compstate', s2u, isAct ? 'Aktivitätsbereich' : 'zusammengesetzten Zustand');
  for (const u of uLab) if (!u2s.has(u.id)) {
    tip(R, `${q(u.text || '(leer)')} konnte keinem Teil der Aufgabe zugeordnet werden. Prüfe die Beschriftung – oder ob dieses Element überhaupt nötig ist.`, [u.id]);
    mark(R, [u.id], 'warn');
  }
  // Aufbau-Tipps
  const outs = id => U.edges.filter(e => e.from === id), ins = id => U.edges.filter(e => e.to === id);
  if (isAct) {
    for (const n of U.nodes.filter(n => n.kind === 'decision' || n.kind === 'merge')) {
      const o = outs(n.id), i = ins(n.id);
      if (o.length >= 2) {
        if (o.some(e => !String(e.label || '').trim())) tip(R, 'Beschrifte alle Pfeile, die aus einer Entscheidung herausgehen, mit einer Bedingung, z. B. [ja] und [nein].', o.map(e => e.id));
        else if (o.some(e => !/^\s*\[.*\]\s*$/.test(e.label))) tip(R, 'Bedingungen schreibt man in eckigen Klammern, z. B. [PIN richtig].', o.map(e => e.id));
      }
      if (o.length <= 1 && i.length <= 1) tip(R, 'Eine Raute mit nur einem Eingang und einem Ausgang ist überflüssig.', [n.id]);
    }
    for (const n of U.nodes.filter(n => n.kind === 'bar')) if (outs(n.id).length <= 1 && ins(n.id).length <= 1) tip(R, 'Ein schwarzer Balken braucht mehrere Pfeile hinaus (Gabelung) oder mehrere Pfeile hinein (Vereinigung).', [n.id]);
  } else {
    const unl = U.edges.filter(e => { const a = uN(e.from), b = uN(e.to); return a && b && a.kind !== 'start' && b.kind !== 'end' && !String(e.label || '').trim(); });
    if (unl.length) tip(R, 'Beschrifte Übergänge mit dem Ereignis, das den Wechsel auslöst, z. B. „Schalter drücken“.', unl.map(e => e.id));
  }
  for (const n of uLab) {
    if (!outs(n.id).length && (isAct || Sd.nodes.some(m => m.kind === 'end'))) tip(R, `${q(n.text)} hat keinen ausgehenden Pfeil. Wie geht es danach weiter?`, [n.id]);
    if (!ins(n.id).length) tip(R, `${q(n.text)} hat keinen eingehenden Pfeil. Wie gelangt man dorthin?`, [n.id]);
  }
  for (const n of uStarts) if (ins(n.id).length) tip(R, 'In den Startpunkt führen keine Pfeile hinein.', [n.id]);
  for (const n of uEnds) if (outs(n.id).length) tip(R, 'Aus einem Endpunkt gehen keine Pfeile heraus.', [n.id]);
  return R;
}

/* Prüft, ob Elemente im richtigen Bereich / Rahmen liegen (Swimlanes, Oberzustände, Pakete) */
function centerIn(dg, n, c) { const g = geom(dg, n), h = geom(dg, c), x = g.x + g.w / 2, y = g.y + g.h / 2; return x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h && n !== c; }
function checkContainment(R, U, Sd, kind, s2u, word) {
  const sC = Sd.nodes.filter(n => n.kind === kind); if (!sC.length) return;
  const uC = U.nodes.filter(n => n.kind === kind);
  const { s2u: c2u } = assign(sC.map(n => ({ ...n, meta: { kw: n.meta.kw && n.meta.kw.length ? n.meta.kw : autoKw(n.text), kwSum: true } })), uC, n => n.text);
  for (const c of sC) {
    const uc = c2u.get(c.id) && nodeOf(U, c2u.get(c.id));
    if (!uc) { add(R, 'bad', `Es fehlt der ${word} ${q(c.text)}.`); continue; }
    const inside = Sd.nodes.filter(n => n.id !== c.id && s2u.has(n.id) && centerIn(Sd, n, c));
    const wrong = inside.filter(n => !centerIn(U, nodeOf(U, s2u.get(n.id)), uc));
    if (!wrong.length) { add(R, 'ok', `Im ${word} ${q(uc.text)} liegen die richtigen Elemente.`, [uc.id]); mark(R, [uc.id], 'ok'); }
    else { add(R, 'bad', `Diese Elemente gehören in den ${word} ${q(uc.text)}: ${wrong.map(n => q(nodeOf(U, s2u.get(n.id)).text)).join(', ')}.`, wrong.map(n => s2u.get(n.id))); mark(R, wrong.map(n => s2u.get(n.id)), 'warn'); }
  }
}

/* =====================================================================
   Anwendungsfalldiagramm
   ===================================================================== */
const DIR_HELP = {
  include: 'Bei «include» zeigt der Pfeil vom Basis-Anwendungsfall zum eingebundenen Anwendungsfall.',
  extend: 'Bei «extend» zeigt der Pfeil vom optionalen (erweiternden) Anwendungsfall zum Basis-Anwendungsfall.',
  gen: 'Bei der Generalisierung zeigt das Dreieck zum Allgemeineren (Oberklasse bzw. allgemeiner Akteur).',
  real: 'Bei der Realisierung zeigt das Dreieck zur Schnittstelle.',
  agg: 'Die Raute gehört zum Ganzen. In diesem Programm sitzt das Symbol am Ziel – zeichne also vom Teil zum Ganzen oder nutze „Richtung umkehren“.',
  comp: 'Die Raute gehört zum Ganzen. In diesem Programm sitzt das Symbol am Ziel – zeichne also vom Teil zum Ganzen oder nutze „Richtung umkehren“.',
  dirassoc: 'Die Pfeilspitze zeigt zu der Klasse, die man erreichen (kennen) soll.',
  dep: 'Der Pfeil zeigt zu der Klasse, die benutzt wird.',
};
const KIND_HELP = {
  include: '«include» bedeutet: wird IMMER mit ausgeführt.',
  extend: '«extend» bedeutet: wird nur MANCHMAL (optional) ausgeführt.',
  gen: 'Generalisierung bedeutet „ist ein“.',
  comp: 'Komposition (gefüllte Raute): Die Teile existieren nicht ohne das Ganze.',
  agg: 'Aggregation (leere Raute): Die Teile existieren auch ohne das Ganze.',
  assoc: 'Eine einfache Assoziation (Linie) bedeutet „kennt“ bzw. „arbeitet mit“.',
};
function checkUseCase(U, Sd) {
  const R = newRes();
  const A = assign(Sd.nodes.filter(n => n.kind === 'actor'), U.nodes.filter(n => n.kind === 'actor'), n => n.text);
  const C = assign(Sd.nodes.filter(n => n.kind === 'usecase'), U.nodes.filter(n => n.kind === 'usecase'), n => n.text);
  const s2u = new Map([...A.s2u, ...C.s2u]), u2s = new Map([...A.u2s, ...C.u2s]);
  const uN = id => nodeOf(U, id), sN = id => nodeOf(Sd, id);
  const nmS = sid => s2u.has(sid) ? q(uN(s2u.get(sid)).text) : q(sN(sid).text), nmU = uid => q(uN(uid).text);
  const sSys = Sd.nodes.find(n => n.kind === 'system'), uSys = U.nodes.filter(n => n.kind === 'system');
  if (sSys) {
    if (uSys.length) {
      add(R, 'ok', 'Die Systemgrenze ist vorhanden.', uSys.map(n => n.id)); mark(R, uSys.map(n => n.id), 'ok');
      if (!uSys.some(u => kwScore(u.text, sSys.meta.kw))) tip(R, `Gib der Systemgrenze einen passenden Namen, z. B. ${q(sSys.text)}.`, uSys.map(n => n.id));
    } else add(R, 'bad', 'Es fehlt die Systemgrenze (Rechteck, oben steht der Name des Systems).');
  }
  for (const s of Sd.nodes.filter(n => n.kind === 'actor' || n.kind === 'usecase')) {
    const u = s2u.get(s.id), w = s.kind === 'actor' ? 'Akteur' : 'Anwendungsfall';
    if (u) { add(R, 'ok', `${w} ${nmU(u)} ist vorhanden.`, [u]); mark(R, [u], 'ok'); }
    else add(R, 'bad', `Es fehlt: ${w} ${q(s.text)}`, [], { fehlt: true });
  }
  const used = new Set();
  for (const se of Sd.edges) {
    const a = s2u.get(se.from), b = s2u.get(se.to), opt = se.meta.opt, K = EK[se.kind].name;
    if (!a || !b) { if (!opt) add(R, 'bad', `Beziehung ${nmS(se.from)} – ${nmS(se.to)} fehlt.`, [], { folge: true }); continue; }
    const between = U.edges.filter(e => (e.from === a && e.to === b) || (e.from === b && e.to === a));
    if (se.kind === 'assoc') {
      const ok = between.find(e => e.kind === 'assoc');
      if (ok) { used.add(ok.id); if (!opt) { add(R, 'ok', `${nmU(a)} ist mit ${nmU(b)} verbunden.`, [ok.id]); mark(R, [ok.id], 'ok'); } continue; }
      if (opt) { between.forEach(e => used.add(e.id)); continue; }
      const o = between[0];
      if (o) { used.add(o.id); add(R, 'bad', `Zwischen ${nmU(a)} und ${nmU(b)} gehört eine einfache Linie (Assoziation), nicht ${EK[o.kind].name}.`, [o.id]); mark(R, [o.id], 'bad'); }
      else add(R, 'bad', `${nmU(a)} ist nicht mit ${nmU(b)} verbunden.`);
      continue;
    }
    const same = between.filter(e => e.kind === se.kind), fw = same.find(e => e.from === a);
    if (fw) { used.add(fw.id); if (!opt) { add(R, 'ok', `${K} von ${nmU(a)} nach ${nmU(b)} ist richtig.`, [fw.id]); mark(R, [fw.id], 'ok'); } continue; }
    if (opt) continue;
    if (same.length) { used.add(same[0].id); add(R, 'part', `${K} zwischen ${nmU(a)} und ${nmU(b)}: Die Richtung ist vertauscht. ${DIR_HELP[se.kind] || ''}`, [same[0].id]); mark(R, [same[0].id], 'warn'); continue; }
    if (between.length) { const o = between[0]; used.add(o.id); add(R, 'bad', `Zwischen ${nmU(a)} und ${nmU(b)} passt ${K} statt ${EK[o.kind].name}. ${KIND_HELP[se.kind] || ''}`, [o.id]); mark(R, [o.id], 'bad'); continue; }
    add(R, 'bad', `Es fehlt eine ${K}-Beziehung von ${nmU(a)} nach ${nmU(b)}. ${KIND_HELP[se.kind] || ''}`);
  }
  for (const e of U.edges) {
    if (used.has(e.id) || !u2s.has(e.from) || !u2s.has(e.to)) continue;
    R.wrong.push({ text: `Diese Beziehung ist nicht vorgesehen: ${nmU(e.from)} – ${nmU(e.to)} (${EK[e.kind].name}).`, ids: [e.id] }); mark(R, [e.id], 'bad');
  }
  if (sSys && uSys.length) {
    const inside = n => { const g = geom(U, n), cx = g.x + g.w / 2, cy = g.y + g.h / 2; return uSys.some(s => cx > s.x && cx < s.x + s.w && cy > s.y && cy < s.y + s.h); };
    const ucs = U.nodes.filter(n => n.kind === 'usecase' && u2s.has(n.id)), out = ucs.filter(n => !inside(n));
    if (ucs.length) add(R, out.length ? 'bad' : 'ok', out.length ? `Diese Anwendungsfälle liegen außerhalb der Systemgrenze: ${out.map(n => q(n.text)).join(', ')}.` : 'Alle Anwendungsfälle liegen innerhalb der Systemgrenze.', out.map(n => n.id));
    const ain = U.nodes.filter(n => n.kind === 'actor' && inside(n));
    if (ain.length) tip(R, 'Akteure stehen außerhalb der Systemgrenze – sie benutzen das System von außen.', ain.map(n => n.id));
  }
  for (const u of U.nodes.filter(n => (n.kind === 'actor' || n.kind === 'usecase') && !u2s.has(n.id))) {
    tip(R, `${q(u.text || '(leer)')} konnte keinem Teil der Aufgabe zugeordnet werden. Prüfe die Beschriftung – oder ob das Element nötig ist.`, [u.id]); mark(R, [u.id], 'warn');
  }
  return R;
}

/* =====================================================================
   Klassendiagramm
   ===================================================================== */
function checkClass(U, Sd) {
  const R = newRes();
  const { s2u, u2s } = assign(Sd.nodes.filter(n => n.kind === 'class'), U.nodes.filter(n => n.kind === 'class'), n => n.text);
  const uN = id => nodeOf(U, id), sN = id => nodeOf(Sd, id);
  const nmU = uid => q(uN(uid).text), nmS = sid => s2u.has(sid) ? nmU(s2u.get(sid)) : q(sN(sid).text);
  for (const s of Sd.nodes.filter(n => n.kind === 'class')) {
    const uid = s2u.get(s.id);
    if (!uid) { add(R, 'bad', `Es fehlt: Klasse ${q(s.text)}`, [], { fehlt: true }); continue; }
    const u = uN(uid); add(R, 'ok', `Klasse ${nmU(uid)} ist vorhanden.`, [uid]); mark(R, [uid], 'ok');
    const parts = [], miss = []; let total = 0, got = 0;
    const chk = (groups, labels, own, other, word) => groups.forEach((g, i) => {
      total++;
      if (kwScore(own, g)) { got++; parts.push(labels[i]); }
      else if (kwScore(other, g)) { got += 0.5; miss.push(`${labels[i]} steht im falschen Bereich (gehört zu den ${word})`); }
      else miss.push(`${word === 'Attributen' ? 'Attribut' : 'Methode'} ${q(labels[i])} fehlt`);
    });
    chk(s.meta.ak, s.meta.akl, u.attrs || '', u.ops || '', 'Attributen');
    chk(s.meta.ok, s.meta.okl, u.ops || '', u.attrs || '', 'Methoden');
    if (total) {
      const st = got === total ? 'ok' : got > 0 ? 'part' : 'bad';
      add(R, st, `Inhalt von ${nmU(uid)}: ` + (miss.length ? miss.join('; ') + (parts.length ? ' (richtig: ' + parts.join(', ') + ')' : '') : 'alle Attribute/Methoden vorhanden.'), [uid]);
      if (st !== 'ok') mark(R, [uid], 'warn');
    }
    if (s.stereo && String(s.stereo).trim()) {
      const st = norm(s.stereo), us = norm(u.stereo || '');
      const ok = us && (us.includes(st.slice(0, 4)) || st.includes(us.slice(0, 4)));
      add(R, ok ? 'ok' : 'bad', ok ? `${nmU(uid)} hat den Stereotyp «${s.stereo}».` : `${nmU(uid)} braucht den Stereotyp «${s.stereo}» (rechts im Feld „Stereotyp“).`, [uid]);
    }
    if (s.meta.abstract) {
      const ab = u.abstract || /abstra/i.test((u.stereo || '') + ' ' + (u.text || ''));
      add(R, ab ? 'ok' : 'bad', ab ? `${nmU(uid)} ist als abstrakt gekennzeichnet.` : `${nmU(uid)} soll abstrakt sein. Setze rechts das Häkchen „abstrakte Klasse“ (Name wird kursiv).`, [uid]);
    }
  }
  const used = new Set(), e2e = new Map();
  for (const se of Sd.edges) {
    if (se.kind === 'aclink') continue;
    const a = s2u.get(se.from), b = s2u.get(se.to), K = EK[se.kind].name;
    if (!a || !b) { add(R, 'bad', `Beziehung ${nmS(se.from)} – ${nmS(se.to)} fehlt.`, [], { folge: true }); continue; }
    const between = U.edges.filter(e => !used.has(e.id) && ((e.from === a && e.to === b) || (e.from === b && e.to === a)));
    const acc = [se.kind, ...(se.meta.alt || [])]; if (se.kind === 'assoc') acc.push('dirassoc');
    const undirected = k => k === 'assoc' || (se.kind === 'assoc' && k === 'dirassoc') || (k === 'assoc' && acc.includes('assoc'));
    let best = null, bs = -1;
    for (const e of between) { const kOk = acc.includes(e.kind), dOk = undirected(e.kind) || e.from === a; const sc = (kOk ? 2 : 0) + (dOk ? 1 : 0); if (sc > bs) { bs = sc; best = { e, kOk, dOk }; } }
    if (!best) { add(R, 'bad', `Zwischen ${nmU(a)} und ${nmU(b)} fehlt eine Beziehung (erwartet: ${K}). ${KIND_HELP[se.kind] || ''}`); continue; }
    const e = best.e; used.add(e.id); e2e.set(se.id, e.id);
    if (!best.kOk) { add(R, 'bad', `Zwischen ${nmU(a)} und ${nmU(b)}: Du hast ${EK[e.kind].name} gezeichnet, passend ist ${K}. ${KIND_HELP[se.kind] || ''}`, [e.id]); mark(R, [e.id], 'bad'); }
    else if (!best.dOk) { add(R, 'part', `${K} zwischen ${nmU(a)} und ${nmU(b)}: Die Richtung ist vertauscht. ${DIR_HELP[e.kind] || ''}`, [e.id]); mark(R, [e.id], 'warn'); }
    else {
      const extra = e.kind !== se.kind ? ` (${EK[e.kind].name} wird akzeptiert, ${K} passt noch besser)` : '';
      add(R, 'ok', `${EK[e.kind].name} zwischen ${nmU(a)} und ${nmU(b)} ist richtig${extra}.`, [e.id]); mark(R, [e.id], 'ok');
    }
    // Name der Assoziation: gibt keinen Punktabzug (in der Prüfung meist freiwillig), aber einen Hinweis
    if (se.label && String(se.label).trim() && !String(e.label || '').trim() && ['assoc', 'dirassoc'].includes(e.kind))
      tip(R, `Tipp: Gib der Assoziation zwischen ${nmU(a)} und ${nmU(b)} einen Namen (z. B. ${q(oneLine(se.label))}). Das ist meist freiwillig, macht das Diagramm aber verständlicher.`, [e.id]);
    if (se.sm || se.tm) {
      const ma = e.from === a ? e.sm : e.tm, mb = e.from === a ? e.tm : e.sm;
      const okA = !se.sm || normMult(ma) === normMult(se.sm), okB = !se.tm || normMult(mb) === normMult(se.tm);
      if (okA && okB) add(R, 'ok', `Multiplizitäten zwischen ${nmU(a)} und ${nmU(b)} stimmen.`, [e.id]);
      else if (se.sm && se.tm && normMult(ma) === normMult(se.tm) && normMult(mb) === normMult(se.sm) && normMult(se.sm) !== normMult(se.tm)) {
        add(R, 'bad', `Multiplizitäten zwischen ${nmU(a)} und ${nmU(b)} sind vertauscht. Die Zahl steht immer bei der Klasse, deren Anzahl sie angibt.`, [e.id]); mark(R, [e.id], 'bad'); }
      else {
        const p = [];
        if (!okA) p.push(`bei ${nmU(a)} erwartet ${q(se.sm)}, gefunden ${q(ma || 'nichts')}`);
        if (!okB) p.push(`bei ${nmU(b)} erwartet ${q(se.tm)}, gefunden ${q(mb || 'nichts')}`);
        add(R, 'bad', `Multiplizitäten zwischen ${nmU(a)} und ${nmU(b)}: ${p.join('; ')}.`, [e.id]); mark(R, [e.id], 'bad');
      }
    }
    if ((se.sr && se.sr.trim()) || (se.tr && se.tr.trim())) {
      const ra = e.from === a ? e.sr : e.tr, rb = e.from === a ? e.tr : e.sr, p = [];
      if (se.sr && se.sr.trim() && !kwScore(ra || '', autoKw(se.sr), true)) p.push(`bei ${nmU(a)} erwartet ähnlich ${q(se.sr)}`);
      if (se.tr && se.tr.trim() && !kwScore(rb || '', autoKw(se.tr), true)) p.push(`bei ${nmU(b)} erwartet ähnlich ${q(se.tr)}`);
      add(R, p.length ? 'bad' : 'ok', p.length ? `Rollennamen zwischen ${nmU(a)} und ${nmU(b)}: ${p.join('; ')}.` : `Rollennamen zwischen ${nmU(a)} und ${nmU(b)} stimmen.`, [e.id]);
    }
  }
  for (const se of Sd.edges.filter(e => e.kind === 'aclink')) {
    const c = s2u.get(se.from), te = e2e.get(se.to), sE = edgeOf(Sd, se.to);
    const desc = sE ? `${nmS(sE.from)} – ${nmS(sE.to)}` : '';
    const ue = U.edges.find(e => e.kind === 'aclink' && e.from === c && e.to === te);
    if (ue) { used.add(ue.id); add(R, 'ok', `${nmU(c)} ist richtig als Assoziationsklasse an ${desc} angehängt.`, [ue.id]); mark(R, [ue.id], 'ok'); }
    else add(R, 'bad', `${c ? nmU(c) : nmS(se.from)} soll eine Assoziationsklasse der Beziehung ${desc} sein (gestrichelte Linie zur Mitte der Assoziation).`);
  }
  checkContainment(R, U, Sd, 'package', s2u, 'Paket');
  for (const e of U.edges) {
    if (used.has(e.id) || e.kind === 'aclink' || !u2s.has(e.from) || !u2s.has(e.to)) continue;
    R.wrong.push({ text: `Diese Beziehung ist nicht vorgesehen: ${nmU(e.from)} – ${nmU(e.to)} (${EK[e.kind].name}).`, ids: [e.id] }); mark(R, [e.id], 'bad');
  }
  // Tipps
  const cls = U.nodes.filter(n => n.kind === 'class');
  const noType = cls.filter(c => String(c.attrs || '').split('\n').some(l => l.trim() && !l.includes(':')));
  if (noType.length) tip(R, 'Gib Attributen einen Datentyp, z. B. „- name: String“ oder „- preis: double“.', noType.map(n => n.id));
  const noPar = cls.filter(c => String(c.ops || '').split('\n').some(l => l.trim() && !l.includes('(')));
  if (noPar.length) tip(R, 'Methoden schreibt man mit Klammern, z. B. „+ berechneMiete(tage: int): double“.', noPar.map(n => n.id));
  for (const se of Sd.edges.filter(e => e.kind === 'gen')) {
    const child = s2u.get(se.from), parent = sN(se.to);
    if (child && parent.meta.ak.some(g => kwScore(uN(child).attrs || '', g)))
      tip(R, `Geerbte Attribute von ${q(parent.text)} müssen in ${nmU(child)} nicht noch einmal stehen – sie werden automatisch vererbt.`, [child]);
  }
  for (const u of cls.filter(n => !u2s.has(n.id))) { tip(R, `Die Klasse ${q(u.text || '(leer)')} konnte keiner Klasse der Aufgabe zugeordnet werden.`, [u.id]); mark(R, [u.id], 'warn'); }
  return R;
}

/* =====================================================================
   Sequenzdiagramm (hier zählt die Reihenfolge von oben nach unten)
   ===================================================================== */
function lisSet(arr) {
  const n = arr.length, len = Array(n).fill(1), prev = Array(n).fill(-1); let bi = -1, bl = 0;
  for (let i = 0; i < n; i++) { for (let j = 0; j < i; j++) if (arr[j] < arr[i] && len[j] + 1 > len[i]) { len[i] = len[j] + 1; prev[i] = j; } if (len[i] > bl) { bl = len[i]; bi = i; } }
  const s = new Set(); while (bi >= 0) { s.add(bi); bi = prev[bi]; } return s;
}
const MSG_KIND = { sync: 'synchrone Nachricht (durchgezogen, gefüllte Spitze)', async: 'asynchrone Nachricht (durchgezogen, offene Spitze)', ret: 'Antwort (gestrichelt)', create: 'Erzeugen-Nachricht «create» (gestrichelt zum Kopf der neuen Lebenslinie)' };
function checkSeq(U, Sd) {
  const R = newRes();
  const { s2u, u2s } = assign(Sd.nodes.filter(isLL), U.nodes.filter(isLL), n => n.text);
  const uN = id => nodeOf(U, id), sN = id => nodeOf(Sd, id);
  const nmU = uid => q(uN(uid).text), nmS = sid => s2u.has(sid) ? nmU(s2u.get(sid)) : q(sN(sid).text);
  for (const s of Sd.nodes.filter(isLL)) {
    const u = s2u.get(s.id);
    if (u) { add(R, 'ok', `Beteiligter ${nmU(u)} ist vorhanden.`, [u]); mark(R, [u], 'ok'); }
    else add(R, 'bad', `Es fehlt: Beteiligter ${q(s.text)} (mit Lebenslinie)`, [], { fehlt: true });
  }
  const um = U.edges.filter(e => EK[e.kind].msg).sort((a, b) => a.y - b.y);
  const pos = new Map(um.map((m, i) => [m.id, i]));
  const exp = Sd.edges.filter(e => EK[e.kind].msg).sort((a, b) => a.y - b.y);
  const used = new Set(), match = [];
  exp.forEach((se, i) => {
    const a = s2u.get(se.from), b = s2u.get(se.to), kinds = [se.kind, ...(se.meta.alt || [])];
    const desc = `${nmS(se.from)} → ${nmS(se.to)} ${q(se.label)}`;
    if (!a || !b) { add(R, 'bad', `Nachricht ${desc} fehlt.`, [], { folge: true }); return; }
    const kwOk = m => !se.meta.kw.length || kwScore(m.label, se.meta.kw) > 0;
    let best = null, bs = -1;
    for (const m of um) {
      if (used.has(m.id) || m.from !== a || m.to !== b) continue;
      const sc = (kwOk(m) ? 4 : 0) + (kinds.includes(m.kind) ? 2 : 0) - Math.abs(pos.get(m.id) - i) * 0.01;
      if (sc > bs) { bs = sc; best = m; }
    }
    if (!best) {
      const rev = um.find(m => !used.has(m.id) && m.from === b && m.to === a && kwOk(m));
      if (rev) { used.add(rev.id); match.push({ i, m: rev }); add(R, 'part', `Nachricht ${desc}: Die Richtung ist vertauscht – sie geht von ${nmU(a)} an ${nmU(b)}.`, [rev.id]); mark(R, [rev.id], 'warn'); return; }
      add(R, 'bad', `Es fehlt die Nachricht von ${nmU(a)} an ${nmU(b)} (erwartet ähnlich wie ${q(se.label)}).`); return;
    }
    used.add(best.id); match.push({ i, m: best });
    const p = [];
    if (!kwOk(best)) p.push(`die Beschriftung passt nicht (erwartet ähnlich wie ${q(se.label)})`);
    if (!kinds.includes(best.kind)) p.push(`hier passt eine ${MSG_KIND[se.kind]}`);
    if (!p.length) { add(R, 'ok', `Nachricht ${nmU(a)} → ${nmU(b)} ${q(best.label)} ist richtig.`, [best.id]); mark(R, [best.id], 'ok'); }
    else { add(R, 'part', `Nachricht ${nmU(a)} → ${nmU(b)} ${q(best.label)}: ${p.join('; ')}.`, [best.id]); mark(R, [best.id], 'warn'); }
  });
  if (match.length >= 2) {
    const arr = match.map(x => pos.get(x.m.id)), keep = lisSet(arr), bad = match.filter((x, k) => !keep.has(k));
    if (!bad.length) add(R, 'ok', 'Die Reihenfolge der Nachrichten (von oben nach unten) stimmt.', match.map(x => x.m.id));
    else { add(R, 'bad', `Die Reihenfolge stimmt noch nicht. An der falschen Stelle: ${bad.map(x => q(x.m.label || exp[x.i].label)).join(', ')}. Ziehe die Nachrichten nach oben oder unten.`, bad.map(x => x.m.id)); mark(R, bad.map(x => x.m.id), 'bad'); }
  }
  for (const sf of Sd.nodes.filter(n => n.kind === 'fragment')) {
    const uf = U.nodes.filter(n => n.kind === 'fragment' && sf.meta.ops.includes(String(n.op || '').trim().toLowerCase()));
    const cov = sf.meta.covers.map(i => (match.find(x => x.i === i) || {}).m).filter(Boolean);
    if (!uf.length) { add(R, 'bad', `Es fehlt ein kombiniertes Fragment ${q(sf.op)} für die Fallunterscheidung (entweder … oder …).`); continue; }
    const good = uf.find(f => cov.every(m => m.y > f.y && m.y < f.y + f.h));
    if (good) { add(R, 'ok', `Das Fragment ${q(sf.op)} umschließt die passenden Nachrichten.`, [good.id]); mark(R, [good.id], 'ok'); }
    else { add(R, 'part', `Das Fragment ${q(sf.op)} ist vorhanden, umschließt aber noch nicht alle passenden Nachrichten. Ziehe den Rahmen größer.`, uf.map(n => n.id)); mark(R, uf.map(n => n.id), 'warn'); }
  }
  for (const m of um) {
    if (used.has(m.id)) continue;
    const t = `Die Nachricht ${q(m.label || '(ohne Beschriftung)')} von ${uN(m.from) ? nmU(m.from) : '?'} an ${uN(m.to) ? nmU(m.to) : '?'} ist in der Musterlösung nicht vorgesehen.`;
    if (m.kind === 'ret') tip(R, t + ' (Zusätzliche Antworten sind oft in Ordnung.)', [m.id]);
    else { R.wrong.push({ text: t, ids: [m.id] }); mark(R, [m.id], 'bad'); }
  }
  for (const sd of Sd.nodes.filter(n => n.kind === 'destroy' && n.on)) {
    const ul = s2u.get(sd.on); if (!ul) continue;
    const ud = U.nodes.find(n => n.kind === 'destroy' && n.on === ul);
    add(R, ud ? 'ok' : 'bad', ud ? `Die Lebenslinie ${nmU(ul)} endet richtig mit einem X (Zerstörung).` : `Die Lebenslinie ${nmU(ul)} soll mit einem X (Zerstörung) enden.`, ud ? [ud.id] : [ul]);
  }
  if (!U.nodes.some(n => n.kind === 'activation') && um.length) tip(R, 'Tipp: Aktivierungsbalken zeigen, wann ein Objekt gerade arbeitet. Sie werden hier nicht bewertet, gehören aber zu einem vollständigen Sequenzdiagramm.');
  const unl = um.filter(m => m.kind !== 'ret' && !String(m.label || '').trim());
  if (unl.length) tip(R, 'Beschrifte jede Nachricht, z. B. mit einem Methodenaufruf wie „pruefePIN(pin)“.', unl.map(m => m.id));
  for (const u of U.nodes.filter(n => isLL(n) && !u2s.has(n.id))) { tip(R, `${q(u.text || '(leer)')} konnte keinem Beteiligten der Aufgabe zugeordnet werden.`, [u.id]); mark(R, [u.id], 'warn'); }
  return R;
}

const CHECKERS0 = { activity: checkFlow, state: checkFlow, usecase: checkUseCase, class: checkClass, sequence: checkSeq };
/* Notizen und freie Texte werden nie bewertet */
function stripNotes(dg) {
  const nodes = dg.nodes.filter(n => n.kind !== 'note' && n.kind !== 'freetext'), ids = new Set(nodes.map(n => n.id));
  const edges = dg.edges.filter(e => e.kind !== 'noteLink' && ids.has(e.from) && (e.kind === 'aclink' || ids.has(e.to)));
  return { ...dg, nodes, edges };
}
const CHECKERS = {};
for (const k in CHECKERS0) CHECKERS[k] = (U, Sd, t) => CHECKERS0[k](stripNotes(U), stripNotes(Sd), t);

/* ---------- Eigene Aufgaben: Prüfregeln automatisch aus der gezeichneten Musterlösung ---------- */
const STOP = new Set('der die das den dem des ein eine einen einem einer eines und oder mit zu zum zur im in am an auf fuer von vom bei aus ist sind wird werden wurde sich nach vor ueber unter durch als auch nicht kein keine noch dann wenn ob es er sie wir ihr man alle jede jeden jeder hat haben kann soll muss the a an of to for and or is be'.split(' '));
const SYN = { ja: ['ja', 'yes', 'true', 'wahr', 'richtig', 'ok'], nein: ['nein', 'no', 'false', 'falsch', 'sonst', 'else'], else: ['else', 'sonst', 'nein', 'andernfalls'], sonst: ['sonst', 'else', 'nein', 'andernfalls'] };
function autoKw(text) {
  const n = norm(String(text || '').replace(/[«»]/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2'));
  const out = new Set();
  for (const w of n.split(' ')) {
    if (!w) continue;
    if (SYN[w]) { SYN[w].forEach(x => out.add(x)); continue; }
    if (STOP.has(w) || (w.length < 3 && !/^\d+$/.test(w))) continue;
    out.add(w.length <= 5 ? w : w.slice(0, Math.max(5, Math.ceil(w.length * 0.7))));
  }
  if (!out.size && n) out.add(n);
  return [...out];
}
function deriveSolution(dg) {
  const S = clone(dg);
  for (const n of S.nodes) {
    n.meta = { kw: autoKw(n.kind === 'lifeline' || n.kind === 'lifelineActor' ? String(n.text || '').replace(/^.*?:/, '') || n.text : n.text), kwSum: true };
    if (n.kind === 'class') {
      const at = String(n.attrs || '').split('\n').filter(l => l.trim()), op = String(n.ops || '').split('\n').filter(l => l.trim());
      n.meta.ak = at.map(l => autoKw(memberName(l).replace('()', ''))).filter(g => g.length);
      n.meta.akl = at.map(memberName);
      n.meta.ok = op.map(l => autoKw(memberName(l).replace('()', ''))).filter(g => g.length);
      n.meta.okl = op.map(memberName);
      n.meta.abstract = !!n.abstract;
    }
    if (n.kind === 'fragment') {
      const msgs = S.edges.filter(e => EK[e.kind] && EK[e.kind].msg).sort((a, b) => a.y - b.y);
      const idx = msgs.map((m, i) => (m.y > n.y && m.y < n.y + n.h) ? i : -1).filter(i => i >= 0);
      n.meta.ops = [String(n.op || 'alt').toLowerCase()];
      n.meta.covers = idx.length ? [idx[0], idx[idx.length - 1]] : [];
    }
  }
  for (const e of S.edges) {
    const lab = String(e.label || '').trim();
    e.meta = { lk: lab ? [autoKw(lab.replace(/\(.*$/, ''))].filter(g => g.length) : [], opt: false, alt: [] };
    if (S.type === 'activity' && /^\s*\[.*\]\s*$/.test(lab)) {
      const words = norm(lab).split(' '), neg = words.some(x => NEGW.some(w => x.startsWith(w)));
      e.meta.lk = [neg ? ['nicht', 'kein', 'nein', 'no', 'false', 'falsch', 'sonst', 'else', 'andernfalls', 'ungueltig', 'fehl'] : autoKw(lab.replace(/[\[\]]/g, ' ')).concat(SYN.ja)];
    }
    if (EK[e.kind] && EK[e.kind].msg) {
      e.meta.kw = e.kind === 'ret' || !lab ? [] : autoKw(lab.replace(/\(.*$/, ''));
      if (e.kind === 'ret') e.meta.alt = ['sync', 'async'];
    }
    if (e.kind === 'assoc') e.meta.alt = ['dirassoc'];
  }
  return S;
}
