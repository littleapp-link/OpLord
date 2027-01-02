/*! OpLord (c) 2026 littleapp.link */
import { DUST, DUSTD, DUSTL, SCARF, SCARFD, SCARFL, SMOKE, SMOKED, SPARK, SPARKD, SPARKL } from './palette.js';
const mid = (w , h , paint , raw = true) => ({ w, h, ax: w >> 1, ay: h >> 1, paint, raw });
function blot(p , cx , cy , r , c , l , d ) {
for (let y = -r; y <= r; y++) {
const w = Math.round(Math.sqrt(r * r + r * 0.6 - y * y));
p(cx - w, cy + y, w * 2 + 1, 1, y >= r - 1 ? d : c);
if (y < 0) p(cx - w, cy + y, Math.max(1, w), 1, l);
}
}
function crescent(p , from , to , thick , c , edge ) {
for (let i = 0; i <= 60; i++) {
const t = i / 60, a = (from + (to - from) * t - 0.5) * Math.PI, w = Math.max(1, Math.round(thick * Math.sin(t * Math.PI)));
for (let k = 0; k < w; k++) p(Math.round(2 + Math.cos(a) * (12 - k)), Math.round(11 + Math.sin(a) * (10 - k * 0.8)), 1, 1, k === 0 ? edge : c);
}
}
const spike = (p , n , c , gap ) => { for (let i = gap; i <= n; i++) { p(7 + i, 7, 1, 1, c); p(7 - i, 7, 1, 1, c); p(7, 7 + i, 1, 1, c); p(7, 7 - i, 1, 1, c); if (i < n - 1) { p(7 + i, 7 + i, 1, 1, SPARKD); p(7 - i, 7 + i, 1, 1, SPARKD); p(7 + i, 7 - i, 1, 1, SPARKD); p(7 - i, 7 - i, 1, 1, SPARKD); } } };
const star = (p , from , to , w ) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] ) { const end = dx && dy ? Math.round(to * 0.62) : to, at = dx && dy ? Math.round(from * 0.62) : from; for (let i = at; i <= end; i++) { const k = i < at + (end - at) / 2 ? w : 1, o = k >> 1; p(15 + dx * i - (dy && !dx ? o : 0), 15 + dy * i - (dx ? o : 0), dy && !dx ? k : 1, dx ? k : 1, i > end - 2 ? SPARKD : k > 1 ? SPARKL : SPARK); } } };
export const FX = {
dust0: { w: 12, h: 8, ax: 6, ay: 7, raw: true, paint: (p) => { blot(p, 4, 5, 2, DUST, DUSTL, DUSTD); blot(p, 8, 6, 1, DUST, DUSTL, DUSTD); } },
dust1: { w: 18, h: 12, ax: 9, ay: 11, raw: true, paint: (p) => { blot(p, 12, 8, 3, DUST, DUSTL, DUSTD); blot(p, 5, 7, 4, DUST, DUSTL, DUSTD); p(15, 2, 1, 1, DUST); p(10, 1, 1, 1, DUSTL); } },
dust2: { w: 20, h: 14, ax: 10, ay: 13, raw: true, paint: (p) => { for (const [x, y, r] of [[4, 8, 2], [10, 5, 2], [16, 9, 2], [11, 11, 1]] ) blot(p, x, y, r, DUST, DUSTL, DUST); p(1, 4, 1, 1, DUST); p(6, 2, 1, 1, DUSTL); p(18, 4, 1, 1, DUST); p(7, 12, 2, 1, DUST); } },
spark0: mid(15, 15, (p) => { spike(p, 4, SPARK, 1); p(5, 6, 5, 3, SPARKL); p(6, 5, 3, 5, SPARKL); }),
spark1: mid(15, 15, (p) => { spike(p, 7, SPARK, 4); p(6, 7, 3, 1, SPARKL); p(7, 6, 1, 3, SPARKL); }),
slash0: mid(22, 22, (p) => crescent(p, 0.02, 0.5, 3, DUSTL, SPARKL)),
slash1: mid(22, 22, (p) => crescent(p, 0.08, 0.95, 5, SPARKL, SPARK)),
slash2: mid(22, 22, (p) => crescent(p, 0.5, 0.98, 3, DUSTL, SPARKL)),
flash: { w: 13, h: 11, ax: 1, ay: 5, raw: true, paint: (p) => { p(0, 4, 7, 3, SPARK); p(6, 5, 7, 1, SPARKD); p(5, 4, 5, 3, SPARK); p(3, 2, 2, 7, SPARK); p(5, 1, 2, 1, SPARKD); p(5, 9, 2, 1, SPARKD); p(4, 1, 1, 9, SPARKD); p(0, 5, 8, 1, SPARKL); p(1, 4, 4, 3, SPARKL); } },
puff0: mid(9, 9, (p) => blot(p, 4, 4, 3, SMOKE, SPARKL, SMOKED)),
puff1: mid(14, 12, (p) => { blot(p, 4, 7, 3, SMOKE, SPARKL, SMOKED); blot(p, 9, 4, 2, SMOKE, SPARKL, SMOKE); p(12, 9, 1, 1, SMOKE); p(1, 2, 1, 1, SMOKE); }),
chip0: mid(3, 3, (p) => { p(0, 0, 2, 2, SPARKL); p(1, 1, 2, 2, SPARK); }),
chip1: mid(3, 3, (p) => { p(1, 1, 2, 2, SPARKD); p(1, 1, 1, 1, SPARK); }),
clod: mid(3, 3, (p) => { p(0, 0, 3, 3, DUSTD); p(0, 0, 2, 1, DUST); }),
burst0: mid(31, 31, (p) => star(p, 0, 8, 3)),
burst1: mid(31, 31, (p) => star(p, 5, 13, 2)),
burst2: mid(31, 31, (p) => star(p, 11, 15, 1)),
stun: mid(17, 9, (p) => { for (const [x, y] of [[3, 4], [8, 2], [13, 5]] ) { p(x - 1, y, 3, 1, SPARK); p(x, y - 1, 1, 3, SPARK); p(x, y, 1, 1, SPARKL); } }, false),
marker: { w: 13, h: 15, ax: 6, ay: 14, paint: (p) => { p(4, 1, 5, 6, SCARF); p(1, 7, 11, 1, SCARF); p(4, 1, 2, 6, SCARFL); p(8, 1, 1, 6, SCARFD); for (let i = 0; i < 5; i++) p(2 + i, 8 + i, 9 - i * 2, 1, SCARF); p(1, 7, 4, 1, SCARFL); for (let i = 0; i < 4; i++) p(9 - i, 8 + i, 1, 1, SCARFD); } },
arrow: mid(13, 15, (p) => { for (let i = 0; i < 7; i++) { const b = i < 4 ? i : 3 - (i - 3); p(2 + (b >> 1), 1 + i, 2 + i * 1.3 - (b >> 1) | 0, 1, SCARFL); p(2 + (b >> 1), 13 - i, 2 + i * 1.3 - (b >> 1) | 0, 1, SCARF); } p(3, 7, 9, 1, SCARF); }, false),
};
