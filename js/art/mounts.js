/*! OpLord (c) 2026 littleapp.link */
import { holdOf, upper } from './people.js';
import { line, moved, shade } from './paint.js';
import { BONE, BOOT, EYE, LEATHER, SCARFD, WOODD, YOU } from './palette.js';
import { weapon } from './weapons.js';
const SIDE = {
stand: { up: 0, low: 0, legs: [[10, 20, 9, 23, 10, 26], [21, 20, 22, 23, 22, 26], [7, 20, 5, 23, 6, 26], [19, 20, 19, 23, 19, 26]] },
gallop0: { up: 1, low: 2, legs: [[9, 19, 6, 23, 3, 25], [21, 19, 25, 21, 27, 24], [7, 19, 4, 22, 1, 24], [20, 19, 24, 20, 28, 21]] },
gallop1: { up: 0, low: 3, legs: [[10, 20, 11, 23, 8, 25], [21, 20, 23, 23, 25, 26], [7, 20, 8, 23, 4, 24], [19, 20, 21, 23, 21, 26]] },
gallop2: { up: 2, low: 1, legs: [[10, 19, 13, 22, 16, 24], [20, 19, 21, 22, 17, 22], [8, 19, 10, 22, 12, 25], [19, 19, 22, 21, 19, 23]] },
gallop3: { up: 1, low: 0, legs: [[10, 20, 12, 23, 13, 26], [21, 18, 25, 19, 25, 22], [8, 20, 9, 23, 9, 26], [20, 18, 24, 20, 23, 23]] },
};
export function horseSide(p , coat , pose , cloth ) {
const f = SIDE[pose] ?? SIDE.stand , c = coat, l = shade(c, 1.22), d = shade(c, 0.72), dd = shade(c, 0.55), mane = shade(c, 0.36);
const leg = ([hx, hy, kx, ky, fx, fy] , col ) => {
line(p, hx, hy, kx, ky, col, 3, 2); line(p, kx, ky, fx, fy, col, 2, Math.abs(fx - kx) > 2 ? 2 : 1); p(fx, fy, 2, 2, EYE);
};
const run = pose !== 'stand';
leg(f.legs[0], dd); leg(f.legs[1], dd);
const q = moved(p, 0, -f.up), n = moved(p, 0, f.low - f.up);
if (run) { line(q, 5, 15, 1, 14 + (f.low & 1), mane, 2, 2); q(0, 15 + (f.low & 1), 3, 2, mane); } else { q(3, 15, 3, 2, mane); q(2, 16, 2, 7, mane); }
leg(f.legs[2], c); leg(f.legs[3], c);
q(5, 15, 18, 6, c); q(4, 16, 1, 4, c); q(6, 14, 4, 1, l); q(7, 15, 13, 1, l); q(7, 20, 14, 1, d); q(21, 14, 3, 5, c); q(10, 21, 9, 1, d);
const bend = run ? 1 : 0.7;
for (let i = 0; i < 6; i++) n(18 + Math.round(i * bend), 15 - i, 6, 2, c);
const hx = run ? 23 : 22, hy = run ? 8 : 7;
n(hx, hy, 5, 4, c); n(hx + 3, hy + 2, 4, 3, c); n(hx + 1, hy, 3, 1, l); n(hx + 3, hy + 1, 3, 1, l); n(hx + 5, hy + 2, 1, 1, l); n(hx + 6, hy + 3, 1, 1, dd); n(hx + 3, hy + 4, 4, 1, d);
n(hx, hy - 2, 1, 2, c); n(hx + 2, hy - 1, 1, 1, c); n(hx + 2, hy + 1, 1, 1, EYE); n(hx + 4, hy + 2, 1, 3, WOODD);
for (let i = 0; i < 6; i++) n(17 + Math.round(i * bend), 14 - i, 2, 2, mane);
n(hx - 1, hy - 1, 2, 3, mane);
if (cloth) { q(9, 14, 9, 4, cloth); q(9, 17, 9, 1, shade(cloth)); q(10, 13, 2, 1, LEATHER); q(16, 13, 2, 1, LEATHER); q(10, 14, 7, 1, LEATHER); }
}
function horseEnd(p , coat , front , beat , part ) {
const c = coat, l = shade(c, 1.22), d = shade(c, 0.72), dd = shade(c, 0.55), mane = shade(c, 0.36);
const up = [0, 1, 0, 2, 1][beat] , q = moved(p, 0, -up);
if (part === 'under') {
const [a, b] = [[0, 0], [4, 2], [0, 3], [2, 4], [3, 0]][beat] ;
for (const [x, u, col] of [[7, b, dd], [12, a, dd]] ) if (beat) { p(x, 20, 3, 5 - (u >> 1), col); p(x, 25 - (u >> 1), 3, 1, EYE); }
for (const [x, u, col] of [[5, a, c], [14, b, d]] ) { p(x, 20, 3, 6 - u, col); p(x, 26 - u, 3, 2, EYE); }
q(5, 15, 12, 6, c); q(6, 14, 10, 1, l); q(5, 15, 3, 5, l); q(15, 16, 2, 5, d); q(8, 21, 6, 1, dd);
return;
}
if (front) {
const h = moved(q, 0, beat ? 2 : 1), f = shade(c, 1.24), k = EYE;
h(7, 12, 8, 7, k); h(8, 18, 6, 6, k); h(6, 9, 3, 4, k); h(13, 9, 3, 4, k);
h(8, 14, 6, 4, f); h(8, 13, 6, 1, f); h(9, 18, 4, 5, f); h(7, 10, 2, 2, f); h(8, 12, 1, 2, l); h(13, 10, 2, 2, c); h(13, 12, 1, 2, c); h(8, 14, 1, 3, l); h(9, 18, 1, 3, l); h(10, 11, 2, 3, mane);
h(9, 16, 1, 2, k); h(12, 16, 1, 2, k); h(10, 14, 2, 2, BONE); h(9, 21, 4, 2, shade(f, 1.35)); h(9, 21, 1, 1, k); h(12, 21, 1, 1, k); h(8, 19, 6, 1, WOODD);
} else {
const s = [0, 1, -1, 1, 0][beat] ;
q(9, 15, 4, 1, l); q(10, 16, 2, 3, mane); q(9 + s, 18, 4, 5, mane); q(9 + s, 18, 1, 4, dd); q(10 + s * 2, 23, 2, 3, mane);
}
}
export const SEAT = 3;
export function horseAlone(p , coat , view ) {
if (view === 'right') { horseSide(p, coat, 'stand', LEATHER); return; }
horseEnd(p, coat, view === 'front', 0, 'under');
p(7, 12, 8, 3, LEATHER); p(4, 15, 2, 4, LEATHER); p(16, 15, 2, 4, LEATHER);
horseEnd(p, coat, view === 'front', 0, 'over');
}
export function horseDown(p , coat ) {
const c = coat, l = shade(c, 1.22), d = shade(c, 0.72), dd = shade(c, 0.55), mane = shade(c, 0.36);
line(p, 8, 13, 14, 16, dd, 2, 2); line(p, 18, 12, 25, 15, dd, 2, 2); p(15, 16, 2, 2, EYE); p(26, 15, 2, 2, EYE);
p(4, 6, 17, 8, c); p(3, 7, 1, 6, c); p(5, 5, 14, 1, l); p(5, 13, 15, 1, d); line(p, 3, 9, 1, 15, mane, 2, 2);
line(p, 6, 13, 9, 17, c, 3, 2); p(10, 17, 3, 2, EYE); line(p, 17, 13, 20, 17, c, 3, 2); p(21, 17, 3, 2, EYE);
line(p, 19, 5, 27, 8, mane, 2, 2); line(p, 19, 7, 27, 9, c, 3, 4); line(p, 20, 7, 26, 9, l);
p(28, 9, 4, 5, c); p(31, 10, 5, 4, c); p(28, 9, 4, 1, l); p(35, 11, 1, 2, dd); p(31, 13, 5, 1, d); p(27, 7, 2, 2, c); p(31, 11, 1, 1, EYE); p(33, 10, 1, 4, WOODD);
p(9, 5, 7, 6, LEATHER); p(9, 5, 7, 1, shade(LEATHER, 1.25)); p(11, 11, 1, 3, WOODD);
}
function reach(p , s , H ) {
weapon(p, s.arm, H.h[0], H.h[1], H.d, H.k, s.draw, s.trim); line(p, 4, 11, H.h[0], H.h[1], s.torn ? s.skin : shade(s.cloth, 1.1), 2, 2); p(H.h[0], H.h[1], 2, 2, s.skin);
}
export function riderFig(p , s , view , pose ) {
const g = pose.startsWith('gallop') ? pose : pose === 'charge' ? 'gallop0' : pose === 'strike' ? 'gallop3' : 'stand';
const beat = g === 'stand' ? 0 : Number(g[6]) + 1, cloth = s.scarf ? (s.cloth === YOU ? YOU : SCARFD) : shade(s.cloth, 0.85);
const H = { ...holdOf(s.arm, view, pose === 'strike' || pose === 'charge' ? 'strike1' : pose === 'aim' ? 'aim' : 'walk1') };
if (view === 'right') {
const up = SIDE[g] .up, q = moved(p, 0, -up);
if (!(pose === 'aim' && s.arm === 'rifle')) H.o = [15, 13];
let lean = pose === 'gallop0' || pose === 'gallop1' ? 1 : pose === 'charge' ? 2 : 0;
if (pose === 'charge') { H.h = s.arm === 'pole' ? [12, 14] : [15, 8]; H.d = 0; H.k = s.arm === 'pole' ? 1.25 : 1; lean = 3; }
else if (pose === 'strike' && s.arm !== 'pole') H.h = [15, 10];
if (s.cls === 'mounted-gunner' && s.arm !== 'pole' && pose !== 'aim' && pose !== 'charge' && pose !== 'strike') { H.h = [14, 10]; H.d = 6; }
if (s.cls === 'lancer' && s.arm === 'pole' && pose.startsWith('gallop')) { H.h = [12, 13]; H.d = 7; }
horseSide(p, s.horse, g, cloth);
q(24, 11, 1, 1, WOODD); line(q, 19, 13, 25, 12, WOODD);
upper(moved(q, 4 + lean, pose === 'charge' ? 0 : -1), { ...s, long: undefined }, view, H, beat ? 1 + (beat & 1) : 0);
const t = s.long ? s.cloth : s.pants; line(q, 12, 15, 15, 18, t, 3, 2); q(15, 19, 2, 2, t); q(15, 21, 4, 1, BOOT); q(15, 20, 3, 1, BOOT);
if (s.long) q(9, 15, 3, 4, shade(s.cloth, 0.85));
return;
}
const f = view === 'front', up = [0, 1, 0, 2, 1][beat] , h = moved(p, 0, SEAT), q = moved(h, 0, -up), low = pose === 'charge' ? 1 : 0;
if (f && H.d === 6 && s.arm !== 'none') H.h = [2, H.h[1]];
horseEnd(h, s.horse, f, beat, 'under');
q(4, 14, 14, 3, cloth); q(6, 12, 10, 3, s.long ? s.cloth : s.pants);
for (const x of [3, 16]) { q(x, 15, 3, 4, s.long ? s.cloth : s.pants); q(x, 19, 3, 2, BOOT); }
const man = moved(q, 1, -1 + low - SEAT);
if (f) {
upper(man, { ...s, arm: 'none' }, view, { ...H, o: [12, 14] }, beat);
horseEnd(h, s.horse, true, beat, 'over');
if (s.arm !== 'none') { const h2 = pose === 'charge' || pose === 'strike' ? { ...H, h: [4, 13] } : pose === 'aim' ? { ...H, h: [4, 12] } : H; reach(man, s, h2); }
} else {
horseEnd(h, s.horse, false, beat, 'over');
upper(man, s, view, { ...H, o: [4, 13] }, beat);
}
}
