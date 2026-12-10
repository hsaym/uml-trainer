/* =====================================================================
   Aufgabenbereich, Kontrolle, Musterlösung, Anleitung, Start
   ===================================================================== */
const tasksForTab = tab => tab === 'mixed' ? MIXED : tab === 'custom' ? (Custom.list().length ? Custom.list() : [CUSTOM_PLACEHOLDER]) : TASKS.filter(t => t.type === tab);
const solvedKey = (tab, id) => (tab === 'mixed' ? 'mix.' : tab === 'custom' ? 'cust.' : '') + id;
const isChoose = () => App.tab === 'mixed' || !!(App.task && App.task.chooseType);
function solved() { return LS.get('solved') || {}; }
function renderTabs() {
  const sv = solved();
  const cnt = tab => tasksForTab(tab).filter(t => sv[solvedKey(tab, t.id)]).length + '/' + tasksForTab(tab).length;
  $('#typeTabs').innerHTML = TYPE_ORDER.map(t => `<button data-tab="${t}" class="${App.tab === t ? 'on' : ''}" title="${esc(TYPES[t].name)}">${esc(TYPES[t].tab)}<small>${cnt(t)}</small></button>`).join('') +
    `<button data-tab="mixed" class="${App.tab === 'mixed' ? 'on' : ''}" title="Du entscheidest selbst, welche Diagrammart passt">${ic('shuffle')} Gemischt<small>${cnt('mixed')}</small></button>` +
    `<button data-tab="custom" class="${App.tab === 'custom' ? 'on' : ''}" title="Eigene Aufgaben einfügen, z. B. aus alten IHK-Prüfungen">${ic('note')} Eigene<small>${Custom.list().length}</small></button>`;
}
/* Ein Aufgaben-Menü oben: Knopf mit der aktuellen Aufgabe, Klick öffnet die Liste aller Aufgaben des Reiters */
function renderTaskSelect() {
  const sv = solved(), alle = tasksForTab(App.tab), t = App.task;
  const nr = t ? alle.indexOf(t) + 1 : 0;
  $('#taskMenuText').textContent = !t ? '' : t.placeholder ? t.title : `${nr}. ${t.title}`;
  $('#taskMenuBtn').title = t && !t.placeholder ? `${nr}. ${t.title} – klicken, um eine andere Aufgabe zu wählen` : 'Aufgabe auswählen';
  const list = alle.filter(x => !x.placeholder);
  $('#taskMenuBtn').disabled = !list.length;
  const fertig = list.filter(x => sv[solvedKey(App.tab, x.id)]).length;
  $('#taskMenu').innerHTML = !list.length ? '' : `<div class="tpKopf">Alle Aufgaben <small>${fertig}/${list.length} gelöst</small></div><ol class="tlListe">` + list.map((x, i) => {
    const ok = sv[solvedKey(App.tab, x.id)], on = x === t;
    return `<li><button data-tid="${x.id}" class="${on ? 'on' : ''}${ok ? ' geloest' : ''}" title="${esc(x.title)}">` +
      `<span class="tlNr">${ok ? ic('check') : i + 1}</span><span class="tlTitel">${esc(x.title)}</span>` +
      (x.src ? '<span class="tlIhk" title="nach dem Muster einer IHK-Prüfungsaufgabe">IHK</span>' : '') +
      `<span class="badge lv${x.level}">${LEVEL_NAME[x.level]}</span></button></li>`;
  }).join('') + '</ol>';
}
function taskMenuAuf(auf) {
  const m = $('#taskMenu'), b = $('#taskMenuBtn');
  if (auf === undefined) auf = m.hidden;
  if (auf && b.disabled) return;
  m.hidden = !auf; b.setAttribute('aria-expanded', String(auf));
  if (auf) { const akt = m.querySelector('.on') || m.querySelector('[data-tid]'); if (akt) { akt.scrollIntoView({ block: 'nearest' }); akt.focus(); } }
}
function renderTaskCard() {
  const t = App.task, mixed = isChoose();
  $('#customBar').hidden = App.tab !== 'custom';
  if (App.tab === 'custom') {
    ['cEdit', 'cSol', 'cTake', 'cDel'].forEach(id => $('#' + id).disabled = !!t.placeholder);
    $('#cSolState').innerHTML = t.placeholder ? '' : (t.solution && t.solution.nodes.length ? ic('check') + ' Musterlösung vorhanden' : ic('x') + ' noch keine Musterlösung');
    $('#cSol').innerHTML = App.editSol ? ic('check') + ' Musterlösung fertig' : ic('pencil') + ' Musterlösung zeichnen';
  }
  $('#taskBadges').innerHTML = t.placeholder ? '' : `<span class="badge lv${t.level}">${LEVEL_NAME[t.level]}</span> ` +
    `<span class="badge">${mixed && !App.editSol ? (App.diagType ? 'gewählt: ' + esc(TYPES[App.diagType].name) : 'Diagrammart: ?') : esc(TYPES[t.type].name)}</span>` +
    (t.custom ? ' <span class="badge">eigene Aufgabe</span>' : '') +
    (t.src ? ` <span class="badge ihk" title="In eigenen Worten nach dem Muster einer IHK-Prüfungsaufgabe">nach ${esc(t.src)}</span>` : '');
  $('#taskTitle').textContent = t.title;
  $('#taskText').textContent = t.text;
  renderHints();
  const mc = $('#mixChooser');
  if (!mixed || App.editSol) { mc.innerHTML = ''; return; }
  let h = '<b>Welche Diagrammart passt zu dieser Aufgabe?</b><div class="row">' +
    TYPE_ORDER.map(k => `<button class="btn small${App.diagType === k ? ' on' : ''}" data-mix="${k}">${esc(TYPES[k].name)}</button>`).join('') + '</div>';
  if (App.diagType) {
    h += App.diagType === t.type
      ? `<div class="mixFb ok">${ic('check')} Richtig! ${esc(TYPES[t.type].why)}</div>`
      : `<div class="mixFb bad">${ic('x')} Das passt eher nicht. ${esc(TYPES[App.diagType].what)} Passt das zu dieser Aufgabe? Lies die Aufgabe noch einmal genau und wähle neu.</div>`;
  }
  mc.innerHTML = h;
}
function hintList() {
  const t = App.task, list = (t.hints || []).slice();
  if (isChoose() && App.diagType !== t.type)
    list.unshift('Frage dich: Geht es um einen ABLAUF mit Schritten? Um ZUSTÄNDE eines Objekts? Um WER macht WAS mit einem System? Um DINGE mit Eigenschaften und Beziehungen? Oder um NACHRICHTEN zwischen Beteiligten in zeitlicher Reihenfolge?');
  return list;
}
function renderHints() {
  const list = hintList(), n = Math.min(App.hintIdx, list.length);
  $('#hintBox').innerHTML = list.slice(0, n).map((h, i) => `<div class="hint"><b>Hinweis ${i + 1}:</b> ${esc(h)}</div>`).join('');
  $('#btnHint').innerHTML = `${ic('bulb')} Hinweis (${n}/${list.length})`;
}
function updateBlock() {
  const b = $('#block');
  if (App.task && App.task.placeholder) { b.hidden = false; b.innerHTML = 'Du hast noch keine eigene Aufgabe.<br><br><button class="btn primary" onclick="openTaskDialog()">' + ic('plus') + ' Neue Aufgabe anlegen</button>'; }
  else if (!App.diagType) { b.hidden = false; b.innerHTML = 'Wähle rechts unter der Aufgabe zuerst aus, welche <b>Diagrammart</b> zu dieser Aufgabe passt.<br>Danach bekommst du die passenden Werkzeuge.'; }
  else b.hidden = true;
  const sb = $('#solBanner');
  sb.hidden = !App.editSol;
  if (App.editSol) sb.innerHTML = `${ic('pencil')} Du zeichnest gerade die MUSTERLÖSUNG für ${esc(q(App.task.title))}. Sie wird automatisch gespeichert. <span style="flex:1"></span><button class="btn small" onclick="exitSolEdit()">${ic('check')} Fertig – zurück zu meiner Übung</button>`;
  $('#btnCheck').disabled = $('#btnSolution').disabled = $('#btnAI').disabled = $('#btnHint').disabled = !!App.editSol || !!(App.task && App.task.placeholder);
}
function renderAll() {
  renderTabs(); renderTaskSelect(); renderTaskCard(); renderPalette(); render(); renderProps(); updateStatus(); updateBlock();
  // Muss noch die Diagrammart gewählt werden, muss die Auswahl (rechts) sichtbar sein
  if (App.task && !App.task.placeholder && isChoose() && !App.diagType && !App.editSol) { App.collapsed = false; infoleisteOeffnen(); }
  zeigeAufgabeKnopf();
}
// Knopf zum Ein-/Ausblenden des Aufgabentexts passend zum Zustand beschriften
function zeigeAufgabeKnopf() {
  $('#taskBody').classList.toggle('hidden', App.collapsed);
  $('#btnCollapse').innerHTML = App.collapsed ? ic('chev-down') + ' Aufgabe' : ic('chev-up');
}
function loadDrawing() {
  const saved = App.diagType ? LS.get('draw.' + ctxKey()) : null;
  D = (saved && saved.type === App.diagType && Array.isArray(saved.nodes) && Array.isArray(saved.edges)) ? saved : newDiagram(App.diagType || 'activity');
  D.seq = Math.max(D.seq || 1, 1);
  D.nodes.forEach(n => { if (n.kind === 'freetext') passeTextAn(n); });   // ältere, zu große Text-Rahmen anpassen
  App.undo = []; App.redo = []; App.sel = null; App.mode = 'select'; App.connectFrom = null; App.marks = null;
  ensureCanvasSize(); wrap.scrollTo(0, 0);
}
function openTask(tab, id) {
  if (edOpen()) commitEditor();
  persistNow();
  App.editSol = false;
  App.tab = tab; LS.set('tab', tab);
  const list = tasksForTab(tab);
  App.task = list.find(t => t.id === id) || list[0];
  LS.set('last.' + tab, App.task.id);
  App.hintIdx = 0; closeResult(); closeSolution();
  App.diagType = App.task.placeholder ? null : isChoose() ? (LS.get('mixtype.' + App.task.id) || null) : App.task.type;
  loadDrawing(); renderAll();
}
function chooseMixType(type) {
  if (type === App.diagType) return;
  if (edOpen()) commitEditor();
  persistNow();
  App.diagType = type; LS.set('mixtype.' + App.task.id, type);
  closeResult(); loadDrawing(); renderAll();
}

