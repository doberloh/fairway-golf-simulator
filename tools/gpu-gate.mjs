// The graphics card's gate (AGENTS.md, *One job at a time while the owner
// games; otherwise no limit*). A GPU run a tool starts goes through `gpuGate`
// first, and `logRun` afterwards.
//
// WHY: a busy card is how a script can tell the owner is playing. Since 19
// November 2026 the owner's rule is permanent: one job at a time while a game
// runs, otherwise no limit and no asking. So the gate no longer caps or spaces
// runs by default (it did, from the October crashes; RULES_HISTORY.md).
//
// Two kinds of caller:
// - a job that only needs to run (`whileGaming: 'alone'`, tools/gpu-run.mjs):
//   a game on the card lets it start when no other graphics job is running;
// - a job that MEASURES frames (frame-ab and the other frame tools; the
//   default, `'refuse'`): a game would skew every timing, so it waits for the
//   card to be quiet -- under `utilMax` of real work for the whole look
//   (`look` says what "work" is and why it is not nvidia-smi's figure), no one
//   program taking 15% (a game), below `tempMax`. Busy: wait a minute and look
//   again, for at most an hour, then give up.
// `cap` and `restMin` remain for a caller that wants them; both default off.
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {holdCard} from './gpu-lock.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1'), '..');
// Git-ignored: a record for the owner, not source.
export const LOG = path.join(ROOT, 'bench', 'ab', 'gpu-runs.jsonl');

const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

export function readCard() {
 const line = execSync('nvidia-smi --query-gpu=utilization.gpu,temperature.gpu,memory.used --format=csv,noheader,nounits',
  {encoding: 'utf8'}).trim().split(/\r?\n/)[0];
 const [util, temp, mem] = line.split(',').map(s => Number(s.trim()));
 return {util, temp, mem};
}

// WHAT THE CARD IS DOING, NOT HOW SLOWLY IT IS IDLING (13 November 2026; the
// owner: "Fix the gate"). The gate read nvidia-smi's busy figure, which is
// the share of time the card was busy AT ITS CURRENT CLOCK. This card idles
// in a low power state at a third of its clock (P5, 810 MHz for 2,520), and
// there a launcher's animation and a chat window read 18 to 50%: the gate
// stood shut for most of a day on a card doing about 6% of anything, and the
// reading was taken for the owner at the machine (docs/SURROUNDINGS.md, *What
// the gate has been reading*). Windows keeps the real account: the GPU
// Engine counters, each program's share of each engine, which do not move
// with the clock. So:
//
//  - the card's WORK is the sum of every program's share (every engine, both
//    adapters), the highest of the samples taken two seconds apart;
//  - A GAME is one program taking GAME percent or more by itself (a desktop's
//    programs take one to four each), and it refuses the run whatever the
//    total and whatever limit the run asked for: that is what "the owner is
//    playing" looks like, which is the thing the gate is for;
//  - where the counters cannot be read (another system, a failed call) the
//    gate falls back to nvidia-smi's figure, as it was, and says so.
//
// PLACED: 15%. Pure, so it is tested: tests/gpu-gate.test.mjs.
export const GAME = 15;
// `lines`: "sample|instance name|value" for each counter, as COUNTERS prints
// them; `names`: {pid: program}. Returns the highest total seen, and the
// busiest single program in any sample.
export function loadFrom(lines, names = {}) {
 const samples = new Map();
 for (const line of lines) {
  const [k, instance, value] = line.split('|'), v = Number(value), pid = /pid_(\d+)/.exec(instance || '')?.[1];
  if (!pid || !(v > 0)) continue;
  const by = samples.get(k) ?? new Map(); samples.set(k, by);
  by.set(pid, (by.get(pid) ?? 0) + v);
 }
 let util = 0, top = {pid: null, name: null, util: 0};
 for (const by of samples.values()) {
  let total = 0;
  for (const [pid, v] of by) { total += v; if (v > top.util) top = {pid: Number(pid), name: names[pid] ?? null, util: v}; }
  util = Math.max(util, total);
 }
 return {util: Math.round(util * 10) / 10, top: {...top, util: Math.round(top.util * 10) / 10}, samples: samples.size};
}
// May a run start? `load`: loadFrom's answer, or null where only nvidia-smi could be read (`smi`, its figure).
// `whileGaming`: 'refuse' (a measurement: wait for a quiet card) or 'alone' (the
// owner's rule: one job may run beside a game, never two).
export function mayStart({load, smi, temp, utilMax, tempMax, others = 0, whileGaming = 'refuse'}) {
 if (whileGaming === 'alone') {
  const gaming = load ? load.top.util >= GAME : smi >= utilMax;
  return gaming && others ? {ok: false, why: 'a game is on the card and another graphics job is running: one at a time while the owner games'} : {ok: true};
 }
 if (others) return {ok: false, why: 'another graphics job is on the card'};
 if (temp >= tempMax) return {ok: false, why: `the card is at ${temp} °C (limit ${tempMax})`};
 if (!load) return smi < utilMax ? {ok: true} : {ok: false, why: `nvidia-smi reads ${smi}% busy (limit ${utilMax}; the real counters could not be read)`};
 if (load.top.util >= GAME) return {ok: false, why: `${load.top.name ?? 'a program'} is taking ${load.top.util}% of the card by itself: a game`};
 if (load.util >= utilMax) return {ok: false, why: `the card is doing ${load.util}% (limit ${utilMax})`};
 return {ok: true};
}

