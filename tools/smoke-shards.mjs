#!/usr/bin/env node
// The whole smoke run, several journeys at a time (4 December 2026).
//
// `node tools/smoke.mjs` plays its 51 journeys one after another: 24 minutes
// on the development desktop. This runs the same journeys in a few smoke
// processes side by side, each given its share with `--only`, and then runs
// any journey that failed once more by itself, so a journey that only failed
// because the machine was busy is told apart from one that is broken.
//
//   node tools/smoke-shards.mjs                  three at a time, the built game
//   node tools/smoke-shards.mjs --shards 4
//   node tools/smoke-shards.mjs --file bench/ab/some/index.html
//
// ONLY WITH NO GAME ON THE CARD (AGENTS.md, *One job at a time while the owner
// games*): several browsers at once is exactly what that rule forbids beside
// a game, so this refuses and names the one-at-a-time command instead.
//
// The online journeys stay together in one share, one after another: they
// wait on each other's screens with short limits and are the first to fail
// on a busy machine. Each smoke process picks its own free ports and reads
// the game by file://, so the shares do not meet.
//
// It changes nothing about what a journey checks: a journey passes here only
// if `tools/smoke.mjs --only <it>` passes.
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {look, GAME} from './gpu-gate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SMOKE = path.join(ROOT, 'tools', 'smoke.mjs');
const LOGS = path.join(ROOT, 'bench', 'shots', 'smoke');
const argv = process.argv.slice(2);
const option = name => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : null; };

// The split, pure: the online journeys in the first share, the rest dealt
// round the others in the list's own order. One share: everything, in order.
export function sharesOf(names, count) {
 const n = Math.max(1, Math.min(count, names.length));
 if (n === 1) return [names.slice()];
 const shares = Array.from({length: n}, () => []);
 // With no online journey, every share takes its turn; with some, the first
 // share is theirs and the rest go round the others.
 const first = names.some(name => /^online/.test(name)) ? 1 : 0;
 let next = 0;
 for (const name of names) {
  if (/^online/.test(name)) shares[0].push(name);
  else shares[first + next++ % (n - first)].push(name);
 }
 return shares.filter(s => s.length);
}

// What one smoke process said: its last line, and the journeys it failed.
export function readRun(text) {
 const last = text.trim().split('\n').pop() ?? '';
 const m = /(\d+) of (\d+) journeys passed/.exec(last);
 const failed = /FAILED: (.*)$/.exec(last)?.[1].split(',').map(s => s.trim()).filter(Boolean) ?? [];
 return {passed: m ? +m[1] : 0, total: m ? +m[2] : 0, failed, finished: !!m, last};
}

function run(names, log, extra) {
 return new Promise(resolve => {
  const out = fs.createWriteStream(log);
  const child = spawn(process.execPath, [SMOKE, '--only', names.join(','), ...extra], {cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe']});
  child.stdout.pipe(out); child.stderr.pipe(out);
  child.on('close', () => out.end(() => resolve(readRun(fs.readFileSync(log, 'utf8')))));
 });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 const count = Math.max(1, Math.min(6, Number(option('shards') ?? 3) || 3));
 const extra = option('file') ? ['--file', option('file')] : [];
 const card = look(10);
 if ((card.load?.top?.util ?? 0) >= GAME) {
  console.error(`A game is on the card (${card.load.top.name ?? 'a program'} at ${card.load.top.util}%): one job at a time.\nRun the journeys one after another instead:  node tools/smoke.mjs`);
  process.exit(2);
 }
 const list = spawnSync(process.execPath, [SMOKE, '--list'], {cwd: ROOT, encoding: 'utf8'});
 const names = list.stdout.split('\n').map(l => l.trim().split(/\s+/)[0]).filter(Boolean);
 if (!names.length) { console.error('tools/smoke.mjs --list named no journey.'); process.exit(1); }
 fs.mkdirSync(LOGS, {recursive: true});
 const shares = sharesOf(names, count), started = Date.now();
 console.log(`${names.length} journeys in ${shares.length} shares (${shares.map(s => s.length).join(', ')}); logs in bench/shots/smoke/shard-*.log`);
 const runs = await Promise.all(shares.map((s, i) => run(s, path.join(LOGS, `shard-${i + 1}.log`), extra)));
 let passed = 0;
 const failed = [], unfinished = [];
 runs.forEach((r, i) => {
  console.log(`  share ${i + 1}: ${r.last}`);
  passed += r.passed; failed.push(...r.failed);
  if (!r.finished) unfinished.push(i + 1);
 });
 // A second go, alone, for whatever failed beside the others.
 const broken = [];
 for (const name of failed) {
  const r = await run([name], path.join(LOGS, `shard-again-${name}.log`), extra);
  console.log(`  ${name}, alone: ${r.last}`);
  if (r.failed.length || !r.finished) broken.push(name); else passed++;
 }
 const seconds = Math.round((Date.now() - started) / 1000);
 const again = failed.filter(n => !broken.includes(n));
 console.log(`${passed} of ${names.length} journeys passed in ${seconds}s`
  + (again.length ? ` · failed beside the others and passed alone: ${again.join(', ')}` : '')
  + (broken.length ? ` · FAILED twice: ${broken.join(', ')}` : '')
  + (unfinished.length ? ` · share ${unfinished.join(', ')} did not finish: read its log` : ''));
 process.exit(broken.length || unfinished.length ? 1 : 0);
}
