// A BUILT COURSE'S HASH, WITH AND WITHOUT THE BROWSER'S OWN SHA-256
// (src/built-store.js, 28 November 2026). A phone that loaded the game over
// plain http has no crypto.subtle, and opening any built course there failed.
// The game's own SHA-256 stands in, and must give the same hash: it is the
// course's identity in saved rounds, challenges, tours and online rooms.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {hashOf} from '../src/built-store.js';
import {playableFile} from '../src/course-doc.js';

const browsers = globalThis.crypto.subtle;

test('the game\'s own SHA-256 gives the browser\'s hash', async () => {
 // The standard check value: SHA-256 of "abc", its first 12 bytes.
 const abc = new TextEncoder().encode('abc');
 assert.equal(await hashOf(abc, null), 'ba7816bf8f01cfea414140de');
 assert.equal(await hashOf(abc, browsers), 'ba7816bf8f01cfea414140de');
 for (const n of [0, 1, 63, 64, 65, 100000]) {
  const b = new Uint8Array(n).map((_, i) => (i * 37 + n) & 255);
  assert.equal(await hashOf(b, null), await hashOf(b, browsers), `${n} bytes`);
  assert.equal(await hashOf(b.buffer, null), await hashOf(b, browsers), `${n} bytes as an ArrayBuffer`);
 }
});

test('a real built course has the hash the browser gave it', async () => {
 // e5aad1c49a21c14a9ff58e16 is what 0.9.22 on a secure page answered for
 // this file (lab.built, 28 November 2026).
 const bytes = playableFile(new Uint8Array(fs.readFileSync(new URL('./fixtures/builder-ux/door2-a351f84.fairway', import.meta.url))));
 assert.equal(await hashOf(bytes, null), 'e5aad1c49a21c14a9ff58e16');
});