// ROOM IN MEMORY (29 November 2026; the owner, starting the 1.0 work: a job
// beside a game is to be "low usage and be memory and overhead aware to not
// crash things"). The card is half of what a job needs; the other half is
// memory. Windows refuses a program more memory when the COMMIT runs out --
// what every program has been promised, against RAM plus the page file --
// and it runs out long before RAM reads full: that evening the machine had
// 4.6 GB of RAM free and 6.9 GB of commit left of 63, with a game, a browser
// and the chat app open. Test files have died of it before ("Fatal process
// out of memory", with the commit short and RAM to spare).
//
//  - 'none': do not start a job; wait, or tell the owner;
//  - 'tight': one job in its lightest form -- one test file, one build, one
//    smoke journey, one capture at screen size; never a whole test suite or
//    every journey. (With a game open this is the usual reading, and the
//    owner allows testing and graphics work beside a game: tight is not a
//    stop.)
//  - 'ok': any one job.
//
// PLACED, all three figures (GB): nothing measured what each kind of job
// needs. Pure, so it is tested: tests/gpu-gate.test.mjs.
export const ROOM = {free: 2, commit: 4, tight: 8};
// `free`: RAM not in use; `commitLeft`: commit not yet promised, null where
// it cannot be read (another system), and then only `free` decides.
export function roomFor({free, commitLeft = null}) {
 if (free < ROOM.free) return {room: 'none', why: `${free} GB of memory free (under ${ROOM.free})`};
 if (commitLeft != null && commitLeft < ROOM.commit) return {room: 'none', why: `${commitLeft} GB of commit left (under ${ROOM.commit})`};
 if (commitLeft != null && commitLeft < ROOM.tight) return {room: 'tight', why: `${commitLeft} GB of commit left (under ${ROOM.tight})`};
 return {room: 'ok'};
}
// The machine's memory now, in GB. Commit is Windows' own figure (its limit
// and what is left of it); elsewhere it is null.
export function readMemory() {
 const gb = bytes => Math.round(bytes / 2 ** 30 * 10) / 10;
 const mem = {total: gb(os.totalmem()), free: gb(os.freemem()), commitLimit: null, commitLeft: null};
 if (process.platform !== 'win32') return mem;
 try {
  const script = '$o = Get-CimInstance Win32_OperatingSystem; "$($o.TotalVirtualMemorySize)|$($o.FreeVirtualMemory)"';
  const out = execSync(`powershell -NoProfile -NonInteractive -EncodedCommand ${Buffer.from(script, 'utf16le').toString('base64')}`, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 30000});
  const [limit, left] = out.trim().split('|').map(Number);
  // Both are in kilobytes.
  if (limit > 0 && left >= 0) { mem.commitLimit = gb(limit * 1024); mem.commitLeft = gb(left * 1024); }
 } catch { /* no commit figure: `free` decides alone */ }
 return mem;
}