/* ---------- Ergebnis der Kontrolle ---------- */
function runCheck() {
  if (edOpen()) commitEditor();
  const t = App.task;
  if (!App.diagType) { toast('Wähle zuerst die Diagrammart aus.'); return; }
  let R;
  if (t.custom && !(t.solution && t.solution.nodes.length)) {
    showInfo('Noch keine Musterlösung', `<p>Für diese eigene Aufgabe hast du noch keine Musterlösung gezeichnet. Ohne Musterlösung weiß das Programm nicht, was richtig ist.</p>
      <p><b>Möglichkeit 1:</b> Klicke oben auf <b>„Musterlösung zeichnen“</b> und zeichne die Lösung einmal ab (z. B. aus den IHK-Lösungshinweisen). Danach kannst du die Aufgabe beliebig oft üben und kontrollieren lassen.</p>
      <p><b>Möglichkeit 2:</b> Nutze <b>„Mit KI prüfen“</b> – die KI bewertet deine Zeichnung auch ohne Musterlösung (Einrichtung unter „KI“).</p>`);
    return;
  }
  if (isChoose() && App.diagType !== t.type) {
    R = newRes(); R.typeWrong = true;
    add(R, 'bad', `Die gewählte Diagrammart (${TYPES[App.diagType].name}) passt nicht zur Aufgabe. ${TYPES[App.diagType].what} Überlege noch einmal, welche Art besser passt.`);
  } else R = CHECKERS[t.type](D, t.custom ? deriveSolution(t.solution) : buildSolution(t), t);
  App.marks = R.marks; render();
  showResult(R);
  const max = R.items.length, sc = R.items.reduce((a, i) => a + (i.st === 'ok' ? 1 : i.st === 'part' ? 0.5 : 0), 0);
  if (max && sc === max && !R.wrong.length) { const sv = solved(); sv[solvedKey(App.tab, t.id)] = true; LS.set('solved', sv); renderTabs(); renderTaskSelect(); }
  return R;
}
const fmt = x => x.toLocaleString('de-DE', { maximumFractionDigits: 1 });
function showResult(R) {
  const max = R.items.length, sc = R.items.reduce((a, i) => a + (i.st === 'ok' ? 1 : i.st === 'part' ? 0.5 : 0), 0);
  const all = max > 0 && sc === max && !R.wrong.length, pct = max ? Math.round(sc / max * 100) : 0;
  const cls = all ? 'good' : pct >= 60 ? 'mid' : 'low';
  const msg = all ? 'Super, alles richtig!' : pct >= 60 ? 'Schon gut! Nur noch ein paar Dinge.' : 'Mach Schritt für Schritt weiter.';
  const item = (st, text, ids) => `<div class="ritem ${st}" data-ids="${esc((ids || []).join(','))}"><span class="ic">${ic({ ok: 'check', bad: 'x', part: 'half', tip: 'info' }[st])}</span><span>${esc(text)}</span></div>`;
  const auf = (titel, inhalt) => `<details class="rmehr"><summary>${titel}</summary>${inhalt}</details>`;
  let h = `<div class="score ${cls}"><b>${fmt(sc)} von ${max} geschafft</b><div class="bar"><i style="width:${pct}%"></i></div>${msg}</div>`;

  // Folgefehler (Verbindung fehlt, weil ein Element fehlt) erst zeigen, wenn die Elemente da sind
  const probs = [...R.items.filter(i => i.st !== 'ok' && !i.folge), ...R.wrong.map(w => ({ st: 'bad', text: w.text, ids: w.ids }))];
  const folge = R.items.filter(i => i.folge);
  if (probs.length) {
    const ZEIGEN = 3;
    h += `<div class="rsec">Als Nächstes</div>` + probs.slice(0, ZEIGEN).map(i => item(i.st, i.text, i.ids)).join('');
    if (probs.length > ZEIGEN) h += auf(`${probs.length - ZEIGEN} weitere anzeigen`, probs.slice(ZEIGEN).map(i => item(i.st, i.text, i.ids)).join(''));
    if (probs.some(i => i.fehlt)) h += `<p class="rhinweis">Schon gezeichnet? Dann beschrifte es wie in der Aufgabe.</p>`;
  } else if (folge.length) {
    h += `<div class="rsec">Als Nächstes</div>` + folge.slice(0, 3).map(i => item(i.st, i.text, i.ids)).join('');
  }
  if (probs.length && folge.length) h += `<p class="rhinweis">Danach kommen noch ${folge.length} ${folge.length === 1 ? 'Verbindung' : 'Verbindungen'}.</p>`;

  const oks = R.items.filter(i => i.st === 'ok');
  if (oks.length) h += auf(`${ic('check')} ${oks.length} schon richtig`, oks.map(i => item('ok', i.text, i.ids)).join(''));
  if (R.tips.length) h += auf(`${ic('info')} ${R.tips.length === 1 ? '1 Tipp' : R.tips.length + ' Tipps'}`, R.tips.map(t => item('tip', t.text, t.ids)).join(''));
  h += auf('Wie prüft das Programm?', `<p class="pdesc">Auf der Zeichenfläche: <b style="color:#16a34a">grün</b> = richtig, <b style="color:#dc2626">rot</b> = falsch, <b style="color:#d97706">orange</b> = prüfen. Maus über einen Punkt = Element wird hervorgehoben.</p>` + disclaimerHtml());
  $('#rdBody').innerHTML = h;
  $('#resultDrawer').hidden = false;
  $('#rdBody').scrollTop = 0;
}
function disclaimerHtml() {
  const t = App.task;
  return `<div class="disclaimer"><b>So prüft das Programm – bitte lesen:</b><br>
  Das Programm vergleicht deine Zeichnung mit einer hinterlegten Musterlösung und festen Prüfregeln. Es erkennt deine Elemente an ihrer <b>Beschriftung</b> (Stichwörter aus der Aufgabe). Die <b>Position</b> der Elemente spielt keine Rolle – nur im Sequenzdiagramm zählt die Reihenfolge der Nachrichten von oben nach unten.<br>
  Einige andere richtige Lösungen sind hinterlegt${t && t.alts ? ': ' + esc(t.alts) : '.'}<br>
  <b>Das Programm erkennt aber nicht jede richtige Lösung.</b> Wenn du anders benennst oder anders modellierst, kann eine eigentlich richtige Lösung als Fehler erscheinen. Vergleiche dann selbst mit der Musterlösung – in der Prüfung bewertet ein Mensch.</div>`;
}
function closeResult() { $('#resultDrawer').hidden = true; }
$('#rdBody').addEventListener('mouseover', ev => {
  const it = ev.target.closest('.ritem'); clearFlash();
  if (!it || !it.dataset.ids) return;
  it.dataset.ids.split(',').filter(Boolean).forEach(id => { const el = svg.querySelector(`[data-nid="${CSS.escape(id)}"],[data-eid="${CSS.escape(id)}"]`); if (el) el.classList.add('flash'); });
});
$('#rdBody').addEventListener('mouseleave', clearFlash);
function clearFlash() { svg.querySelectorAll('.flash').forEach(el => el.classList.remove('flash')); }

