// A COURSE'S IDENTITY (architect-courses, phase 2; the study, workstream P):
// a crest drawn from its name and landscape. (An Architect course's crest
// also said the year it was founded, and its results the made-up architect
// who laid it out, until the designer was removed, 2 November 2026.)
//
// Nothing here is generated ground: it is read from settings and a name, so
// nothing is fingerprinted or versioned. Pure (an SVG string, no DOM):
// tests/hole-names.test.mjs.
import {rng} from './course-plan.js';
import {biomeOf} from './biomes.js';

// A motif per landscape, drawn in a 40 x 40 box centred on 50,52.
// (The retired landscapes' motifs left on 14 December 2026: a crest finds its
// motif by the landscape an old key reads as, biomes.js `biomeOf`.)
const MOTIFS = {
 hiresort: 'M30 74 L30 34 L26 44 M30 34 L34 44 M30 46 L25 54 M30 46 L35 54 M50 74 L50 26 L45 38 M50 26 L55 38 M50 40 L44 50 M50 40 L56 50 M70 74 L70 36 L66 46 M70 36 L74 46 M22 74 L78 74',
 dmountain: 'M50 74 L50 30 M50 30 C50 24 56 24 56 30 L56 74 M50 48 L42 48 L42 36 M56 54 L64 54 L64 40 M26 74 L74 74',
 dresort: 'M34 74 L34 34 L28 46 L40 46 Z M34 44 L26 58 L42 58 Z M62 74 Q60 56 64 38 M64 38 Q54 34 50 42 M64 38 Q74 34 78 42 M22 74 L78 74',
 pacnw: 'M30 74 L30 40 L22 56 L38 56 Z M30 48 L20 66 L40 66 Z M50 74 L50 24 L40 44 L60 44 Z M50 38 L37 60 L63 60 Z M70 74 L70 40 L62 56 L78 56 Z M70 48 L60 66 L80 66 Z M18 74 L82 74',
 calcoast: 'M30 74 Q28 60 34 50 Q20 48 22 40 Q32 34 40 42 Q44 32 56 34 Q66 30 72 40 Q80 44 74 50 Q62 54 48 50 Q40 56 40 74 Z M18 74 L82 74',
 seaside: 'M20 70 Q35 58 50 66 Q65 74 80 62 M24 60 Q36 50 50 56 Q64 62 76 52 M50 50 L50 24 L44 36 M50 24 L56 36 M50 34 L42 46 M50 34 L58 46 M18 74 L82 74',
 mountains: 'M18 74 L40 34 L50 48 L62 26 L82 74 Z M56 36 L62 26 L68 38 Z M50 74 L50 58 L44 66 M50 58 L56 66',
 prairie: 'M20 70 Q35 52 50 62 Q65 72 80 56 M50 62 L50 40 M50 40 C40 40 34 32 38 26 C44 20 56 20 62 26 C66 32 60 40 50 40 M18 74 L82 74',
 flpalms: 'M50 74 Q49 54 52 34 M52 34 Q40 30 32 38 M52 34 Q64 28 72 36 M52 34 Q46 24 38 24 M52 34 Q58 24 66 24 M28 74 L72 74',
 redwood: 'M46 72 L46 40 L50 28 L54 40 L54 72 Z M42 46 L58 46 M40 54 L60 54',
 badlands: 'M24 72 L34 40 L40 52 L50 26 L60 50 L66 42 L76 72 Z M30 58 L70 58 M36 48 L64 48',
 parkland: 'M50 74 L50 58 M50 58 C36 58 30 46 36 38 C34 28 44 22 50 22 C56 22 66 28 64 38 C70 46 64 58 50 58 Z M34 74 L66 74',
 southpines: 'M50 74 L50 30 M50 30 C42 30 36 26 38 22 C42 18 58 18 62 22 C64 26 58 30 50 30 Z M34 74 L66 74',
 lowgulf: 'M48 74 L48 52 C36 52 26 48 26 40 C26 32 40 30 50 32 C60 30 74 32 74 40 C74 48 64 52 52 52 L52 74',
 // A red pine over a dock.
 northwoods: 'M40 74 L40 34 M40 34 L32 40 L48 40 Z M40 42 L30 50 L50 50 Z M50 66 L80 66 M56 66 L56 72 M66 66 L66 72 M76 66 L76 72',
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
// Up to two letters from the course's name: its first two words' initials.
export function monogram(name = '') {
 const words = String(name).replace(/[^A-Za-z' ]/g, ' ').split(/\s+/).filter(w => w && !/^(the|of|at|and)$/i.test(w));
 return (words.slice(0, 2).map(w => w[0]).join('') || 'F').toUpperCase();
}

// The crest as an SVG string: a shield in the landscape's colours, a band, the
// motif and the monogram.
export function crestSvg({name = '', settings = {}, size = 64} = {}) {
 const bio = biomeOf(settings.biome);
 const r = rng(`${settings.seed || 'EVERGREEN'}|crest|${name}`);
 const field = bio.fairway, band = bio.green, ink = '#fbf6e6', edge = bio.tree;
 const diagonal = r() < .5;
 const shield = 'M14 10 L86 10 L86 52 C86 76 66 88 50 96 C34 88 14 76 14 52 Z';
 const bandPath = diagonal ? 'M14 66 L86 30 L86 44 L14 80 Z' : 'M14 58 L86 58 L86 68 L14 68 Z';
 const motif = MOTIFS[biomeOf(settings.biome).key] || MOTIFS.pacnw;
 const filled = !['seaside', 'keys'].includes(settings.biome);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 106" width="${size}" height="${Math.round(size * 1.06)}" role="img" aria-label="${esc(name)} crest">`
  + `<path d="${shield}" fill="${field}" stroke="${edge}" stroke-width="5"/>`
  + `<path d="${bandPath}" fill="${band}" opacity=".85"/>`
  + `<path d="${motif}" transform="translate(0 -6) scale(1)" fill="${filled ? ink : 'none'}" stroke="${ink}" stroke-width="${filled ? 0 : 3}" stroke-linecap="round" opacity=".95"/>`
  + `<text x="50" y="88" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="15" fill="${ink}">${esc(monogram(name))}</text>`
  + `</svg>`;
}

// For tests/landscapes-complete.test.mjs: every landscape has its motif.
export {MOTIFS};
