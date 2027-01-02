/*! OpLord (c) 2026 littleapp.link */
import { FX } from './effects.js';
import { flagPic } from './flags.js';
import { rand } from './ground.js';
import { specOf } from './looks.js';
import { riderFig } from './mounts.js';
import { line, moved, shade, sprite } from './paint.js';
import { CITY, CITYL, DUSTL, FAR, FARD, FORE, FORED, NEAR, NEARD, NEARL, SCARF, SKY, SUN, SUNL, WOODL, YOU } from './palette.js';
import { figure } from './people.js';
export const LOOP = 320;
let scene = null;
export const sheet = (w , h ) => {
const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
const g = cv.getContext('2d') ;
return [cv, (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); }];
};
export const ridge = (x , seed , amp ) => { let v = 0; for (let k = 1; k <= 5; k++) v += Math.sin(((x * k * (k > 3 ? 2 : 1)) / LOOP) * Math.PI * 2 + rand(k, seed, 40) * 7) / k; return Math.round((v * amp) / 2); };
export function city(p , x0 , y , w ) {
const lit = (x , yy ) => { if (rand(x, yy, 41) > 0.55) p(x, yy, 1, 1, SUN); };
for (let x = 4, i = 0; x < w - 6; i++) {
const bw = 5 + Math.floor(rand(i, 1, 42) * 9), mid = 1 - Math.abs((x + bw / 2) / w - 0.5) * 2, bh = 12 + Math.floor(rand(i, 2, 42) * 9 + mid * 16);
p(x0 + x, y - bh, bw, bh, i & 1 ? CITYL : CITY); p(x0 + x, y - bh, 1, bh, FAR);
if (i % 3 === 0) p(x0 + x + (bw >> 1), y - bh - 5, 1, 5, CITY); if (i % 3 === 1) { p(x0 + x - 1, y - bh - 1, bw + 2, 1, CITY); p(x0 + x + 1, y - bh - 3, bw - 2, 2, CITY); }
for (let b = y - bh + 3; b < y - 13; b += 4) for (let a = 2; a < bw - 1; a += 3) lit(x0 + x + a, b);
x += bw + (rand(i, 3, 42) > 0.6 ? 2 : 0);
}
const hall = x0 + (w >> 1);
p(hall - 10, y - 32, 20, 32, CITY); p(hall - 10, y - 32, 1, 32, FAR); p(hall - 7, y - 42, 13, 10, CITYL); p(hall - 7, y - 42, 1, 10, FAR); p(hall - 3, y - 50, 11, 9, CITY); p(hall - 3, y - 50, 11, 1, FAR);
p(hall + 5, y - 60, 1, 10, CITY); p(hall + 6, y - 60, 6, 3, SCARF); line(p, hall - 7, y - 42, hall - 20, y - 50, CITY); p(hall - 20, y - 50, 1, 6, CITY); for (const [a, b] of [[-6, 28], [-1, 28], [4, 28], [-4, 39], [1, 39], [0, 47], [4, 47]] ) p(hall + a, y - b, 2, 3, SUN);
p(x0, y - 11, w, 12, CITY); p(x0, y - 11, w, 1, FAR); for (let x = 0; x < w; x += 5) p(x0 + x, y - 13, 3, 2, CITY);
for (const f of [0, 0.24, 0.76, 1]) { const tx = x0 + Math.round(f * (w - 9)); p(tx, y - 19, 9, 20, CITY); p(tx - 1, y - 21, 11, 3, CITY); p(tx - 1, y - 21, 11, 1, FAR); p(tx + 4, y - 15, 1, 3, SUN); }
p(hall - 5, y - 9, 10, 10, FARD); p(hall - 4, y - 8, 8, 9, SKY[5] ); p(hall, y - 8, 1, 9, CITY);
}
function build(cw , ch ) {
const s = Math.max(1, Math.floor(Math.min(cw, ch) / 130)), w = Math.ceil(cw / s), h = Math.ceil(ch / s), hy = Math.round(h * (h > w ? 0.6 : 0.62));
const [back, p] = sheet(w, h), sx = Math.round(w * (w > h ? 0.26 : 0.3)), sr = Math.round(Math.min(w, h) * 0.15), sy = hy - Math.round(sr * 0.55);
for (let y = 0; y < hy + 2; y++) for (let x = 0; x < w; x++) {
const t = (y / hy) ** 1.25 * (SKY.length - 0.6) + ([0, 0.5, 0.75, 0.25][(y & 1) * 2 + (x & 1)] - 0.4) * 0.8;
p(x, y, 1, 1, SKY[Math.max(0, Math.min(SKY.length - 1, Math.floor(t)))] );
}
for (let i = 0; i < (w * hy) / 420; i++) { const x = Math.floor(rand(i, 1, 43) * w), y = Math.floor(rand(i, 2, 43) ** 1.6 * hy * 0.42); p(x, y, 1, 1, i % 4 ? SKY[4] : SUN); }
for (let y = -sr; y <= sr; y++) { const r = Math.round(Math.sqrt(sr * sr - y * y)); p(sx - r, sy + y, r * 2 + 1, 1, y > sr * 0.1 && (y & 3) === 0 ? SKY[6] : y < 0 ? SUNL : SUN); }
for (let i = 0; i < 9; i++) {
const y = Math.round(hy * (0.16 + 0.075 * i)), x = Math.floor(rand(i, 3, 44) * w * 1.2 - w * 0.2), l = Math.round((0.2 + rand(i, 4, 44) * 0.35) * w), c = SKY[Math.min(7, 2 + (i >> 1))] ;
p(x, y, l, 1, c); p(x + 5, y - 1, l * 0.6 | 0, 1, c); p(x + 9, y + 1, l * 0.7 | 0, 1, shade(c, 1.25));
}
for (let x = 0; x < w; x++) {
const t = (x / w) * 6.3, a = Math.max(0, Math.min(1, (Math.sin(t * 1.9 + 0.8) + 0.25) * 2.6)), H = 5 + Math.round(a * h * 0.055) + ridge(x * 2, 3, 2);
p(x, hy - H, 1, H + 2, FAR); if (a > 0.95) p(x, hy - H, 1, 1, SKY[5] ); if ((x * 7) % 11 < 3) p(x, hy - H + 3, 1, Math.max(0, H - 6), FARD);
}
const cityW = Math.round(Math.min(w * 0.62, 150)); city(p, w - cityW - Math.round(w * 0.05), hy + 1, cityW);
p(0, hy + 1, w, h - hy, NEARD);
const lo = sheet(w, h)[0], H = h - hy, [near, n] = sheet(LOOP, H + 14), [front, f] = sheet(LOOP, 40);
for (let x = 0; x < LOOP; x++) {
const a = 10 + ridge(x, 7, 4), b = 12 + Math.round(H * 0.24) + ridge(x, 8, 5);
n(x, a, 1, H + 14 - a, NEARD); n(x, a, 1, 1, NEARL);
n(x, b, 1, H + 14 - b, NEAR); n(x, b, 1, 1, SKY[6] ); n(x, b + 1, 1, 1, NEARL);
for (let y = b + 5; y < H + 14; y++) { const r = rand(x >> 2, y, 45); if (r > 0.94) n(x, y, 1, 1, NEARL); else if (r < 0.05) n(x, y, 1, 1, NEARD); }
}
const road = 12 + Math.round(H * 0.5);
for (let x = 0; x < LOOP; x++) { const e = Math.round(rand(x >> 1, 1, 46) * 2); n(x, road - 8 + e, 1, 20 - e, NEARL); for (const y of [road - 2, road + 7]) if (rand(x >> 4, y, 47) > 0.2) n(x, y, 1, 1, NEARD); }
for (let x = 0; x < LOOP; x++) { const a = 24 + ridge(x, 9, 6); f(x, a, 1, 40 - a, FORE); f(x, a, 1, 1, NEARD); f(x, a + 5, 1, 40, FORED); }
for (let i = 0; i < 9; i++) { const x = 8 + Math.floor((i * LOOP) / 9 + rand(i, 5, 48) * 14), y = 26 + ridge(x, 9, 6); for (let k = 0; k < 5; k++) { const t = 3 + Math.floor(rand(i, k, 49) * 6), o = k - 2; line(f, x + k, y + 1, x + k + o * 2, y - t, FORED); if (k % 2) line(f, x + k + o, y - (t >> 1), x + k + o * 3, y - t + 1, FORED); } }
return { cw, ch, w, h, s, hy, lo, back, near, front };
}
const man = (l , f ) => sprite(`t|${l.weapon}|${l.variant}|${f}`, () => ({ w: 22, h: 26, ax: 11, ay: 24, paint: (p) => figure(moved(p, 1, 2), specOf(l), 'right', `walk${f}` ) }));
const mounted = (l , f ) => sprite(`T|${l.side}|${l.variant}|${f}`, () => ({ w: 34, h: 31, ax: 17, ay: 29, paint: (p) => riderFig(moved(p, 2, 2), specOf(l), 'right', `gallop${f}` ) }));
export function title(cv , t ) {
if (!scene || scene.cw !== cv.width || scene.ch !== cv.height) scene = build(cv.width, cv.height);
const { w, h, s, hy, lo, back, near, front } = scene, g = lo.getContext('2d') , H = h - hy;
const put = (q , x , y ) => { g.drawImage(q.cv, Math.round(x) - q.ax, Math.round(y) - q.ay); };
const roll = (c , x , y ) => { let i = -(((x % LOOP) + LOOP) % LOOP); for (; i < w; i += LOOP) g.drawImage(c, Math.floor(i), y); };
const cityW = Math.round(Math.min(w * 0.62, 150)), cx = w - cityW - Math.round(w * 0.05);
g.drawImage(back, 0, 0);
for (const f of [0.2, 0.68]) for (let i = 0; i < 7; i++) {
const a = (t * 0.35 + i / 7) % 1; g.globalAlpha = 0.5 * (1 - a); g.fillStyle = SKY[1] ; const r = 2 + Math.round(a * 5); g.fillRect(Math.round(cx + cityW * f - a * 26), Math.round(hy - 24 - a * 34), r, r - 1);
}
g.globalAlpha = 1;
const walk = t * 15; roll(near, walk, hy - 10);
const y0 = hy + 2 + Math.round(H * 0.5), lead = Math.round(w * (w > h ? 0.7 : 0.72));
const shade2 = (x , y , n ) => { g.globalAlpha = 0.3; g.fillStyle = FORED; g.fillRect(Math.round(x) - 2, y - 1, n, 2); g.fillRect(Math.round(x) + 2, y + 1, n - 7, 1); g.globalAlpha = 1; };
const guns = ['rebar-spear', 'scrap-rifle', 'rebar-spear', 'machete'];
const cloth = (x , y , i , a , b ) => { g.fillStyle = WOODL; g.fillRect(x, y - 44, 1, 36); const f = Math.floor(t * 5 + i) % 3; const q = sprite(`tf|${a}|${b}|${i % 4}|${f}`, () => flagPic(a, b, i % 4, '', f)); g.save(); g.translate(x, y - 44); g.scale(-1, 1); g.drawImage(q.cv, -q.ax, -q.ay); g.restore(); };
for (const file of [0, 1]) for (let i = Math.ceil((lead - 14) / 17); i >= 0; i--) {
const x = lead - 34 - i * 17 - file * 8, y = y0 - 5 + file * 9, f = (Math.floor(t * 6) + i * 3 + file) % 4, v = (i * 3 + file * 5) & 7;
if (x < -20) continue;
shade2(x, y, 17);
const flagman = file === 0 && i % 4 === 1;
if (flagman) cloth(x + 5, y - (f & 1), i >> 2, (i >> 2) & 1 ? YOU : SCARF, (i >> 2) & 1 ? SCARF : SUN);
put(man({ side: 'militia', cls: 'none', weapon: flagman ? null : guns[(i + file) & 3] , variant: v, mine: true }, f), x, y);
}
const f = Math.floor(t * 7) % 4, you = mounted({ side: 'you', cls: 'none', weapon: 'machete', variant: 0, mine: true }, f);
shade2(lead, y0 + 5, 28); put(you, lead, y0 + 4);
for (let i = 0; i < 12; i++) {
const a = (t * 0.9 + i / 12) % 1, x = lead - 8 - a * 26 - (i % 4) * Math.round(lead / 4), y = y0 + 5 - a * 6, q = FX[a < 0.3 ? 'dust0' : a < 0.65 ? 'dust1' : 'dust2'], d = sprite(`td|${a < 0.3 ? 0 : a < 0.65 ? 1 : 2}`, () => q);
g.globalAlpha = 0.75 * (1 - a); put(d, x, y);
}
g.globalAlpha = 1;
roll(front, walk * 1.8, h - 34);
for (let i = 0; i < w / 9; i++) {
const v = 22 + rand(i, 1, 50) * 40, x = w + 12 - ((t * v + rand(i, 2, 50) * (w + 24)) % (w + 24)), y = hy - 14 + rand(i, 3, 50) * (H + 10) + Math.sin(t * 1.3 + i) * 3;
g.globalAlpha = 0.25 + rand(i, 4, 50) * 0.45; g.fillStyle = DUSTL; g.fillRect(Math.round(x), Math.round(y), v > 45 ? 4 : 2, 1);
}
g.globalAlpha = 1;
const out = cv.getContext('2d') ;
out.imageSmoothingEnabled = false; out.drawImage(lo, 0, 0, w * s, h * s);
}