/* ---------- Musterlösung ---------- */
function openSolution() {
  const t = App.task;
  if (t.custom && !(t.solution && t.solution.nodes.length)) { toast('Für diese Aufgabe gibt es noch keine Musterlösung. Zeichne sie mit „Musterlösung zeichnen“.'); return; }
  const S = t.custom ? t.solution : buildSolution(t), b = bounds(S), ss = $('#solSvg');
  const L = diagramLayers(S);
  const order = t.type === 'sequence' ? L.back + L.nodes + L.edges : L.back + L.edges + L.nodes;
  ss.setAttribute('viewBox', `${b.x} ${b.y} ${b.w} ${b.h}`);
  App.solW = b.w; App.solZoom = App.solZoom || 1; applySolZoom();
  ss.innerHTML = order;
  ss.querySelectorAll('[data-nid],[data-eid]').forEach(el => { el.removeAttribute('data-nid'); el.removeAttribute('data-eid'); });
  $('#spTitle').textContent = TYPES[t.type].name + ' – ' + t.title;
  $('#spExplain').innerHTML = `${t.explain ? '<b>Erklärung:</b> ' + esc(t.explain) : t.custom ? '<b>Deine eigene Musterlösung.</b>' : ''}${t.alts ? `<br><b>Ebenfalls richtig (wird erkannt):</b> ${esc(t.alts)}` : ''}<br><span style="color:var(--muted)">Deine eigene Zeichnung links bleibt unverändert erhalten.</span>`;
  $('#solPane').hidden = false; App.solOpen = true;
  $('#btnSolution').innerHTML = ic('x') + ' Lösung schließen';
  hideEditor(true); render();
}
function applySolZoom() {
  const ss = $('#solSvg');
  ss.style.width = Math.round(100 * App.solZoom) + '%';
  ss.style.maxWidth = Math.round(App.solW * 1.15 * App.solZoom) + 'px';
}
$('#spZoomIn').onclick = () => { App.solZoom = Math.min(4, (App.solZoom || 1) * 1.25); applySolZoom(); };
$('#spZoomOut').onclick = () => { App.solZoom = Math.max(0.4, (App.solZoom || 1) / 1.25); applySolZoom(); };
function closeSolution() { $('#solPane').hidden = true; App.solOpen = false; $('#btnSolution').innerHTML = ic('eye') + ' Lösung anzeigen'; }

