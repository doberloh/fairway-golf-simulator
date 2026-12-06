// WHEN THE GRAPHICS GO, WHAT THE PLAYER IS TOLD (5 December 2026).
//
// The owner's Mac mini lost its 3D drawing in the middle of a session: the
// picture froze with no word, and on reload Chrome refused to start 3D again
// for the page ("Web page caused context loss and was blocked"), where the
// game said the browser "needs WebGL 2" -- wrong, and no help. This module
// picks the words; main.js only listens for the loss and shows them.
//
// Pure: no DOM, no three.js. Given
//   phase    'startup' (the renderer could not be made) or 'running' (it was
//            made, and the browser has since taken it away),
//   message  what was known at the time: the thrown error's text and the
//            browser's own reason from `webglcontextcreationerror`, joined,
//   saved    whether the round in play is in the autosave slot (main.js's
//            save() writes it, and on reload it waits behind the menu's
//            Continue); false in Course studio, a challenge, online play,
//   fromDisk whether the page is the file opened from disk (file:),
// it returns {kind, title, lines, buttons, detail}: `lines` are one or two
// plain sentences, `buttons` names what to offer ('reload' or nothing), and
// `detail` the raw text, shown small only where the old screen showed it.

// The browser's words when it has stopped this page making 3D graphics after
// a crash. Chrome's own text is "Web page caused context loss and was
// blocked"; matched loosely, since other browsers word it their own way.
const BLOCKED = /blocked|context loss|context lost/i;

export function graphicsLost({phase = 'startup', message = '', saved = false, fromDisk = false} = {}) {
 const text = String(message ?? '').trim();
 if (phase === 'running') return {
  kind: 'lost',
  title: 'The graphics stopped.',
  lines: saved
   ? ['Your round is saved.', 'Reload the page, then choose Continue on the menu to carry on.']
   : ['Reload the page to carry on.'],
  buttons: ['reload'],
  detail: '',
 };
 if (BLOCKED.test(text)) return {
  kind: 'blocked',
  title: 'The browser has switched off 3D graphics.',
  lines: [
   'After a graphics crash, the browser turned off 3D graphics for this page, and reloading will not turn them back on.',
   fromDisk ? 'Quit the browser completely, then open it and open Fairway again.'
    : 'Quit the browser completely, then open it and come back to this page.',
  ],
  buttons: [],
  detail: text,
 };
 // Anything else at startup keeps the words the game has always shown.
 return {
  kind: 'unsupported',
  title: 'Let’s get you on the course.',
  lines: ['This simulator needs WebGL 2. Enable hardware acceleration or open it in a current Chrome, Edge, Firefox, or Safari browser.'],
  buttons: [],
  detail: text,
 };
}
