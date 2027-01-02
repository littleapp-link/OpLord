/*! OpLord (c) 2026 littleapp.link */
import { badge, flag, flame, glow, person, prop, rider, smoke, torch, vehicle } from './index.js';
import { rand } from './ground.js';
import { shade } from './paint.js';
import { BRICK, CITY, CITYL, DARK, FACTION_COLOR, FAR, FORE, FORED, NEAR, NEARD, NEARL, RUSTD, SCARF, SHADE, SKY, SPARK, ST, STK, SUN, SUNL, WATER, WOOD, WOODD, WOODL } from './palette.js';
import { city, ridge } from './title.js';
const ease = (t , from , to ) => { const k = Math.max(0, Math.min(1, (t - from) / (to - from))); return k * k * (3 - 2 * k); };
const you = (c ) => ({ side: 'you', cls: 'none', weapon: 'machete', variant: 0, mine: true, ...(c.dress ? { dress: c.dress } : {}) });
const still = new Map ();
function once(key , w , h , paint ) { const k = `${key}|${w}|${h}`; let cv = still.get(k); if (!cv) { if (still.size > 6) still.clear(); cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d') ; paint((x, y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); }); still.set(k, cv); } return cv; }
class Set0 {
g ; w ; h ; t ; hy ;
constructor(g , t ) { this.g = g; this.w = g.canvas.width; this.h = g.canvas.height; this.t = t; this.hy = Math.round(this.h * (this.h > this.w ? 0.5 : 0.56)); g.globalAlpha = 1; g.imageSmoothingEnabled = false; }
put(q , x , y , flip = false) { if (!flip) { this.g.drawImage(q.cv, Math.round(x) - q.ax, Math.round(y) - q.ay); return; } this.g.save(); this.g.translate(Math.round(x), Math.round(y)); this.g.scale(-1, 1); this.g.drawImage(q.cv, -q.ax, -q.ay); this.g.restore(); }
box(x , y , w , h , c , a = 1) { this.g.globalAlpha = a; this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); this.g.globalAlpha = 1; }
light(x , y , r , a ) { this.g.save(); this.g.globalCompositeOperation = 'lighter'; this.g.globalAlpha = Math.max(0, Math.min(1, a)); this.put(glow(r), x, y); this.g.restore(); }
shadow(x , y , n = 14) { this.box(x - n / 2, y - 1, n, 2, FORED, 0.3); }
man(l , view , x , y , pose = 'walk0', flip = false) { this.shadow(x, y); this.put(person(l, view, pose), x, y, flip); }
step(i = 0) { return `walk${(Math.floor(this.t * 6) + i) % 4}` ; }
banner(x , y , tall , c , up = 1, i = 0) { this.box(x, y - tall, 1, tall, WOODL); this.put(flag(c.a, c.b, c.shape, c.mark, ((Math.floor(this.t * 5) + i) % 3) ), x, y - tall * up); }
embers(n , x0 , w , y0 , tall , a = 1) { for (let i = 0; i < n; i++) { const k = (this.t * (0.12 + rand(i, 1, 90) * 0.2) + rand(i, 2, 90)) % 1; this.box(x0 + rand(i, 3, 90) * w + Math.sin(this.t * 1.5 + i) * 4 + k * 10, y0 - k * tall, 1, 1, i % 3 ? SPARK : SUN, a * (1 - k)); } }
}
const sky = (name , s , colours , ground , more ) => {
s.g.drawImage(once(name, s.w, s.h, (p) => {
for (let y = 0; y < s.hy + 2; y++) for (let x = 0; x < s.w; x++) { const v = (y / s.hy) ** 1.2 * (colours.length - 0.6) + ([0, 0.5, 0.75, 0.25][(y & 1) * 2 + (x & 1)] - 0.4) * 0.8; p(x, y, 1, 1, colours[Math.max(0, Math.min(colours.length - 1, Math.floor(v)))] ); }
for (let x = 0; x < s.w; x++) { const a = 5 + ridge(x * 2, 3, 4); p(x, s.hy - a, 1, a + 2, shade(ground[1], 0.8)); }
p(0, s.hy, s.w, s.h - s.hy, ground[0]); for (let x = 0; x < s.w; x++) for (let y = s.hy + 2; y < s.h; y++) { const r = rand(x >> 2, y, 91); if (r > 0.95) p(x, y, 1, 1, ground[1]); }
more?.(p, s.w, s.hy, s.h);
}), 0, 0);
};
const stars = (s , a ) => { for (let i = 0; i < s.w / 3; i++) s.box(rand(i, 1, 92) * s.w, rand(i, 2, 92) ** 1.5 * s.hy * 0.8, 1, 1, i % 5 ? SKY[7] : SUNL, a * (0.5 + 0.5 * Math.sin(s.t * 1.7 + i))); };
const SCENES = {
fire(s, c) {
const wide = Math.min(s.w * 0.8, 150), x0 = Math.round((s.w - wide) / 2); sky('fire', s, SKY.slice(0, 6).map((q) => shade(q, 0.85)), [shade(NEARD, 0.75), shade(NEARD, 0.6)], (p, _w, hy) => city(p, x0, hy + 1, Math.round(wide)));
s.light(s.w / 2, s.hy - 10, Math.round(wide * 0.6), 0.5 + 0.12 * Math.sin(s.t * 7)); for (let i = 0; i < 7; i++) { const x = x0 + ((i + 0.5) / 7) * wide, y = s.hy - 10 - rand(i, 4, 93) * 26; for (let j = 0; j < 3; j++) { const k = (s.t * 0.16 + j / 3 + rand(i, j, 94)) % 1; s.g.globalAlpha = 0.55 * (1 - k); s.put(smoke(Math.floor(k * 4)), x + k * 16, y - 8 - k * 44); } s.g.globalAlpha = 1; s.put(flame(Math.floor(s.t * 8) + i), x, y); }
const pole = Math.round(s.w / 2 + 5), old = 1 - ease(s.t, 2.5, 5), up = ease(s.t, 5.2, 8.5), foe = FACTION_COLOR[c.sides[0] ] ?? STK; const foot = Math.max(s.hy - 58, 34); if (old > 0.05) s.banner(pole, foot, 26, { a: foe, b: DARK, shape: 0, mark: '' }, old); else s.banner(pole, foot, 26, c, Math.max(0.1, up));
s.embers(40, 0, s.w, s.hy + 10, s.hy * 0.95); const y = s.hy + Math.round((s.h - s.hy) * 0.32), cheer = s.t > 8.5; for (const file of [1, 0]) for (let i = 0; i < s.w / 17; i++) { const x = 6 + i * 17 + file * 8, yy = y + 14 + file * 13, hop = cheer && (Math.floor(s.t * 5) + i * 2 + file) % 3 === 0; if (Math.abs(x - s.w / 2) < 20 && !file) continue; s.shadow(x, yy); s.put(person({ side: 'militia', cls: i % 3 ? 'fighter' : 'spearman', weapon: i % 3 ? 'machete' : 'rebar-spear', variant: (i * 3 + file) & 7, mine: true }, 'back', hop ? 'strike1' : 'walk0'), x, yy - (hop ? 2 : 0)); }
s.shadow(s.w / 2, y + 10, 22); s.put(rider(you(c), 'back', cheer ? 'charge' : 'stand'), s.w / 2, y + 10);
},
oath(s, c) {
const rise = ease(s.t, 0, 12); sky('oath', s, SKY.slice(2), [NEAR, NEARL], (p, w, hy) => { for (let y = -13; y <= 13; y++) { const r = Math.round(Math.sqrt(169 - y * y)); p((w >> 1) - r, hy - 12 + y, r * 2 + 1, 1, y < 0 ? SUNL : SUN); } p(0, hy, w, 2, NEARD); }); s.light(s.w / 2, s.hy - 12, 60, 0.35 + rise * 0.35);
const n = Math.min(8, Math.max(4, Math.floor(s.w / 24))), far = s.hy + Math.round((s.h - s.hy) * 0.2), gap = s.w / n; for (let i = 0; i < n; i++) { const side = c.sides[i % c.sides.length] , at = 2 + ((i * 5) % n) * (8 / n), low = ease(s.t, at, at + 0.9), x = gap * (i + 0.5), col = FACTION_COLOR[side] ?? ST; s.banner(x + 7, far, 40 - low * 22, { a: col, b: shade(col, 0.6), shape: i & 3, mark: '' }, 1, i); s.man({ side, cls: 'officer', weapon: null, variant: i, mine: false, rank: 3 }, 'front', x, far + low * 3, low > 0.2 && low < 0.9 ? 'block' : 'walk0'); }
const y = s.hy + Math.round((s.h - s.hy) * 0.62); s.banner(s.w / 2 + 16, y + 2, 46, c); s.shadow(s.w / 2, y, 22); s.put(rider(you(c), 'back', 'stand'), s.w / 2, y);
},
legion(s) {
const cold = ease(s.t, 1.5, 5), day = ease(s.t, 5, 10), W = Math.min(s.w - 8, 128), x0 = Math.round((s.w - W) / 2); sky('legion0', s, SKY.slice(0, 5).map((q) => shade(q, 0.6)), [shade(NEARD, 0.6), shade(NEARD, 0.5)]); s.g.globalAlpha = day; sky2(s, 'legion1'); s.g.globalAlpha = 1; if (day > 0) { const y = s.hy + 10 - day * 34; s.g.save(); s.g.beginPath(); s.g.rect(0, 0, s.w, s.hy); s.g.clip(); for (let r = 11; r > 0; r--) s.box(x0 + 12 - r, y - Math.round(Math.sqrt(121 - r * r)), r * 2, Math.round(Math.sqrt(121 - r * r)) * 2, SUN); s.light(x0 + 12, y, 50, day * 0.6); s.g.restore(); }
for (const [i, x] of [0.2, 0.46, 0.72].entries()) { const cx = Math.round(x0 + W * x), top = s.hy - 62 + i * 7; if (cold < 1) for (let j = 0; j < 4; j++) { const k = (s.t * 0.22 + j / 4 + i * 0.3) % 1; s.g.globalAlpha = 0.6 * (1 - k) * (1 - cold); s.put(smoke(Math.floor(k * 4)), cx + 3 + k * 18, top - 2 - k * 40); } s.g.globalAlpha = 1; s.box(cx, top, 8, s.hy - top, STK); s.box(cx, top, 2, s.hy - top, ST); s.box(cx - 1, top, 10, 3, RUSTD); }
s.box(x0, s.hy - 28, W, 30, CITYL); s.box(x0, s.hy - 28, W, 2, FAR); for (let x = 0; x < W; x += 9) s.box(x0 + x, s.hy - 33, 5, 5, CITYL); for (let i = 0; i < 10; i++) { const x = x0 + 6 + i * ((W - 12) / 10), out = s.t > 1.5 + ((i * 7) % 10) * 0.35; if (Math.abs(x - s.w / 2) > 12) s.box(x, s.hy - 20, 4, 5, out ? CITY : SPARK); } s.box(s.w / 2 - 9, s.hy - 20, 18, 22, day > 0.1 ? SKY[5] : BRICK); if (cold < 1) s.light(s.w / 2, s.hy - 8, 34, 0.8 * (1 - cold));
const base = s.hy + 6, out = ease(s.t, 6, 7); if (out > 0) for (let i = 0; i < 9; i++) { const k = Math.max(0, Math.min(1, (s.t - 6 - i * 0.6) / 6)), dir = i % 2 ? 1 : -1, x = s.w / 2 + dir * k * (14 + i * Math.min(7, s.w / 24)), y = base + k * (10 + (i % 4) * ((s.h - s.hy) * 0.13)); if (s.t > 6 + i * 0.6) s.man({ side: 'townsfolk', cls: 'none', weapon: null, variant: i, mine: false }, 'front', x, y, k < 1 ? s.step(i) : 'walk0'); }
},
peace(s, c) {
sky('peace', s, SKY.slice(0, 4).map((q, i) => shade(q, 0.45 + i * 0.08)), [shade(FORED, 0.8), shade(FORE, 0.8)], (p, w, hy, h) => { p(0, hy + 12, w, 15, shade(FORE, 0.75)); for (let x = 0; x < w; x += 9) p(x, hy + 19, 4, 1, shade(NEARD, 0.8)); void h; }); stars(s, 0.9);
for (let i = 0; i < 3; i++) { const run = s.w + 190, x = ((s.t * 17 + i * 62) % run) - 60, y = s.hy + 25; if (x < s.w + 40) { s.put(vehicle('truck', 'right', (Math.floor(s.t * 8) & 1) , true, false), x, y); s.light(x + 34, y - 4, 22, 0.85); s.light(x + 52, y - 2, 26, 0.45); } }
const fx = Math.round(s.w / 2), fy = s.hy + Math.round((s.h - s.hy) * 0.66), n = 6; for (let i = 0; i < n; i++) { const a = Math.PI * (1.12 + (i / (n - 1)) * 0.76), x = fx + Math.cos(a) * 34, y = fy + Math.sin(a) * 15 + 6; s.man({ side: c.sides[i % c.sides.length] , cls: 'officer', weapon: null, variant: i, mine: false, rank: 3 }, 'front', x, y); } s.put(prop('campfire'), fx, fy + 6); s.put(flame(Math.floor(s.t * 8)), fx, fy); s.light(fx, fy, 52, 0.8 + 0.1 * Math.sin(s.t * 9)); s.man(you(c), 'back', fx, fy + 24); s.embers(12, fx - 6, 12, fy - 4, 40);
},
loyal(s, c) {
const col = FACTION_COLOR[c.sides[0] ] ?? SCARF, fl = s.hy + 4, m = s.w / 2; s.g.drawImage(once('loyal', s.w, s.h, (p) => { p(0, 0, s.w, s.h, shade(DARK, 0.7)); for (let y = 0; y < fl; y += 7) for (let x = (y / 7) % 2 ? -6 : 0; x < s.w; x += 13) p(x, y, 12, 6, rand(x, y, 95) > 0.6 ? shade(SHADE, 0.8) : shade(SHADE, 0.7)); for (let x = 10; x < s.w; x += 34) { p(x, 0, 9, fl, shade(STK, 0.7)); p(x, 0, 2, fl, STK); p(x - 2, fl - 5, 13, 5, STK); } for (let y = fl; y < s.h; y++) p(0, y, s.w, 1, (y - fl) % 9 === 0 ? shade(WOODD, 0.6) : shade(WOODD, 0.8)); p(m - 15, fl, 30, s.h - fl, shade(BRICK, 0.8)); p(m - 15, fl, 1, s.h - fl, SUN); p(m + 14, fl, 1, s.h - fl, SUN); }), 0, 0);
for (let i = 0; i < 4; i++) { const x = m + (i < 2 ? -1 : 1) * (i % 2 ? 58 : 34); s.put(flag(col, shade(col, 0.6), 2, '', (Math.floor(s.t * 2 + i) % 3) ), x - 6, 14); } for (const x of [m - 46, m + 46]) { s.put(torch(Math.floor(s.t * 7)), x, fl - 18); s.light(x, fl - 24, 36, 0.75 + 0.1 * Math.sin(s.t * 11 + x)); }
const y = fl + 14; s.box(m - 34, y - 4, 68, 7, shade(STK, 0.9)); s.box(m - 34, y - 4, 68, 1, ST); for (const [x, tall] of [[m - 12, 32], [m + 14, 25]] ) { s.box(x - 9, y - tall, 18, tall, WOOD); s.box(x - 9, y - tall, 18, 2, SUN); s.box(x - 7, y - tall + 3, 14, tall - 5, x < m ? shade(col, 0.8) : BRICK); } s.put(person({ side: c.sides[0] , cls: 'officer', weapon: null, variant: 2, mine: false, rank: 3 }, 'front', s.t > 6 && s.t < 8.5 ? 'strike1' : 'walk0'), m - 12, y);
const k = ease(s.t, 1.5, 6), sit = ease(s.t, 8.5, 11), from = s.h + 6, yy = from + (y + 22 - from) * k, x = m + sit * 14; if (sit < 1) s.man(you(c), 'back', x, yy + (y + 1 - yy) * sit, (k > 0 && k < 1) || (sit > 0 && sit < 1) ? s.step() : 'walk0'); else s.put(person({ ...you(c), weapon: null }, 'front', 'walk0'), m + 14, y);
for (let i = 0; i < s.w / 16; i++) { const q = 8 + i * 16; if (Math.abs(q - m) > 22) s.man({ side: c.sides[0] , cls: 'spearman', weapon: 'rebar-spear', variant: i, mine: false, rank: 2 }, q < m ? 'right' : 'right', q, y + 26 + (i % 2) * 12, s.t > 11 && (Math.floor(s.t * 4) + i) % 3 === 0 ? 'strike1' : 'walk0', q > m); }
},
whole(s, c) {
const W = Math.min(s.w - 8, Math.round((s.hy + 30) * 1.4)), H = Math.round(W / 1.436), x0 = Math.round((s.w - W) / 2), y0 = Math.max(4, Math.round((s.hy + 34 - H) / 2)), done = ease(s.t, 1, 11), pts = c.places ?? []; s.box(0, 0, s.w, s.h, shade(WOODD, 0.55)); s.box(x0 - 3, y0 - 3, W + 6, H + 6, WOOD);
s.g.drawImage(once('whole', W, H, (p) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const land = c.land?.(x / W, y / H) ?? true, r = rand(x, y, 96); p(x, y, 1, 1, land ? (r > 0.85 ? NEARL : r < 0.1 ? NEARD : NEAR) : r > 0.9 ? shade(WATER, 0.9) : shade(WATER, 0.65)); } }), x0, y0);
const n = Math.round(done * pts.length); pts.forEach(([px, py, big], i) => { const x = x0 + px * W, y = y0 + py * H, on = i < n, r = big ? 2 : 1; s.box(x - r - 1, y - r - 1, r * 2 + 3, r * 2 + 3, on ? SUNL : DARK); s.box(x - r, y - r, r * 2 + 1, r * 2 + 1, on ? c.a : STK); if (on && i > n - 5) s.light(x, y, 10, 0.9); }); if (n > 0 && done < 1) { const [px, py] = pts[Math.min(pts.length, n) - 1] ; s.put(badge(c.mark, c.a, ''), x0 + px * W, y0 + py * H - 6); }
const y = y0 + H + Math.min(34, Math.max(22, (s.h - y0 - H) * 0.34)); s.put(rider(you(c), 'front', 'stand'), s.w / 2, y); s.banner(s.w / 2 - 48, y, 34, c); s.banner(s.w / 2 + 20, y, 34, c, 1, 1); if (done >= 1) s.embers(30, 0, s.w, s.h * 0.75, s.h * 0.7);
},
};
const sky2 = (s , name ) => sky(name, s, SKY.slice(3), [NEAR, NEARL]);
export function finale(cv , film , t , cast ) { SCENES[film](new Set0(cv.getContext('2d') , t), cast); }