/* ---------- Anleitung ---------- */
function openHelp() {
  const type = App.diagType || 'activity', T = TYPES[type];
  const rows = T.nodes.map(k => `<tr><td>${iconNode(k)}</td><td><b>${esc(nkName(k, type))}</b> – ${esc(nkDesc(k, type))}</td></tr>`).join('') +
    T.edges.map(k => `<tr><td>${iconEdge(k)}</td><td><b>${esc(EK[k].name)}</b> – ${esc(ekDesc(k, type))}</td></tr>`).join('');
  $('#mTitle').textContent = 'Anleitung';
  $('#mBody').innerHTML = `
  <h3>So arbeitest du mit dem Programm</h3>
  <ol>
    <li><b>Diagrammart wählen:</b> oben über die Reiter. Unter „Gemischt“ entscheidest du selbst, welche Art passt.</li>
    <li><b>Aufgabe lesen:</b> Klicke oben links auf den Namen der Aufgabe – dann siehst du alle Aufgaben mit Schwierigkeit und ob sie schon gelöst sind (oder blättere mit ${ic('chev-left')} ${ic('chev-right')}). Der Aufgabentext und deine Hinweise stehen rechts oben in der Infoleiste (mit ${ic('chev-up')} ein-/ausblenden). Überlege zuerst selbst, welche Elemente du brauchst.</li>
    <li><b>Elemente einfügen:</b> Ziehe ein Element aus der linken Leiste auf die Zeichenfläche – oder klicke es einfach an.</li>
    <li><b>Text ändern:</b> Doppelklick auf das Element (bei Klassen direkt in den Bereich Name, Attribute oder Methoden). Oder rechts unter „Eigenschaften“. <span class="kbd">Eingabetaste</span> = fertig, <span class="kbd">Umschalt</span>+<span class="kbd">Eingabetaste</span> = neue Zeile, <span class="kbd">Esc</span> = abbrechen.</li>
    <li><b>Verschieben und Größe:</b> Element mit der Maus ziehen. An den blauen Ecken die Größe ändern, an den Seitenmitten nur die Breite oder nur die Höhe.</li>
    <li><b>Verbinden:</b> Einen Pfeil wie ein Element aus der linken Leiste auf die Zeichenfläche <b>ziehen</b> (oder anklicken). Dann seine beiden Enden (blaue Punkte) auf die Elemente ziehen. Ein Ende auf freier Fläche loslassen = es bleibt dort lose. Bei Aggregation und Komposition gehört der Anfang <b>an das Teil</b>, das Ende <b>an das Ganze</b> (dort sitzt die Raute). Im Sequenzdiagramm: Nachricht anklicken, dann vom Sender zum Empfänger ziehen. <i>Oder schneller:</i> Element anklicken. An allen vier Seiten erscheinen runde Pfeile. Pfeil bis zum Ziel <b>ziehen</b> = Verbindung (an einem blauen Punkt am Ziel loslassen = genau dort andocken). Pfeil nur <b>anklicken</b> = neues Element in diese Richtung, schon verbunden. Im Sequenzdiagramm gibt es stattdessen den blauen runden Knopf mit ${ic('plus')}.</li>
    <li><b>Pfeile bearbeiten:</b> Pfeil anklicken. Über dem Pfeil erscheint eine kleine Leiste: Art, ${ic('swap')} Richtung umkehren, ${ic('corner')} rechtwinklig, ${ic('text')} Beschriftung, ${ic('x')} Löschen. Pfeil ziehen = Knick einfügen (rastet waagerecht/senkrecht ein). Doppelklick auf einen Knickpunkt = Knick entfernen. Runden Endpunkt auf ein anderes Element ziehen = umhängen, an eine Stelle am Rand ziehen = dort andocken, Doppelklick darauf = wieder automatisch. Beschriftungen und Multiplizitäten kannst du anfassen und verschieben. <b>Doppelklick direkt an einem Pfeil-Ende</b> = dort etwas hinschreiben, z. B. <b>1</b> oder <b>n</b> (im Aktivitäts- und Klassendiagramm). Verbundene Pfeile wandern mit, wenn du ein Element bewegst.</li>
    <li><b>Sequenzdiagramm:</b> Nachrichten am blauen Quadrat nach oben/unten ziehen oder rechts „${ic('chev-up')} früher“ / „${ic('chev-down')} später“ benutzen.</li>
    <li><b>Löschen:</b> <span class="kbd">Entf</span> oder der Mülleimer oben; „Mülleimer + Alles“ leert die ganze Zeichnung. <b>Rückgängig:</b> <span class="kbd">Strg</span>+<span class="kbd">Z</span>, wiederholen: <span class="kbd">Strg</span>+<span class="kbd">Y</span>.</li>
    <li><b>Mehrere markieren:</b> Auf freier Fläche einen Rahmen aufziehen – alle Elemente darin werden markiert. <span class="kbd">Umschalt</span> + Klick = einzelne dazunehmen/herausnehmen, <span class="kbd">Strg</span>+<span class="kbd">A</span> = alles. Dann eins davon ziehen oder die <span class="kbd">Pfeiltasten</span> benutzen = alle zusammen verschieben, <span class="kbd">Entf</span> = alle löschen.</li>
    <li><b>Farbe und Text:</b> Element(e) oder Pfeil markieren, dann links im Menü „Farbe“ oben umschalten: <b>Füllung</b> (Hintergrund des Elements), <b>Linie</b> (Farbe und Dicke von Rahmen bzw. Pfeil) oder <b>Text</b> (fett, kursiv, unterstrichen, Ausrichtung, Schriftgröße in px, Schriftfarbe). Farbfeld anklicken = einfärben, das rot durchgestrichene Feld = zurück zum Standard. Ohne eigene Schriftfarbe passt sich der Text automatisch an. Farben und Schrift werden bei der Kontrolle nicht bewertet.</li>
    <li><b>Freier Text:</b> Das Element „Text“ links setzt du überall hin, z. B. für <b>1</b>, <b>n</b> oder eine kurze Erklärung. Doppelklick = schreiben. Es wird bei der Kontrolle nicht bewertet.</li>
    <li><b>Ansicht:</b> <span class="kbd">Leertaste</span> gedrückt halten und ziehen (oder mit der mittleren Maustaste ziehen) = verschieben. <span class="kbd">Strg</span> + Mausrad = vergrößern/verkleinern. „Alles“ zeigt die ganze Zeichnung. Mit „Dunkel“ oben rechts wechselst du zum dunklen Aussehen, mit „Hell“ wieder zurück. <b>Seitenleisten:</b> Den schmalen Rand mit ${ic('grip')} neben einer Leiste ziehen = breiter/schmaler, Doppelklick darauf = Standardbreite. Das Leisten-Symbol oben in jeder Leiste klappt sie zu und wieder auf.</li>
    <li><b>Hinweis</b> zeigt Schritt für Schritt einen Tipp, ohne die ganze Lösung zu verraten. <b>Lösung prüfen</b> prüft deine Zeichnung. <b>Lösung anzeigen</b> öffnet die Musterlösung neben deiner Zeichnung.</li>
  </ol>
  <p>Deine Zeichnungen werden <b>automatisch gespeichert</b> (auf diesem PC). Gelöste Aufgaben werden in der Liste als „gelöst“ markiert.</p>
  <h3>Eigene Aufgaben (Reiter „Eigene“)</h3>
  <ol>
    <li>„Neue Aufgabe“: Titel eingeben, Diagrammart wählen und den Aufgabentext einfügen – z. B. aus einer alten IHK-Prüfung (im PDF markieren, <span class="kbd">Strg</span>+<span class="kbd">C</span>, im Programm <span class="kbd">Strg</span>+<span class="kbd">V</span>).</li>
    <li>„Musterlösung zeichnen“: Zeichne die Lösung einmal ab (z. B. nach den Lösungshinweisen). Beschrifte die Elemente mit den Wörtern aus der Aufgabe. Mit „Fertig“ geht es zurück zu deiner Übung.</li>
    <li>Danach übst du die Aufgabe wie jede andere. „Lösung prüfen“ vergleicht mit deiner Musterlösung. Ohne Musterlösung hilft „Mit KI prüfen“.</li>
    <li>„Aufgaben exportieren“ speichert alle eigenen Aufgaben in eine Datei – zum Weitergeben an Mitschüler oder für einen anderen PC.</li>
  </ol>
  <h3>Speichern und Öffnen (Knopf „Datei“ oben)</h3>
  <ul>
    <li><b>Zeichnung als Bild (PNG):</b> z. B. für deine Lernzettel oder zum Ausdrucken.</li>
    <li><b>Zeichnung als Datei:</b> kann später mit „Datei öffnen“ wieder geladen und weiterbearbeitet werden.</li>
    <li><b>Komplette Sicherung:</b> alle Zeichnungen, eigenen Aufgaben und dein Fortschritt in einer Datei. Auf einem anderen PC mit „Datei öffnen“ laden.</li>
  </ul>
  <h3>Mit KI prüfen (freiwillig)</h3>
  <p>„Mit KI prüfen“ lässt deine Zeichnung zusätzlich von einer KI bewerten – auch wenn deine Lösung anders aussieht als die Musterlösung. Unter „KI“ wählst du: <b>Aus</b> (Standard), <b>Lokal</b> (eine KI auf deinem PC) oder <b>Eigener Dienst</b> (Server-Adresse mit API-Schlüssel, Benutzername oder E-Mail-Adresse). Die Einrichtung steht im Ordner <code>lokale-ki</code> in der Datei README.md. Ohne KI funktioniert alles andere wie gewohnt. KI-Rückmeldungen können Fehler enthalten.</p>
  <h3>Spickzettel: ${esc(T.name)}</h3>
  <table>${rows}</table>
  <h3>So prüft das Programm</h3>
  <p>Das Programm vergleicht deine Zeichnung mit einer hinterlegten Musterlösung und festen Regeln. Elemente werden über ihre Beschriftung erkannt. Die Position spielt keine Rolle, außer bei der Reihenfolge der Nachrichten im Sequenzdiagramm. Einige alternative Lösungen sind hinterlegt (z. B. mit oder ohne Zusammenführungs-Raute, „*“ statt „0..*“). <b>Nicht jede richtige Lösung wird erkannt</b> – vergleiche im Zweifel selbst mit der Musterlösung.</p>`;
  $('#modal').hidden = false;
}
function closeModal() { $('#modal').hidden = true; }