// Windows' own account, over `seconds`: one call, a sample every two seconds.
const COUNTERS = seconds => `$ErrorActionPreference='Stop'
$s = Get-Counter '\\GPU Engine(*)\\Utilization Percentage' -SampleInterval 2 -MaxSamples ${Math.max(1, Math.round(seconds / 2))}
$k = 0; $pids = @{}
foreach ($set in $s) { foreach ($c in $set.CounterSamples) { if ($c.CookedValue -gt 0.01) { "$k|$($c.InstanceName)|$([math]::Round($c.CookedValue, 2))"; if ($c.InstanceName -match 'pid_(\\d+)') { $pids[$Matches[1]] = 1 } } }; $k++ }
foreach ($p in $pids.Keys) { $n = (Get-Process -Id $p -ErrorAction SilentlyContinue).ProcessName; if ($n) { "name|$p|$n" } }`;
export function readLoad(seconds = 30) {
 if (process.platform !== 'win32') return null;
 try {
  const out = execSync(`powershell -NoProfile -NonInteractive -EncodedCommand ${Buffer.from(COUNTERS(seconds), 'utf16le').toString('base64')}`, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: (seconds + 30) * 1000});
  const lines = out.split(/\r?\n/).filter(Boolean), names = {};
  for (const l of lines) if (l.startsWith('name|')) { const [, pid, name] = l.split('|'); names[pid] = name; }
  const load = loadFrom(lines.filter(l => !l.startsWith('name|')), names);
  return load.samples ? load : null;
 } catch { return null; }
}

// The card over `seconds`: its real work (`load`, null where it cannot be
// read), nvidia-smi's own figure beside it (`smi`, the highest of the
// readings before and after), and the highest temperature. `util` is the
// figure the gate judges by: the real work where there is one.
export function look(seconds = 30) {
 const before = readCard(), load = readLoad(seconds);
 // (No real account: fifteen nvidia-smi readings two seconds apart, as it was.)
 let smi = before.util, temp = before.temp, mem = before.mem;
 if (!load) for (let i = 1; i < seconds / 2; i++) { sleep(2000); const r = readCard(); smi = Math.max(smi, r.util); temp = Math.max(temp, r.temp); mem = Math.max(mem, r.mem); }
 const after = readCard();
 smi = Math.max(smi, after.util); temp = Math.max(temp, after.temp); mem = Math.max(mem, after.mem);
 return {util: load ? load.util : smi, temp, mem, smi, load};
}

// GPU JOBS SOMEBODY ELSE STARTED (the cartoon-overhaul goal, 25 October 2026).
// Two goals can run at once in two folders, and each keeps its own log, so a
// log cannot say the other one is drawing. The card's own process list can: a
// Playwright browser or a Blender that is not ours is another goal's job. The
// owner's ordinary desktop Chrome is not counted -- it is always there.
export function foreignJobs(ours = new Set()) {
 let out = '';
 try { out = execSync('nvidia-smi --query-compute-apps=pid,process_name --format=csv,noheader', {encoding: 'utf8'}); }
 catch { return []; }
 return out.split(/\r?\n/).filter(Boolean).map(l => { const [pid, ...name] = l.split(','); return {pid: Number(pid), name: name.join(',').trim()}; })
  .filter(p => !ours.has(p.pid) && /ms-playwright|chrome-headless|headless_shell|blender/i.test(p.name));
}

export function runs() {
 try { return fs.readFileSync(LOG, 'utf8').split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l)); }
 catch { return []; }
}

