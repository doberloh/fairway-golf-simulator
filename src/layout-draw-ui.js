// THE COURSE-DRAWING SCREEN (piece 6, part 6, step 3; the owner: "allow the user to 'draw the
// course layout' instead of choosing a shape ... The game would then try its best to make that
// layout"; "let the user draw each hole on a canvas or only draw a rough shape of the whole
// course"). DOM only: no three.js and nothing from main.js, so the Course studio (main.js) and the
// Builder's Generate door (builder/door-generate.js) open the same screen.
//
// The screen is the plot seen from above, the way up the round's own course map shows it (the
// drawing's top is the map's top, its left edge the map's left: hole-finder.js `drawTargets`,
// THE ORIENTATION). One canvas, two modes: one line for the whole course (the default; drawing
// again replaces it), or a line for each hole, added one drag at a time up to the course's hole
// count. What it hands back is the setting's string (layout-drawing.js), '' for no drawing.
//
// Its styles travel with it (one <style> block, the game's colours where the page has them), since
// the Builder is a page of its own that does not load the game's sheets.

import {parseDrawing, encodeDrawing, simplifyStroke, holeShare, CONTINUOUS_POINTS, DRAWING_MAX_HOLES} from './layout-drawing.js';

const TAU = Math.PI * 2;
const STYLE_ID = 'layoutDrawStyle';
const CSS = `
.ldraw{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(4,8,12,.78);backdrop-filter:blur(4px);font-family:"Saira Condensed",var(--font-ui,system-ui),sans-serif;color:var(--ink,#eafaf6)}
.ldraw-card{display:flex;flex-direction:column;gap:8px;box-sizing:border-box;width:min(720px,100vw);height:min(860px,100dvh);padding:12px 14px;background:linear-gradient(var(--panel,rgba(9,30,28,.96)),var(--panel,rgba(9,30,28,.96))),#08171a;border:1px solid var(--line,rgba(94,234,212,.28));border-radius:0}
.ldraw-head{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.ldraw-head h2{margin:0;font-size:20px;letter-spacing:.04em;text-transform:uppercase;flex:1 1 auto}
.ldraw-modes{display:flex}
.ldraw button{font:inherit;font-size:14px;letter-spacing:.04em;text-transform:uppercase;padding:7px 12px;min-height:36px;border-radius:0;border:1px solid var(--line,rgba(94,234,212,.4));background:rgba(255,255,255,.06);color:var(--ink,#eafaf6);cursor:pointer}
.ldraw button:disabled{opacity:.4;cursor:default}
.ldraw button[aria-pressed="true"]{background:var(--a1,#5eead4);color:var(--on-hot,#062320);border-color:var(--a1,#5eead4)}
.ldraw button.ldraw-done{background:var(--hot,#fde68a);color:var(--on-hot,#062320);border-color:var(--hot,#fde68a);font-weight:700}
.ldraw-note{margin:0;font-family:var(--font-ui,system-ui),sans-serif;font-size:13px;line-height:1.4;color:var(--soft,#a7d8cf)}
.ldraw-note.ldraw-warn{color:var(--hot,#fde68a)}
.ldraw-stage{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
.ldraw-canvas{display:block;touch-action:none;cursor:crosshair;border:1px solid var(--line,rgba(94,234,212,.4));background:#3d5a33}
.ldraw-foot{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.ldraw-foot .ldraw-count{flex:1 1 auto;font-size:15px;letter-spacing:.04em;text-transform:uppercase}
@media (max-height:500px){.ldraw-card{flex-direction:row;width:100vw;height:100dvh;padding:6px 10px;gap:10px}.ldraw-side{display:flex;flex-direction:column;gap:6px;flex:1 1 0;min-width:0;overflow:hidden}.ldraw-stage{order:-1;flex:0 0 auto;height:calc(100dvh - 14px);width:min(calc(100dvh - 14px),55vw)}.ldraw-head h2{font-size:16px}.ldraw button{min-height:32px;padding:5px 9px}.ldraw-note{font-size:12px}}
@media (min-height:501px){.ldraw-side{display:contents}.ldraw-stage{order:1}.ldraw-foot{order:2}}
`;