/* ---------- Knöpfe ---------- */
$('#typeTabs').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) openTask(b.dataset.tab, LS.get('last.' + b.dataset.tab)); });
$('#taskMenuBtn').addEventListener('click', ev => { ev.stopPropagation(); taskMenuAuf(); });
$('#taskMenu').addEventListener('click', ev => {
  const b = ev.target.closest('[data-tid]'); if (!b) return;
  taskMenuAuf(false); $('#taskMenuBtn').focus();
  if (!App.task || b.dataset.tid !== App.task.id) openTask(App.tab, b.dataset.tid);
});
$('#taskMenu').addEventListener('keydown', ev => {
  const knoepfe = [...$('#taskMenu').querySelectorAll('[data-tid]')], i = knoepfe.indexOf(document.activeElement);
  if (ev.key === 'Escape') { ev.preventDefault(); taskMenuAuf(false); $('#taskMenuBtn').focus(); }
  else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); const n = knoepfe[(i + (ev.key === 'ArrowDown' ? 1 : -1) + knoepfe.length) % knoepfe.length]; if (n) n.focus(); }
  else if (ev.key === 'Home' || ev.key === 'End') { ev.preventDefault(); (ev.key === 'Home' ? knoepfe[0] : knoepfe[knoepfe.length - 1]).focus(); }
  else if (ev.key === 'Tab') taskMenuAuf(false);
});
$('#taskMenuBtn').addEventListener('keydown', ev => { if (ev.key === 'ArrowDown') { ev.preventDefault(); taskMenuAuf(true); } });
document.addEventListener('click', ev => { if (!$('#taskMenu').hidden && !ev.target.closest('.taskMenu')) taskMenuAuf(false); });
const stepTask = d => { const l = tasksForTab(App.tab), i = l.indexOf(App.task); openTask(App.tab, l[(i + d + l.length) % l.length].id); };
$('#btnPrev').onclick = () => stepTask(-1);
$('#btnNext').onclick = () => stepTask(1);
$('#mixChooser').addEventListener('click', ev => { const b = ev.target.closest('[data-mix]'); if (b) chooseMixType(b.dataset.mix); });
$('#btnHint').onclick = () => {
  const list = hintList();
  if (App.hintIdx >= list.length) { toast('Alle Hinweise sind schon sichtbar. Wenn du nicht weiterkommst, schau dir die Musterlösung an.'); return; }
  App.hintIdx++; App.collapsed = false; zeigeAufgabeKnopf(); renderHints();
  infoleisteOeffnen();
};
// Aufgabe und Hinweise stehen in der rechten Infoleiste: ist sie zugeklappt, wird sie geöffnet
function infoleisteOeffnen() {
  if (!LS.get('propsZu')) return;
  LS.set('propsZu', false); infoleisteAnwenden(); nachBreitenAenderung();
}
$('#btnCheck').onclick = runCheck;
$('#btnAI').onclick = aiCheck;
$('#rdAgain').onclick = runCheck;
$('#rdClose').onclick = () => { closeResult(); App.marks = null; render(); };
$('#btnSolution').onclick = () => App.solOpen ? closeSolution() : openSolution();
$('#spClose').onclick = closeSolution;
$('#btnReset').onclick = () => {
  if (!App.diagType || (!D.nodes.length && !D.edges.length)) return;
  pushUndo(); D.nodes = []; D.edges = []; App.sel = null; render(); renderProps(); persistSoon(); closeResult();
  toast('Zeichnung geleert. Mit Strg+Z (Rückgängig) holst du sie zurück.');
};
$('#btnCollapse').onclick = () => { App.collapsed = !App.collapsed; zeigeAufgabeKnopf(); if (!App.collapsed) infoleisteOeffnen(); };
$('#btnSelectMode').onclick = () => { if (App.mode === 'connect') endConnectMode(); };
$('#btnUndo').onclick = undo;
$('#btnRedo').onclick = redo;
$('#btnZoomIn').onclick = () => setZoom(App.zoom * 1.2);
// Zoom selbst eingeben: z. B. 150 oder 150 % – Eingabetaste übernimmt, Esc bricht ab
const zoomFeld = $('#zoomLabel');
zoomFeld.addEventListener('focus', () => zoomFeld.select());
function zoomUebernehmen() {
  const v = parseFloat(zoomFeld.value.replace(',', '.').replace('%', ''));
  if (!isNaN(v) && v > 0) setZoom(v / 100);
  zoomFeld.value = Math.round(App.zoom * 100) + '%';   // auf erlaubten Bereich (30–200 %) begrenzt
}
zoomFeld.addEventListener('keydown', ev => {
  if (ev.key === 'Enter') { ev.preventDefault(); zoomUebernehmen(); zoomFeld.blur(); }
  if (ev.key === 'Escape') { ev.preventDefault(); zoomFeld.value = Math.round(App.zoom * 100) + '%'; zoomFeld.blur(); }
});
zoomFeld.addEventListener('change', zoomUebernehmen);
$('#btnZoomOut').onclick = () => setZoom(App.zoom / 1.2);
$('#btnFit').onclick = zoomFit;
$('#btnDelete').onclick = deleteSelection;
$('#btnHelp').onclick = openHelp;