export function gpuGate({goal, cap = Infinity, restMin = 0, utilMax = 10, tempMax = 60, giveUpMin = 60, lookSeconds = 30, whileGaming = 'refuse'} = {}) {
 if (!goal) throw Error('gpuGate needs the goal this run belongs to (--goal).');
 const mine = runs().filter(r => r.goal === goal);
 if (mine.length >= cap) throw Error(`This goal has used the ${cap} GPU runs its caller allowed.`);
 const last = mine.at(-1)?.ended;
 if (last) {
  const wait = restMin * 60000 - (Date.now() - Date.parse(last));
  if (wait > 0) { console.log(`gate: resting ${Math.ceil(wait / 1000)} s since the last run`); sleep(wait); }
 }
 // One graphics job at a time across processes (gpu-lock.mjs), held until
 // this process exits; taken before the look, so the look sees no job of ours.
 holdCard(`${goal} ${path.basename(process.argv[1] || 'job')}`);
 const started = Date.now();
 for (;;) {
  const r = look(lookSeconds), others = foreignJobs();
  const verdict = mayStart({load: r.load, smi: r.smi, temp: r.temp, utilMax, tempMax, others: others.length, whileGaming});
  const reading = r.load ? `card doing ${r.load.util}% (busiest: ${r.load.top.name ?? '?'} ${r.load.top.util}%; nvidia-smi ${r.smi}%)` : `card ${r.smi}% busy by nvidia-smi`;
  if (verdict.ok) {
   console.log(`gate: ${reading}, ${r.temp} °C over ${lookSeconds} s -- starting (run ${mine.length + 1} of ${cap})`);
   const {load, ...flat} = r;
   return {...flat, top: load?.top.name ?? null, run: mine.length + 1};
  }
  if (Date.now() - started > giveUpMin * 60000) throw Error(`The card stayed busy (${verdict.why}; ${r.temp} °C${others.length ? ', ' + others.map(o => o.name).join(', ') : ''}) for an hour; not starting.`);
  console.log(`gate: ${verdict.why}${others.length ? ` (${others.map(o => o.name.split(/[\\/]/).pop()).join(', ')})` : ''}; ${reading}, ${r.temp} °C -- waiting a minute`);
  sleep(60000);
 }
}

export function logRun(entry) {
 fs.mkdirSync(path.dirname(LOG), {recursive: true});
 fs.appendFileSync(LOG, JSON.stringify({...entry, ended: new Date().toISOString()}) + '\n');
}

// RUN BY HAND: what the card is doing, in place of reading nvidia-smi.
//   node tools/gpu-gate.mjs [seconds]
if (process.argv[1] && path.resolve(process.argv[1]) === path.join(ROOT, 'tools', 'gpu-gate.mjs')) {
 const r = look(Number(process.argv[2]) || 10);
 console.log(r.load ? `the card is doing ${r.load.util}% (busiest: ${r.load.top.name ?? '?'} ${r.load.top.util}%); nvidia-smi calls it ${r.smi}% busy; ${r.temp} °C` : `nvidia-smi: ${r.smi}% busy, ${r.temp} °C (the real counters could not be read)`);
 const said = mayStart({load: r.load, smi: r.smi, temp: r.temp, utilMax: 10, tempMax: 60, others: foreignJobs().length});
 console.log(said.ok ? 'quiet: no game, so no limit (and a measurement may start under the strictest limits, 10%, 60 °C)' : 'a measurement would wait: ' + said.why + ' -- one job at a time while the owner games');
 const m = readMemory(), room = roomFor(m);
 console.log(`memory: ${m.free} GB free of ${m.total}` + (m.commitLeft == null ? '' : `; ${m.commitLeft} GB of commit left of ${m.commitLimit}`)
  + (room.room === 'ok' ? ' -- room for a job' : room.room === 'tight' ? ` -- tight, ${room.why}: one job in its lightest form (one test file, one build, one smoke journey, one capture)` : ` -- no room, ${room.why}: do not start a job`));
}
