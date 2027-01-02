/*! OpLord (c) 2026 littleapp.link */
import { line, shade } from './paint.js';
import { BONE, EYE, LEATHER, LENS, RUST, SPARK, SPARKL, STD, STK, STL, VISOR, WHITE } from './palette.js';
const HATS = {
hardhat: (p, _s, c, cl, cd, F, R, B) => { p(7, 2, 6, 3, c); p(8, 1, 4, 1, c); p(7, 2, 3, 2, cl); p(9, 1, 2, 4, cl); p(12, 2, 1, 3, cd); p(R ? 6 : 5, 5, R ? 11 : 10, 1, cl); p(R ? 6 : 5, 6, R ? 10 : 10, B ? 2 : 1, cd); if (F) p(9, 3, 2, 2, STD); },
goggles: (p, s, c, _cl, _cd, F, R) => { const h = s.hair; p(7, 2, 6, 3, h); p(8, 1, 3, 1, h); p(6, 4, 1, 3, h); if (!R) p(13, 4, 1, 3, h); p(6, 3, 8, 2, c); if (F) { p(6, 2, 4, 4, STK); p(10, 2, 4, 4, STK); p(7, 3, 2, 2, LENS); p(11, 3, 2, 2, LENS); p(7, 3, 1, 1, SPARKL); p(11, 3, 1, 1, SPARKL); } if (R) { p(10, 2, 5, 4, STK); p(12, 3, 2, 2, LENS); p(12, 3, 1, 1, SPARKL); } if (F || R) p(R ? 9 : 7, 9, R ? 5 : 6, 2, c); },
wrap: (p, _s, c, cl, cd, F, R, B) => {
p(6, 2, 8, 4, c); p(7, 1, 6, 1, c); p(6, 2, 5, 1, cl); line(p, 6, 5, 12, 3, cd); p(12, 4, 2, 2, cd);
if (F) { p(6, 9, 8, 2, c); p(6, 9, 5, 1, cl); p(6, 6, 1, 3, c); p(13, 6, 1, 3, c); p(14, 4, 2, 5, c); p(15, 8, 2, 6, cd); }
if (R) { p(6, 6, 3, 5, c); p(9, 9, 4, 2, c); p(4, 4, 3, 2, c); p(2, 5, 3, 3, c); p(1, 8, 2, 5, c); p(0, 12, 2, 4, cd); }
if (B) { p(6, 6, 8, 5, c); p(6, 7, 8, 1, cd); p(8, 8, 4, 9, c); p(8, 8, 1, 9, cl); p(11, 8, 1, 9, cd); p(9, 17, 3, 2, cd); }
},
peak: (p, s, c, cl, cd, F, R, B) => { p(5, 1, 10, 3, c); p(5, 1, 7, 1, cl); p(13, 2, 2, 2, cd); p(7, 4, 6, 1, s.trim); if (F) { p(6, 5, 8, 1, EYE); p(9, 2, 2, 2, s.trim); } if (R) { p(10, 5, 6, 1, EYE); p(12, 2, 1, 2, s.trim); } if (B) p(7, 5, 6, 1, c); },
hood: (p, s, c, cl, cd, F, R, B) => {
p(7, 1, 6, 1, c); p(6, 2, 8, 9, c); p(5, 4, 10, 8, c); p(6, 2, 3, 8, cl); p(14, 5, 1, 7, cd); p(5, 11, 10, 1, s.trim);
if (F) { p(7, 4, 6, 7, EYE); p(8, 6, 4, 4, shade(s.skin, 0.78)); p(8, 8, 1, 1, EYE); p(11, 8, 1, 1, EYE); p(7, 9, 6, 2, c); }
if (R) { p(10, 4, 4, 7, EYE); p(11, 6, 2, 3, shade(s.skin, 0.78)); p(12, 7, 1, 2, EYE); p(10, 9, 4, 2, c); p(4, 3, 2, 4, c); p(14, 4, 1, 8, c); p(14, 4, 1, 5, EYE); }
if (B) { p(12, 3, 2, 8, cd); p(9, 11, 2, 3, c); }
},
bucket: (p, _s, c, cl, cd, F, R) => { p(7, 0, 6, 1, STL); p(7, 1, 6, 3, c); p(6, 4, 8, 3, c); p(7, 1, 2, 5, cl); p(12, 1, 1, 3, cd); p(12, 4, 2, 3, cd); p(5, 6, 10, 1, cl); p(5, 7, 10, 1, cd); p(10, 2, 3, 2, RUST); p(9, 5, 2, 1, RUST); p(5, 4, 1, 1, STK); p(14, 4, 1, 1, STK); if (F) { p(6, 8, 1, 3, STK); p(13, 8, 1, 3, STK); p(7, 11, 6, 1, STK); } if (R) { p(9, 8, 1, 3, STK); p(9, 11, 3, 1, STK); } },
straw: (p, s, c, cl, cd, F, R, B) => { p(7, 2, 6, 3, c); p(7, 2, 3, 2, cl); p(7, 4, 6, 1, s.cloth); p(2, 5, 16, 1, cl); p(1, 6, 18, 1, c); p(3, 7, 14, 1, cd); for (let x = 3; x < 18; x += 3) p(x, 6, 1, 1, cd); if (B) p(4, 7, 12, 1, c); if (F || R) p(R ? 9 : 7, 7, R ? 5 : 6, 1, shade(s.skin, 0.7)); },
lantern: (p, s, c, _cl, _cd) => { const t = s.trim; p(8, -3, 4, 1, STK); p(7, -2, 6, 1, t); p(6, -1, 8, 6, c); p(5, 1, 10, 2, c); for (const y of [0, 2, 4]) p(y === 2 ? 5 : 6, y, y === 2 ? 10 : 8, 1, t); p(8, 1, 3, 1, SPARKL); p(8, 3, 3, 1, SPARKL); p(6, 5, 8, 1, STK); },
storm: (p, _s, c, cl, cd, F, R, B) => {
p(R ? 5 : 9, -3, 2, 2, c); p(R ? 6 : 8, -1, R ? 5 : 4, 2, c); p(7, 1, 6, 2, c); p(6, 3, 8, 3, c); p(7, 1, 2, 4, cl); p(6, 3, 2, 7, cl); p(12, 1, 1, 3, cd); p(6, 6, 1, 5, c); if (!R) p(13, 4, 1, 7, cd); p(6, 10, 8, 2, c);
if (F) { p(6, 6, 8, 4, STK); p(7, 6, 3, 3, LENS); p(11, 6, 2, 3, LENS); p(7, 6, 1, 1, SPARKL); p(11, 6, 1, 1, SPARKL); } if (R) { p(7, 6, 3, 4, c); p(10, 5, 4, 4, STK); p(11, 6, 3, 2, LENS); p(11, 6, 1, 1, SPARKL); } if (B) { p(6, 5, 8, 6, c); p(6, 5, 2, 6, cl); p(6, 7, 8, 1, STK); }
},
headlamp: (p, s, c, cl, cd, F, R, B) => { p(7, 2, 6, 1, c); p(6, 3, 8, 3, c); p(7, 2, 3, 2, cl); p(12, 3, 2, 3, cd); p(5, 6, 10, 1, cd); p(6, 4, 8, 1, s.cloth); if (F) { p(8, 1, 4, 4, STK); p(9, 1, 2, 3, SPARKL); p(8, 2, 1, 1, SPARK); p(11, 2, 1, 1, SPARK); } if (R) { p(12, 1, 3, 4, STK); p(14, 1, 2, 3, SPARKL); p(13, 2, 1, 1, SPARK); } if (B) p(9, 2, 2, 4, LEATHER); },
cone: (p, _s, c, cl, cd) => { for (let i = 0; i < 8; i++) { p(9 - i, -1 + i, 2 + i * 2, 1, i % 3 === 2 ? cd : c); p(9 - i, -1 + i, 1 + i * 0.7 | 0, 1, cl); } p(2, 7, 16, 1, cd); },
beads: (p, s, c, _cl, _cd, F, R, B) => { const k = s.skin; p(7, 3, 6, 4, k); p(8, 2, 4, 1, k); p(8, 3, 2, 1, shade(k, 1.4)); if (B) p(7, 3, 6, 7, k); if (F || R) { p(7, 5, 1, 4, k); if (F) p(12, 5, 1, 3, shade(k, 0.8)); else p(7, 5, 3, 4, k); } p(6, 5, 8, 1, c); for (let x = 6; x < 14; x += 2) p(x, 5, 1, 1, BONE); if (R || B) { p(R ? 5 : 12, 6, 1, 3, c); p(R ? 5 : 12, 9, 1, 1, BONE); } },
visor: (p, _s, c, cl, cd, F, R, B) => { p(8, 1, 4, 1, cl); p(7, 2, 6, 1, c); p(6, 3, 8, 8, c); p(7, 2, 3, 3, cl); p(6, 3, 1, 6, cl); p(12, 3, 2, 8, cd); p(7, 11, 6, 1, cd); if (F) { p(6, 5, 8, 4, VISOR); p(7, 5, 3, 1, STL); p(7, 6, 1, 1, STL); } if (R) { p(9, 5, 5, 4, VISOR); p(11, 5, 2, 1, STL); } if (B) p(7, 8, 5, 1, cd); },
moto: (p, s, c, cl, cd, F, R, B) => { p(7, 0, 6, 1, c); p(6, 1, 8, 2, c); p(5, 3, 10, 3, c); p(6, 1, 3, 3, cl); p(13, 2, 2, 4, cd); p(9, 0, 2, 5, s.trim); if (F) { p(5, 6, 2, 4, c); p(13, 6, 2, 4, cd); p(6, 5, 8, 1, cd); p(7, 10, 6, 1, LEATHER); } if (R) { p(5, 6, 4, 4, c); p(5, 6, 1, 4, cl); p(9, 5, 5, 1, cd); p(8, 0, 4, 1, s.trim); p(9, 1, 2, 4, c); p(6, 7, 2, 2, s.trim); p(9, 10, 3, 1, LEATHER); } if (B) { p(5, 6, 10, 4, c); p(13, 6, 2, 4, cd); p(9, 5, 2, 5, s.trim); } },
fur: (p, s, c, cl, cd, F, R, B) => {
p(5, 3, 10, 8, c); p(6, 2, 8, 1, c); p(5, 3, 3, 6, cl); for (const [x, y] of [[6, 5], [13, 4], [5, 9], [9, 3], [14, 8]] ) p(x, y, 1, 2, cd);
for (const x of R ? [6, 10] : [5, 13]) { p(x, 0, 2, 3, c); p(x, -1, 1, 2, c); p(x, 0, 1, 1, s.trim); }
if (F) { p(7, 5, 6, 6, s.trim); p(8, 6, 4, 5, s.skin); p(8, 8, 1, 1, EYE); p(11, 8, 1, 1, EYE); p(8, 10, 4, 1, shade(s.skin, 0.8)); } if (R) { p(10, 5, 5, 6, s.trim); p(11, 6, 3, 5, s.skin); p(12, 7, 1, 2, EYE); p(11, 10, 3, 1, shade(s.skin, 0.8)); } if (B) p(9, 5, 2, 5, cd); p(5, 11, 10, 1, cd);
},
sailor: (p, s, c, _cl, _cd, F, R) => { p(5, 1, 10, 3, c); p(6, 1, 5, 1, WHITE); p(13, 2, 2, 2, shade(c, 0.8)); p(7, 4, 6, 1, s.cloth); p(9, 0, 2, 1, s.cloth); if (R) { p(5, 5, 2, 1, s.cloth); p(4, 6, 1, 4, s.cloth); } if (F) p(13, 5, 1, 2, s.cloth); },
flattop: (p, s, c, cl, cd, F, R) => { p(6, -2, 8, 13, c); p(6, -2, 8, 1, shade(c, 1.6)); p(6, -1, 2, 12, cl); p(12, -1, 2, 12, cd); p(5, 4, 10, 1, cd); if (F) { p(7, 6, 6, 2, EYE); p(8, 6, 1, 1, s.trim); p(11, 6, 1, 1, s.trim); p(9, -1, 2, 5, s.trim); p(9, 9, 2, 2, EYE); } else if (R) { p(10, 6, 4, 2, EYE); p(12, 6, 1, 1, s.trim); p(12, -1, 2, 5, s.trim); p(12, 9, 2, 1, EYE); } else p(9, -1, 2, 8, s.trim); },
};
export function sideHat(p , s , view ) {
HATS[s.hat]?.(p, s, s.hatC, shade(s.hatC, 1.3), shade(s.hatC), view === 'front', view === 'right', view === 'back');
}
