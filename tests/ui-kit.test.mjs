import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {TYPE, PANEL_PAD, HEIGHTS} from '../src/ui-layout.js';

// The kit's builders (src/ui-kit.js, phase 0 of the 1.0 interface) were never
// used by a screen and were removed in the clean-up of 14 December 2026. The
// stylesheet stays: the game loads it for the typeface, and the Builder's look
// is written against it. These tests hold the stylesheet and the fonts.

const CSS = fs.readFileSync(new URL('../src/ui-kit.css', import.meta.url), 'utf8');
// The stylesheet's rules as [selector list, body], comments and @font-face aside.
const RULES = [...CSS.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
 .map(m => [m[1].trim(), m[2]]).filter(([s]) => !s.startsWith('@font-face'));
const bodyOf = sel => RULES.filter(([s]) => s.split(',').map(x => x.trim()).includes(sel)).map(([, b]) => b).join(';');

test('every rule in the kit\'s stylesheet is scoped to .uk', () => {
 assert.ok(RULES.length > 20);
 for (const [sel] of RULES)
  for (const one of sel.split(',').map(s => s.trim()))
   assert.match(one, /^\.uk(?=[ .{>:]|$)/, `"${one}" is not scoped to .uk`);
});

test('the straightening wrappers never carry a colour, or the boxes would stand upright', () => {
 for (const [sel, body] of RULES) {
  const last = sel.split(',').map(s => s.trim().split(/[ >]+/).pop());
  if (last.some(s => /\.uk-(pi|u)$/.test(s))) assert.doesNotMatch(body, /background/, `${sel} sets a background`);
 }
});

// Square since 28 October 2026 (the owner: "remove our slanted box style for
// just regular squares everywhere"): until then the panel leaned -12 degrees,
// its wrapper +12 and the sheet as one. Nothing in the kit leans or rounds now.
test('the kit is square: nothing leans, no rounded corners', () => {
 for (const [sel, body] of RULES) {
  assert.doesNotMatch(body, /skew/, `${sel} leans`);
  for (const m of body.matchAll(/border-radius:([^;}]+)/g)) assert.match(m[1].trim(), /^0(px)?$|%/, `${sel} rounds its corners`);
 }
 for (const sel of ['.uk .uk-p', '.uk .uk-pi', '.uk .uk-sheet']) assert.match(bodyOf(sel), /transform:none/, sel);
});

test('the stylesheet keeps the layout rules\' sizes', () => {
 for (const [name, size] of Object.entries(TYPE)) assert.match(bodyOf(`.uk .uk-${name}`), new RegExp(`font-size:${size}px`), name);
 assert.match(bodyOf('.uk .uk-p'), new RegExp(`padding:${PANEL_PAD.y}px ${PANEL_PAD.x}px`));
 assert.match(bodyOf('.uk .uk-p.uk-row'), new RegExp(`height:${HEIGHTS.row}px`));
 assert.match(bodyOf('.uk .uk-p.uk-item'), new RegExp(`height:${HEIGHTS.item}px`));
 assert.match(bodyOf('.uk .uk-p.uk-tile'), new RegExp(`height:${HEIGHTS.tile}px`));
 // Selection is a square ring round the box (a box-shadow; until 28 October
 // 2026 drop shadows traced the slant), not a border or an inner box.
 assert.match(bodyOf('.uk .uk-p.uk-on'), /box-shadow:0 0 0 3px/);
 assert.doesNotMatch(bodyOf('.uk .uk-p.uk-on'), /border|outline|drop-shadow/);
 // The old stylesheet turns synthesis off page-wide; the kit needs the slant back.
 assert.match(bodyOf('.uk'), /font-synthesis:style/);
});

test('the typeface ships inside the build: two local woff2 files, nothing fetched', () => {
 const faces = [...CSS.matchAll(/@font-face\{([^}]*)\}/g)].map(m => m[1]);
 assert.deepEqual(faces.map(f => /font-weight:(\d+)/.exec(f)[1]).sort(), ['700', '800']);
 for (const f of faces) {
  assert.match(f, /font-family:"Saira Condensed"/);
  const url = /url\("([^"]+)"\)/.exec(f)[1];
  assert.match(url, /^\.\/fonts\/[a-z0-9-]+\.woff2$/, 'a file beside the source, which the build inlines');
  const bytes = fs.readFileSync(new URL(url, new URL('../src/', import.meta.url)));
  assert.equal(bytes.subarray(0, 4).toString('latin1'), 'wOF2', `${url} is a woff2 file`);
  assert.ok(bytes.length < 40000, `${url} stays a Latin subset (${bytes.length} bytes)`);
 }
 assert.doesNotMatch(CSS, /https?:\/\//);
 // The licence travels with the files.
 assert.match(fs.readFileSync(new URL('../src/fonts/OFL.txt', import.meta.url), 'utf8'), /SIL OPEN FONT LICENSE Version 1\.1/);
});