/* ---------- Aussehen: hell oder dunkel ---------- */
function setTheme(t) {
  if (t === 'dunkel') document.documentElement.dataset.theme = 'dunkel';
  else delete document.documentElement.dataset.theme;
  $('#btnTheme').innerHTML = t === 'dunkel' ? ic('sun') + ' Hell' : ic('moon') + ' Dunkel';
  LS.set('theme', t);
}
$('#btnTheme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dunkel' ? 'hell' : 'dunkel');
setTheme(LS.get('theme') === 'dunkel' ? 'dunkel' : 'hell');

/* ---------- Seitenleisten: Breite ziehen, Infoleiste zuklappen ---------- */
function nachBreitenAenderung() { ensureCanvasSize(); render(); }
/* Griff (el) zieht eine Leiste breiter/schmaler. richtung: +1 = Griff rechts der Leiste, -1 = links davon */
function ziehGriff(el, leiste, richtung, min, max, schluessel, zuruecksetzen) {
  el.addEventListener('pointerdown', ev => {
    if (ev.button !== 0) return;
    ev.preventDefault();
    const x0 = ev.clientX, w0 = leiste.getBoundingClientRect().width;
    el.setPointerCapture(ev.pointerId); el.classList.add('zieht'); document.body.classList.add('zieht-breite');
    const bewegen = e => { leiste.style.width = clamp(Math.round(w0 + richtung * (e.clientX - x0)), min, max) + 'px'; };
    const loslassen = () => {
      el.removeEventListener('pointermove', bewegen); el.removeEventListener('pointerup', loslassen); el.removeEventListener('pointercancel', loslassen);
      el.classList.remove('zieht'); document.body.classList.remove('zieht-breite');
      LS.set(schluessel, Math.round(leiste.getBoundingClientRect().width));
      nachBreitenAenderung();
    };
    el.addEventListener('pointermove', bewegen); el.addEventListener('pointerup', loslassen); el.addEventListener('pointercancel', loslassen);
  });
  el.addEventListener('dblclick', () => { LS.set(schluessel, null); zuruecksetzen(); nachBreitenAenderung(); });
}
function infoleisteAnwenden() {
  const zu = !!LS.get('propsZu'), w = LS.get('propsW'), t = $('#propsToggle');
  $('#propsPane').classList.toggle('zu', zu);
  $('#propsPane').style.width = !zu && w ? w + 'px' : '';
  $('#propsResizer').classList.toggle('aus', zu);
  t.innerHTML = leistenSymbol('rechts', !zu);
  t.title = zu ? 'Infoleiste wieder öffnen' : 'Infoleiste zuklappen'; t.setAttribute('aria-label', t.title);
}
$('#propsToggle').onclick = () => { LS.set('propsZu', !LS.get('propsZu')); infoleisteAnwenden(); nachBreitenAenderung(); };
ziehGriff($('#propsResizer'), $('#propsPane'), -1, 200, 640, 'propsW', infoleisteAnwenden);
ziehGriff($('#palResizer'), $('#palette'), 1, 150, 420, 'palW', renderPalette);
infoleisteAnwenden();

