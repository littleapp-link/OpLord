/*! OpLord (c) 2026 littleapp.link */
import { line, moved, shade } from './paint.js';
import { BONE, BOOT, BRICK, EYE, LEATHER, ROPE, SACKD, SCARF, SCARFD, SCARFL, WHITEHAIR } from './palette.js';
import { onBack, onFront, shield } from './extras.js';
import { sideHat } from './hats.js';
import { weapon } from './weapons.js';
const hold = (hx , hy , ox , oy , d , k = 1, under = false) => ({ h: [hx, hy], o: [ox, oy], d, k, under });
export function holdOf(arm , view , pose ) {
const step = pose === 'walk0' ? 1 : pose === 'walk2' ? -1 : 0, w = pose.startsWith('walk') || pose === 'down';
const long = arm === 'rifle', pole = arm === 'pole', gun = long || arm === 'pistol' || arm === 'bomb';
const n = pose === 'strike0' ? 0 : pose === 'strike1' ? 1 : 2;
if (view === 'right') {
if (w) {
if (pole) return hold(14, 13, 9 + step * 3, 15, 6);
if (long) return hold(10, 15, 14, 12, 7);
if (arm === 'cane') return hold(14, 14, 9 + step * 2, 15, 6);
if (arm === 'none') return hold(9 - step * 3, 15, 9 + step * 3, 15, 0);
return arm === 'blade' ? hold(13, 14, 9 + step * 3, 15, 7) : hold(13, 14, 9 + step * 3, 15, 0);
}
if (pose === 'aim') return pole ? hold(9, 13, 14, 13, 0) : long ? hold(11, 11, 15, 12, 0) : gun ? hold(15, 11, 14, 12, 0) : hold(14, 13, 12, 14, 7);
if (pose === 'block') return pole ? hold(13, 14, 13, 10, 7) : hold(14, 14, 14, 11, 6);
if (pole) return n === 0 ? hold(6, 12, 12, 12, 0) : n === 1 ? hold(10, 13, 15, 13, 0) : hold(9, 14, 13, 14, 0);
return n === 0 ? hold(4, 8, 13, 13, 6) : n === 1 ? hold(13, 11, 8, 14, 0) : hold(13, 15, 7, 14, 1);
}
const f = view === 'front';
if (w) {
if (pole || arm === 'cane') return f ? hold(3, 14, 14, 15 + step, 6) : hold(16, 14, 4, 15 + step, 6);
if (long) return f ? hold(6, 15, 12, 12, 7) : hold(9, 14, 4, 14, 7, 1, true);
if (arm === 'blade') return f ? hold(3, 15, 14, 15 + step, 6) : hold(16, 15, 4, 15 + step, 6);
return f ? hold(4, 15 - step, 14, 15 + step, 2, 0.8) : hold(15, 15 - step, 4, 15 + step, 2, 0.8, arm !== 'none');
}
if (pose === 'aim') {
if (f) return pole ? hold(6, 11, 6, 14, 2, 0.75) : long ? hold(8, 11, 10, 14, 2, 0.75) : gun ? hold(8, 13, 10, 13, 2) : hold(4, 13, 14, 14, 5);
return pole ? hold(15, 12, 14, 9, 6, 0.9, true) : hold(13, 9, 11, 9, 6, 0.8, true);
}
if (pose === 'block') return f ? hold(5, 13, 13, 13, 0) : hold(6, 11, 13, 11, 0, 1, true);
if (pole) {
if (f) return n === 0 ? hold(5, 9, 6, 12, 2, 0.7) : n === 1 ? hold(6, 13, 9, 13, 2, 0.8) : hold(6, 11, 8, 13, 2, 0.8);
return n === 0 ? hold(15, 15, 13, 12, 6, 0.8, true) : n === 1 ? hold(14, 10, 12, 9, 6, 0.8, true) : hold(14, 12, 12, 11, 6, 0.8, true);
}
if (f) return n === 0 ? hold(3, 8, 14, 14, 6) : n === 1 ? hold(8, 13, 14, 14, 2) : hold(11, 15, 14, 13, 1);
return n === 0 ? hold(16, 8, 4, 14, 6) : n === 1 ? hold(13, 8, 4, 14, 6, 0.9, true) : hold(6, 10, 4, 13, 5, 1, true);
}
function limb(p , a , b , c , hand ) {
line(p, a[0], a[1], b[0], b[1], c, 2, 2);
p(b[0], b[1], 2, 2, hand);
}
export function head(p , s , view ) {
const { skin: sk, hair: h, hatC: c } = s, skd = shade(sk, 0.8), cd = shade(c), cl = shade(c, 1.3), hl = shade(h, 1.18);
const F = view === 'front', R = view === 'right', B = view === 'back';
if (s.hat === 'sack') {
p(6, 4, 8, 7, c); p(7, 3, 6, 1, c); p(6, 2, 2, 2, c); p(12, 2, 2, 2, c); p(7, 3, 4, 1, cl); p(6, 4, 1, 6, cl);
p(13, 4, 1, 7, SACKD); p(6, 10, 8, 1, ROPE); p(7, 11, 6, 1, SACKD);
if (F) { p(7, 6, 2, 2, EYE); p(11, 6, 2, 2, EYE); p(9, 9, 2, 1, SACKD); }
if (R) { p(11, 6, 2, 2, EYE); p(8, 5, 1, 4, SACKD); }
if (B) { p(10, 4, 1, 6, SACKD); }
return;
}
p(7, 5, 6, 6, B ? h : sk);
if (F) { p(7, 5, 1, 3, h); p(12, 5, 1, 3, h); p(8, 8, 1, 1, EYE); p(11, 8, 1, 1, EYE); p(12, 9, 1, 2, skd); p(8, 10, 5, 1, skd); }
if (R) { p(7, 5, 2, 4, h); p(8, 8, 1, 1, sk); p(11, 7, 1, 2, EYE); p(13, 8, 1, 1, sk); p(8, 10, 5, 1, skd); }
if (B) { p(8, 9, 4, 1, shade(h, 0.8)); p(8, 10, 4, 1, skd); }
if (s.beard && !B) {
if (F) { p(7, 9, 6, 2, h); p(9, 9, 2, 1, skd); if (s.hat === 'old') { p(8, 11, 4, 2, h); p(9, 13, 2, 1, h); } }
else { p(9, 9, 4, 2, h); p(11, 9, 2, 1, skd); if (s.hat === 'old') { p(10, 11, 4, 2, h); p(11, 13, 2, 1, h); } }
}
switch (s.hat) {
case 'brim':
p(7, 1, 6, 4, c); p(7, 1, 3, 2, cl); p(12, 1, 1, 3, cd); p(9, 1, 2, 1, cd); p(7, 4, 6, 1, LEATHER);
p(R ? 4 : 3, 5, R ? 13 : 14, 1, cl); p(R ? 5 : 4, 6, R ? 11 : 12, 1, cd);
if (B) p(5, 6, 10, 1, c);
break;
case 'cap':
p(7, 3, 6, 3, c); p(8, 2, 4, 1, c); p(8, 2, 2, 2, cl); p(12, 3, 1, 3, cd);
if (F) p(7, 5, 6, 1, cd); if (R) p(11, 5, 4, 1, cd); if (B) p(8, 6, 4, 1, cd);
break;
case 'spikes': {
p(6, 4, 8, 2, h); p(7, 3, 6, 1, h); p(6, 6, 1, B ? 4 : 2, h); if (!R) p(13, 6, 1, B ? 4 : 2, h);
for (const [x, y] of (R ? [[4, 3], [6, 1], [9, 0], [12, 1], [4, 6]] : [[5, 2], [7, 1], [10, 0], [13, 2]]) ) { p(x, y + 1, 1, 3, h); p(x + 1, y + 2, 1, 2, h); p(x, y + 1, 1, 1, hl); }
if (!B) p(R ? 10 : 8, 9, R ? 3 : 4, 1, LEATHER);
break;
}
case 'kerchief':
p(7, 3, 6, 2, c); p(6, 4, B ? 8 : R ? 6 : 8, 2, c); p(6, 5, R ? 3 : B ? 8 : 1, 6, c); if (F) p(13, 5, 1, 6, c);
p(7, 3, 4, 1, cl); p(6, 10, 3, 1, cd); if (!R) p(11, 10, 3, 1, cd); if (F) p(9, 11, 2, 1, cd); if (B) p(8, 11, 4, 2, cd);
break;
case 'bun':
p(7, 3, 6, 2, h); p(6, 4, 2, 4, h); if (!R) p(12, 4, 2, 4, h); else p(6, 4, 2, 5, h);
if (R) p(3, 5, 3, 3, h); else p(8, 1, 4, 2, h); p(8, 3, 3, 1, hl);
break;
case 'hair': p(7, 3, 6, 2, h); p(6, 4, 1, 4, h); if (!R) p(13, 4, 1, 4, h); p(8, 3, 3, 1, hl); break;
case 'old': p(6, 5, 2, 5, h); if (!R) p(12, 5, 2, 5, h); p(7, 4, 6, 1, sk); p(8, 3, 4, 1, sk); if (B) p(8, 4, 4, 2, sk); break;
case 'helmet':
p(8, 1, 4, 1, c); p(7, 2, 6, 1, c); p(6, 3, 8, 3, c); p(8, 2, 3, 2, cl); p(12, 3, 2, 2, cd); p(6, 6, B ? 8 : R ? 2 : 1, 2, cd); if (F) p(13, 6, 1, 2, cd); p(6, 5, 8, 1, cd);
break;
default: sideHat(p, s, view);
}
}
function face(p , s , F ) {
const h = shade(s.hair, 0.72), sk = s.skin, x = F ? 7 : 9;
if (s.face === 1) { p(x, 9, F ? 6 : 4, 2, h); p(x + 1, 11, F ? 4 : 3, 1, shade(h, 0.8)); p(F ? 9 : 11, 9, 2, 1, shade(sk, 0.7)); }
else if (s.face === 2) { p(F ? 8 : 11, 9, F ? 4 : 3, 1, h); if (F) { p(7, 10, 1, 1, h); p(12, 10, 1, 1, h); } else p(10, 10, 1, 1, h); }
else if (s.face === 3) { const c = parseInt(sk.slice(1, 3), 16) > 200 ? BRICK : shade(sk, 1.6); p(10, 7, 1, 1, c); p(F ? 11 : 10, 8, 1, 1, c); p(F ? 12 : 11, 9, 1, 1, c); }
else if (s.face === 4) { p(7, 7, 3, 1, shade(sk, 0.6)); p(10, 7, 3, 2, EYE); p(11, 9, 1, 1, EYE); }
}
export function upper(p , s , view , H , wind = 0, up = false) {
const c = s.cloth, cl = shade(c, 1.2), cd = shade(c, 0.74), far = shade(c, 0.58), sk = s.skin, skd = shade(sk, 0.75);
const R = view === 'right', F = view === 'front';
const twin = s.draw === 'twin-cleavers' && s.arm !== 'none';
const wpn = () => { if (s.arm !== 'none') weapon(p, s.arm, H.h[0], H.h[1], H.d, H.k, s.draw, s.trim); };
if (view !== 'back') onBack(p, s, view, wind);
if (R && twin) weapon(p, s.arm, H.o[0], H.o[1], H.d, 0.9, s.draw);
if (R) limb(p, [10, 12], H.o, far, skd);
if (H.under) { wpn(); if (!R && !F) limb(p, [13, 11], H.h, cd, sk); }
if (R) { p(7, 11, 6, 6, c); p(7, 11, 2, 5, cl); p(11, 13, 2, 4, cd); }
else { p(6, 11, 8, 6, c); p(6, 11, 3, 5, cl); p(12, 11, 2, 6, cd); }
p(R ? 7 : 6, 16, R ? 6 : 8, 1, LEATHER);
if (F) p(9, 16, 2, 1, BONE);
if (s.torn) {
for (let i = 0; i < 5; i++) p((R ? 7 : 7) + i, 11 + i, 2, 1, LEATHER);
p(R ? 8 : 11, 14, 2, 2, SACKD);
}
if (s.apron && view !== 'back') { p(R ? 10 : 8, 12, R ? 3 : 4, 4, s.apron); p(R ? 10 : 8, 11, 1, 1, s.apron); p(R ? 12 : 11, 11, 1, 1, s.apron); }
if (s.apron && view === 'back') { line(p, 7, 11, 12, 15, s.apron); line(p, 12, 11, 7, 15, s.apron); }
onFront(p, s, view);
if (!R && !(H.under && !F)) {
const near = F ? [4, 11] : [14, 11];
limb(p, F ? [14, 11] : [4, 11], H.o, F ? cd : c, sk);
if (F && H.h[1] < 11) limb(p, near, H.h, c, sk);
else limb(p, near, H.h, F ? (s.torn ? sk : cl) : s.torn ? sk : cd, sk);
} else if (!R) limb(p, [5, 11], H.o, c, sk);
if (!R && twin) weapon(p, s.arm, H.o[0] + 1, H.o[1], H.d, 0.9, s.draw);
if (view === 'back' && s.hat !== 'wrap') onBack(p, s, view, wind);
head(p, s, view);
if (view === 'back' && s.hat === 'wrap') onBack(p, s, view, wind);
if (s.scarf) {
if (R) {
p(7, 10, 6, 2, SCARF); p(7, 10, 4, 1, SCARFL); p(9, 12, 4, 1, SCARFD);
if (wind === 0) { p(5, 11, 2, 2, SCARF); p(4, 12, 2, 4, SCARF); p(4, 15, 1, 2, SCARFD); }
else { const u = wind === 2 ? -1 : 0; p(4, 10 + u, 3, 2, SCARF); p(1, 11 - u, 4, 2, SCARF); p(-2, 10 + u, 3, 2, SCARFD); }
} else if (F) { p(6, 11, 8, 1, SCARF); p(7, 10, 6, 1, SCARFL); p(8, 12, 4, 1, SCARF); p(10, 13, 2, 3, SCARF); p(11, 13, 1, 3, SCARFD); }
else { p(6, 10, 8, 2, SCARF); p(6, 10, 5, 1, SCARFL); p(8, 12, 3, 4 + (wind & 1), SCARF); p(10, 12, 1, 5, SCARFD); }
}
if (s.face && view !== 'back') face(p, s, F);
if (s.hat === 'old' && F) p(9, 11, 2, 3, WHITEHAIR);
if (!H.under) {
wpn();
if (R) limb(p, [8, 12], H.h, s.torn ? sk : shade(c, 0.88), sk);
else { p(H.h[0], H.h[1], 2, 2, sk); if (F && s.arm === 'rifle') p(H.o[0], H.o[1], 2, 2, sk); }
}
if (s.cls === 'shieldman') shield(p, s, view, up);
}
function legs(p , s , view , pose ) {
const a = s.pants, d = shade(a, 0.7), boot = BOOT, bf = shade(BOOT, 0.75);
const n = pose === 'walk0' ? 1 : pose === 'walk2' ? 2 : pose.startsWith('strike') ? 3 : 0;
if (view === 'right') {
const leg = (x0 , x1 , c , b ) => { line(p, x0, 17, x1, 20, c, 2, 1); p(x1, 21, 3, 2, b); };
if (n === 0) { leg(10, 11, d, bf); leg(8, 8, a, boot); }
else if (n === 2) { leg(9, 12, d, bf); leg(9, 5, a, boot); }
else { leg(9, 5, d, bf); leg(9, 12, a, boot); }
} else {
const leg = (x , up , c ) => { p(x, 17, 3, 4 - up, c); p(x, 21 - up, 3, 2, boot); };
leg(6, n === 2 ? 2 : 0, a); leg(11, n === 1 ? 2 : 0, d);
}
if (s.long) {
const c = s.long === 'coat' ? s.cloth : s.pants, cd = shade(c, 0.74), sw = n === 1 || n === 3 ? 1 : n === 2 ? -1 : 0, len = s.long === 'skirt' ? 4 : 3;
if (view === 'right') { p(6, 17, 7, len, c); p(5, 18, 8 + Math.abs(sw), len - 1, c); p(11, 17, 2, len, cd); }
else { p(5, 17, 10, len, c); p(5, 17, 2, len, shade(c, 1.2)); p(13, 17, 2, len, cd); if (s.long === 'coat') p(9, 17, view === 'back' ? 1 : 2, len, view === 'back' ? cd : a); else p(8 + sw, 18, 1, len - 1, cd); }
}
}
export function figure(p , s , view , pose ) {
if (pose === 'down') {
const v = view === 'back' ? 'back' : 'front';
const q = (x, y, w, h, c) => p(y + 0, 21 - x - w + 1, h, w, c);
weapon(p, s.arm, 9, 21, 0, 0.9, s.draw, s.trim);
legs(q, { ...s, long: undefined }, v, 'walk0');
upper(q, { ...s, arm: 'none', cls: s.cls === 'officer' ? 'none' : s.cls === 'shieldman' ? 'none' : s.cls, extra: undefined }, v, hold(3, 7, 15, 15, 0));
if (s.long) p(17, 7, 3, 10, shade(s.cloth, 0.85));
return;
}
const up = pose === 'walk1' || pose === 'walk3' ? 1 : pose === 'block' ? -1 : 0;
const lean = view === 'right' ? (pose === 'strike1' || pose === 'strike2' ? 1 : pose === 'strike0' ? -1 : 0) : 0;
const body = (x, y, w, h, c) => p(x + lean, y - up, w, h, c);
if (s.cls === 'marksman' && pose === 'aim') {
const c = s.pants, d = shade(c, 0.7), low = moved(p, 0, 4);
if (view === 'right') { p(5, 19, 6, 3, d); p(3, 21, 4, 2, BOOT); p(9, 18, 5, 2, c); p(12, 19, 2, 3, c); p(12, 21, 3, 2, BOOT); }
else { p(5, 19, 4, 4, c); p(11, 20, 4, 3, d); p(5, 22, 4, 1, BOOT); p(11, 22, 4, 1, BOOT); }
upper(low, s, view, holdOf(s.arm, view, pose));
return;
}
legs(p, s, view, pose);
if (up > 0) p(view === 'right' ? 8 : 6, 16, view === 'right' ? 4 : 8, 1, s.long ? s.cloth : s.pants);
upper(body, s, view, holdOf(s.arm, view, pose), 0, pose === 'block');
}