function addStyle(doc) {
  if (doc.getElementById(STYLE_ID)) return;
  const s = doc.createElement('style');
  s.id = STYLE_ID; s.textContent = CSS;
  doc.head.appendChild(s);
}

// Paints a drawing (a parsed one) on a 2D context w x h: the faint grid, the sea's edge, the
// line(s) with a start and an end dot, the hole numbers. `holes` numbers a continuous line by equal
// shares (the finder weights them by the holes' lengths, so the game's are near these, not on them).
function paint(ctx, w, h, d, {holes = 0, grid = true, coast = false, live = null, small = false} = {}) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#3d5a33'; ctx.fillRect(0, 0, w, h);
  if (coast) {
    const g = ctx.createLinearGradient(0, 0, w * .12, 0);
    g.addColorStop(0, 'rgba(79,138,166,.9)'); g.addColorStop(1, 'rgba(79,138,166,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w * .12, h);
  }
  if (grid) {
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
    for (let k = 1; k < 8; k++) {
      const x = Math.round(k / 8 * w) + .5, y = Math.round(k / 8 * h) + .5;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }
  const at = p => [p.x * w, p.y * h], u = Math.min(w, h) / 400;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const stroke = (line, colour, width) => {
    if (!line?.length) return;
    ctx.strokeStyle = colour; ctx.lineWidth = width;
    ctx.beginPath();
    line.forEach((p, i) => { const [x, y] = at(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
  };
  const dot = (p, colour, r) => { const [x, y] = at(p); ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const label = (p, text) => {
    if (small) return;
    const [x, y] = at(p), r = Math.max(8, 9 * u);
    ctx.fillStyle = 'rgba(6,35,32,.88)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fde68a'; ctx.font = `700 ${Math.round(r * 1.15)}px system-ui,sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + .5);
  };
  const width = small ? Math.max(2, 3 * u) : Math.max(3, 5 * u), end = small ? Math.max(2, 3 * u) : Math.max(4, 6 * u);
  if (d?.mode === 'c') {
    const line = d.lines[0];
    stroke(line, 'rgba(0,0,0,.35)', width + 3);
    stroke(line, '#f4f1de', width);
    dot(line[0], '#6ee38c', end); dot(line[line.length - 1], '#fca5a5', end);
    for (let i = 0; i < holes; i++) { const sh = holeShare(d, i, holes); if (sh) label(sh.start, String(i + 1)); }
  } else if (d?.mode === 'h') {
    d.lines.forEach(line => { stroke(line, 'rgba(0,0,0,.35)', width + 3); stroke(line, '#f4f1de', width); });
    d.lines.forEach((line, i) => { if (!line.length) return; dot(line[line.length - 1], '#fca5a5', end); label(line[0], String(i + 1)); });
  }
  if (live?.length > 1) stroke(live, 'rgba(253,230,138,.9)', width);
}

// A thumbnail of a drawing (the setting's string) on a canvas, at the canvas's own pixel size.
// Returns whether there was a drawing to show; with none the canvas is left blank (cleared).
export function drawingThumb(canvas, str, {coast = false} = {}) {
  const ctx = canvas?.getContext?.('2d');
  if (!ctx) return false;
  const d = parseDrawing(str);
  if (!d) { ctx.clearRect(0, 0, canvas.width, canvas.height); return false; }
  paint(ctx, canvas.width, canvas.height, d, {grid: false, coast, small: true});
  return true;
}

// Opens the screen. `value` the drawing now ('' for none), `holes` the course's hole count (9 or
// 18), `coast` true where the landscape has a sea side (it is the screen's left edge). `onDone`
// gets the new string; `onCancel` nothing. Returns {close}.
export function openLayoutDrawing({value = '', holes = 18, coast = false, onDone = () => {}, onCancel = () => {}, doc = globalThis.document} = {}) {
  addStyle(doc);
  const n = Math.max(1, Math.min(DRAWING_MAX_HOLES, Math.floor(Number(holes)) || 18));
  const start = parseDrawing(value);
  // The state: the mode and the lines as stored (parsed back from the string, so the screen shows
  // exactly what the setting will hold). Per-hole lines past the course's count are dropped.
  let mode = start?.mode ?? 'c';
  let lines = start ? start.lines.map(l => l.slice()) : [];
  if (mode === 'h') lines = lines.slice(0, n);
  let armed = false;// a mode switch that would clear a drawing waits for a second press
  const encoded = () => encodeDrawing({mode, lines: mode === 'c' ? (lines[0] ? [lines[0]] : []) : lines});
  const parsed = () => parseDrawing(encoded());

  const make = (tag, attrs = {}, text) => { const e = doc.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text != null) e.textContent = text; return e; };
  const root = make('div', {class: 'ldraw', id: 'layoutDrawSheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Draw the course layout'});
  const card = make('div', {class: 'ldraw-card'});
  const side = make('div', {class: 'ldraw-side'});
  const head = make('div', {class: 'ldraw-head'});
  head.append(make('h2', {}, 'Draw the course layout'));
  const modes = make('div', {class: 'ldraw-modes', role: 'group', 'aria-label': 'How to draw'});
  const modeC = make('button', {type: 'button', id: 'layoutDrawModeC'}, 'One line'), modeH = make('button', {type: 'button', id: 'layoutDrawModeH'}, 'A line a hole');
  modes.append(modeC, modeH); head.append(modes);
  const note = make('p', {class: 'ldraw-note', id: 'layoutDrawNote'});
  const sea = coast ? make('p', {class: 'ldraw-note'}, 'The sea is along the left edge.') : null;
  const stage = make('div', {class: 'ldraw-stage'});
  const canvas = make('canvas', {class: 'ldraw-canvas', id: 'layoutDrawCanvas', 'aria-label': 'The course seen from above, the way up the course map shows it. Press and drag to draw.', tabindex: '-1'});
  stage.append(canvas);
  const foot = make('div', {class: 'ldraw-foot'});
  const count = make('span', {class: 'ldraw-count', id: 'layoutDrawCount', 'aria-live': 'polite'});
  const undo = make('button', {type: 'button', id: 'layoutDrawUndo'}, 'Undo');
  const clear = make('button', {type: 'button', id: 'layoutDrawClear'}, 'Clear');
  const cancel = make('button', {type: 'button', id: 'layoutDrawCancel'}, 'Cancel');
  const done = make('button', {type: 'button', id: 'layoutDrawDone', class: 'ldraw-done'}, 'Done');
  foot.append(count, undo, clear, cancel, done);
  side.append(head, note);
  if (sea) side.append(sea);
  side.append(foot);
  card.append(side, stage);
  root.append(card);
  doc.body.appendChild(root);

  const MAIN_NOTE = 'Hole 1 starts where your line starts. The game follows your drawing as well as the land allows. The top is the top of the course map.';
  function words() {
    const d = parsed();
    modeC.setAttribute('aria-pressed', String(mode === 'c')); modeH.setAttribute('aria-pressed', String(mode === 'h'));
    note.classList.toggle('ldraw-warn', armed);
    note.textContent = armed ? 'Press again to switch: your drawing will be cleared.'
      : mode === 'c' ? `${MAIN_NOTE} Draw one line through the whole course; drawing again replaces it.`
        : `${MAIN_NOTE} Draw each hole from tee to green, in order. Holes you do not draw are left to the land.`;
    count.textContent = mode === 'c' ? (d ? `One line · ${n} holes along it` : 'Not drawn: the land decides')
      : lines.length >= n ? `All ${n} holes drawn` : `Hole ${lines.length + 1} of ${n}`;
    if (mode === 'h' && !lines.length) count.textContent = `Hole 1 of ${n}`;
    undo.disabled = !lines.length; clear.disabled = !lines.length;
  }

  // The canvas is square, as large as its stage allows, at the screen's pixel ratio.
  let side_ = 0, live = null;
  const ctx = canvas.getContext('2d');
  function redraw() {
    const r = Math.min(3, globalThis.devicePixelRatio || 1), px = Math.max(1, Math.round(side_ * r));
    if (canvas.width !== px) { canvas.width = px; canvas.height = px; }
    paint(ctx, px, px, parsed(), {holes: n, coast, live: live?.length ? live.map(p => ({x: p.x, y: p.y})) : null});
    words();
  }
  function fit() {
    const box = stage.getBoundingClientRect();
    const s = Math.max(120, Math.floor(Math.min(box.width, box.height) - 2));
    if (s !== side_) { side_ = s; canvas.style.width = s + 'px'; canvas.style.height = s + 'px'; }
    redraw();
  }
  const ro = globalThis.ResizeObserver ? new ResizeObserver(fit) : null;
  ro?.observe(stage);

  // Drawing: press and drag, any pointer (mouse, touch, pen), the pointer captured so a stroke
  // leaving the canvas still ends.
  let pointer = null, raw = [];
  const unitOf = e => { const b = canvas.getBoundingClientRect(); return {x: Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y: Math.min(1, Math.max(0, (e.clientY - b.top) / b.height))}; };
  canvas.addEventListener('pointerdown', e => {
    // Focus comes to the canvas (its pointerdown is cancelled, so the browser moves none): left
    // on Done, which has it when the screen opens, a Space or Enter after drawing pressed Done.
    canvas.focus?.({preventScroll: true});
    if (pointer !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (mode === 'h' && lines.length >= n) return;
    pointer = e.pointerId; raw = [unitOf(e)]; armed = false;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* a pointer gone before capture still draws */ }
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId !== pointer) return;
    for (const ev of e.getCoalescedEvents?.() ?? [e]) raw.push(unitOf(ev));
    live = raw; redraw();
  });
  const finish = e => {
    if (e.pointerId !== pointer) return;
    pointer = null; live = null;
    if (e.type === 'pointerup') raw.push(unitOf(e));
    if (mode === 'c') {
      const line = simplifyStroke(raw, CONTINUOUS_POINTS[1]);
      const s = encodeDrawing({mode: 'c', lines: [line]});
      if (s) lines = [parseDrawing(s).lines[0]];
    } else if (lines.length < n) {
      const s = encodeDrawing({mode: 'h', lines: [raw]});
      if (s) lines.push(parseDrawing(s).lines[0]);
    }
    raw = []; redraw();
  };
  canvas.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', finish);

  const setMode = m => {
    if (m === mode) { armed = false; return redraw(); }
    if (lines.length && !armed) { armed = true; return redraw(); }
    armed = false; mode = m; lines = []; redraw();
  };
  modeC.onclick = () => setMode('c');
  modeH.onclick = () => setMode('h');
  undo.onclick = () => { armed = false; lines.pop(); while (mode === 'h' && lines.length && !lines[lines.length - 1].length) lines.pop(); redraw(); };
  clear.onclick = () => { armed = false; lines = []; redraw(); };

  let closed = false;
  // The window, captured: the first stop on a key's way down. Not first among listeners there:
  // ones added earlier at the same place hear a key before this one, so the game's captured
  // window listeners (main.js's menu keys, the Builder's commands in builder/menu.js) return
  // while #layoutDrawSheet is in the document (R grew the landscape under it, 11 December 2026).
  const keyTarget = doc.defaultView ?? doc;
  function close() {
    if (closed) return;
    closed = true; ro?.disconnect();
    keyTarget.removeEventListener('keydown', onKey, true);
    root.remove();
  }
  // No key reaches the page under the screen (captured first): R would grow the landscape under
  // it, Escape close the settings. Escape cancels the screen; Tab, Enter and Space still work on
  // its own buttons (their default actions are kept).
  function onKey(e) {
    e.stopImmediatePropagation();
    // On the canvas, Space and Enter do nothing (Space would scroll the screen).
    if (e.target === canvas && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); return; }
    if (e.key !== 'Escape') return;
    e.preventDefault();
    close(); onCancel();
  }
  keyTarget.addEventListener('keydown', onKey, true);
  cancel.onclick = () => { close(); onCancel(); };
  done.onclick = () => { const s = encoded(); close(); onDone(s); };
  root.addEventListener('pointerdown', e => { if (e.target === root) e.preventDefault(); });

  fit();
  // A first frame's layout may not be settled yet (a sheet just added); fit once more after it.
  (globalThis.requestAnimationFrame ?? (f => setTimeout(f, 16)))(fit);
  done.focus?.({preventScroll: true});
  return {close};
}