/* Trennlinie unter dem Aufgabentext: nach oben/unten ziehen = Höhe ändern, Doppelklick = Standardhöhe */
function aufgabeHoeheAnwenden() {
  const h = LS.get('taskH'), tb = $('#taskBody');
  tb.style.height = h ? h + 'px' : '';
  tb.style.maxHeight = h ? 'calc(100% - 90px)' : '';   // unten bleibt immer etwas Platz für die Infos
}
(function () {
  const griff = $('#taskResizer'), tb = $('#taskBody');
  griff.addEventListener('pointerdown', ev => {
    if (ev.button !== 0) return;
    ev.preventDefault();
    const y0 = ev.clientY, h0 = tb.getBoundingClientRect().height;
    const hMax = $('#propsPane').getBoundingClientRect().height - 90;
    tb.style.maxHeight = 'calc(100% - 90px)';
    griff.setPointerCapture(ev.pointerId); griff.classList.add('zieht'); document.body.classList.add('zieht-hoehe');
    const bewegen = e => { tb.style.height = clamp(Math.round(h0 + e.clientY - y0), 60, Math.max(60, hMax)) + 'px'; };
    const loslassen = () => {
      griff.removeEventListener('pointermove', bewegen); griff.removeEventListener('pointerup', loslassen); griff.removeEventListener('pointercancel', loslassen);
      griff.classList.remove('zieht'); document.body.classList.remove('zieht-hoehe');
      LS.set('taskH', Math.round(tb.getBoundingClientRect().height));
    };
    griff.addEventListener('pointermove', bewegen); griff.addEventListener('pointerup', loslassen); griff.addEventListener('pointercancel', loslassen);
  });
  griff.addEventListener('dblclick', () => { LS.set('taskH', null); aufgabeHoeheAnwenden(); });
  aufgabeHoeheAnwenden();
})();
$('#mClose').onclick = closeModal;
$('#modal').addEventListener('click', ev => { if (ev.target.id === 'modal') closeModal(); });

/* ---------- Start ---------- */
(function init() {
  const tab = LS.get('tab');
  const startTab = (tab && (tab === 'mixed' || tab === 'custom' || TYPES[tab])) ? tab : 'activity';
  openTask(startTab, LS.get('last.' + startTab));
  if (!LS.get('seenHelp')) { LS.set('seenHelp', true); setTimeout(openHelp, 300); }
})();

/* Schnittstelle für automatische Tests */
window.__uml = { persist: () => persistNow(), App, TASKS, buildSolution, CHECKERS, openTask, chooseMixType, runCheck, getD: () => D, setD: d => { D = d; ensureCanvasSize(); render(); renderProps(); }, render, svgPt };
