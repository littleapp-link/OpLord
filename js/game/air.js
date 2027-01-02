/*! OpLord (c) 2026 littleapp.link */
import { daylight, dent, FIRES, flame, glow, lamps, litProp, prop, sandsheet, smoke, SMOKES, torch, tuft, windowsOf, wisp } from '../art/index.js';
import { hash } from '../core/world/layout.js';
import { fewFlashes, lessMotion } from './feel.js';
const PX = 8, CELL = 5, LIGHTS = 24, TORCHES = 7;
const SWAY = new Set(['scrub', 'crop', 'green-tree']);
export class Air {
hour = 12; storm = false;
light = [255, 255, 255]; up = 0; lit = []; torches = 0; calm = false; steady = false;
map = document.createElement('canvas'); mx = this.map.getContext('2d') ; grown = new Map (); land ;
constructor(land ) { this.land = land; }
forget() { this.grown.clear(); }
begin(ox , oy , w , h ) { this.box = [ox / PX, oy / PX, (ox + w) / PX, (oy + h) / PX]; this.light = daylight(this.hour, this.storm); this.up = lamps(this.light); this.lit.length = 0; this.torches = 0; this.calm = lessMotion(); this.steady = this.calm || fewFlashes(); }
laid = [0, 0]; turn = false; box = [0, 0, 0, 0];
add(x , y , r ) { const [a, b, c, d] = this.box, q = r / PX; if (this.lit.length < LIGHTS && x + q > a && x - q < c && y + q > b && y - q < d) this.lit.push([x, y, r]); }
wind(x , y , now ) { if (this.calm) return 0; const v = Math.sin(now / 620 - x * 0.22 + Math.sin(y * 0.13) * 1.3) + Math.sin(now / 1730 - x * 0.05) * 0.8 + (this.storm ? 1 : 0); return v > 1.15 ? 2 : v > 0.35 ? 1 : 0; }
low(x0 , y0 , x1 , y1 , now , ox , oy , w , h , cx , put ) {
for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) {
const id = i * 100003 + j; let g = this.grown.get(id); if (g === undefined) { g = this.grows(i, j); if (this.grown.size > 4000) this.grown.clear(); this.grown.set(id, g); } if (g < 0) continue;
const x = (i + 0.15 + hash(i, j, 61) * 0.7) * CELL, y = (j + 0.2 + hash(i, j, 62) * 0.7) * CELL, s = tuft(KINDS[g >> 2] , g & 3, this.wind(x, y, now)); if (s) put(s, x, y);
}
if (this.calm) return; const k = this.land.kind((x0 + x1) / 2, (y0 + y1) / 2); if (k === 'sea') return;
const n = this.storm ? 0 : k === 'green' || k === 'glass' ? 5 : 7, W = w + 90, H = h + 30;
for (let i = 0; i < n; i++) { const s = wisp(k, i + Math.floor(now / 340)), v = 0.011 + (i % 3) * 0.006, x = mod(i * 97 + now * v - ox, W) - 45, y = mod(i * 151 + Math.sin(now / 2600 + i) * 7 - oy, H) - 15; cx.drawImage(s.cv, Math.round(x) - s.ax, Math.round(y) - s.ay); }
}
grows(i , j ) {
const r = hash(i, j, 60), x = (i + 0.5) * CELL, y = (j + 0.5) * CELL, k = this.land.kind(x, y), thick = hash(Math.floor(i / 4), Math.floor(j / 4), 63);
if (r > ({ dust: 0.2, rust: 0.12, dune: 0.07, green: 0.34, salt: 0, glass: 0, sea: 0 })[k] * (0.4 + thick * 1.3)) return -1;
if (this.land.yards(x - 1, y - 1, x + 1, y + 1).some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 3)) return -1;
if (this.land.roads(x - 8, y - 8, x + 8, y + 8).some((q) => q.pts.some((b, n) => { const a = q.pts[n - 1]; if (!a) return false; const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < q.w / 2 + 3.5; }))) return -1;
return KINDS.indexOf(k) * 4 + Math.floor(hash(i, j, 64) * 4);
}
thing(name , x , y , now , put , slice ) {
const own = hash(Math.round(x * 4), Math.round(y * 4), 65), dark = this.up > 0.25;
if (SWAY.has(name)) { slice(prop(name), x, y, this.wind(x, y, now) > (name === 'green-tree' ? 1 : 0) ? 1 : 0); return; }
const panes = dark && own < 0.78 ? windowsOf(name) : null; put(panes?.length ? litProp(name) : prop(name), x, y);
if (panes?.length) for (const [a, b, w] of panes) { const s = prop(name); this.add(x + (a + w / 2 - s.ax) / PX, y + (b + 9 - s.ay) / PX, 26); }
const f = FIRES[name], beat = this.steady ? 0 : Math.floor(now / 110 + own * 50);
if (f && (dark || name === 'campfire')) { if (f.flame) put(flame(beat % 3), x + f.x / PX, y + f.y / PX); if (dark) this.add(x + f.x / PX, y + (f.flame && name !== 'campfire' ? -1 : -0.6), f.r - (this.steady ? 0 : [0, 3, 1, 4, 2][Math.floor(beat / 2) % 5] )); }
const s = SMOKES[name]; if (s && (own > 0.35 || name === 'campfire')) for (let k = 0; k < 4; k++) { const t = this.calm ? (k + 0.5) / 4 : (now / 3600 + k / 4 + own) % 1; put(smoke(Math.floor(t * 4)), x + s[0] / PX + t * t * 2.2 * (this.storm ? 2.5 : 1) + Math.sin(t * 7 + own * 9) * 0.2, y + s[1] / PX - t * 2.8); }
}
man(u , me , x , y , now , put ) {
if (this.up < 0.25 || u.act === 'dead') return; if (u === me) { this.add(x, y - 0.5, 46); return; }
if (this.torches >= TORCHES || u.side === 2 || u.horse !== null || u.wall || (u.kind !== 'officer' && u.id % 5 !== 0)) return; this.torches++;
put(torch(this.steady ? 0 : Math.floor(now / 130 + u.id) & 1), x - 0.95, y - 1.35); this.add(x, y - 0.6, 34);
}
over(cx , ox , oy , w , h , now ) {
const [r, g, b] = this.light, tone = `rgb(${r},${g},${b})`;
if (r + g + b < 762) {
cx.globalCompositeOperation = 'multiply';
if (this.up <= 0 || !this.lit.length) { cx.fillStyle = tone; cx.fillRect(0, 0, w, h); }
else {
const m = this.mx, W = w + EDGE * 2, H = h + EDGE * 2; let [lx, ly] = this.laid;
if (this.map.width !== W || this.map.height !== H || (this.turn = !this.turn) || Math.abs(ox - lx) > EDGE || Math.abs(oy - ly) > EDGE) {
if (this.map.width !== W || this.map.height !== H) { this.map.width = W; this.map.height = H; } this.laid = [lx, ly] = [ox, oy]; m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1; m.fillStyle = tone; m.fillRect(0, 0, W, H);
m.globalCompositeOperation = 'lighter'; m.globalAlpha = this.up; for (const [x, y, q] of this.lit) { const s = glow(q); m.drawImage(s.cv, Math.round(x * PX) - ox - s.ax + EDGE, Math.round(y * PX) - oy - s.ay + EDGE); }
}
cx.drawImage(this.map, lx - ox - EDGE, ly - oy - EDGE);
}
cx.globalCompositeOperation = 'source-over';
}
if (!this.storm) return; cx.globalAlpha = 0.16; cx.fillStyle = HAZE; cx.fillRect(0, 0, w, h); const gust = this.calm ? 0.4 : 0.4 + Math.sin(now / 900) * 0.13 + Math.sin(now / 370) * 0.06;
for (const [i, vx, vy] of [[0, 0.19, 0.03], [1, 0.33, 0.05]] ) { const s = sandsheet(i).cv, t = this.calm ? 0 : now; cx.globalAlpha = gust * (i ? 0.75 : 1); for (let y = -mod(oy - t * vy, 96); y < h; y += 96) for (let x = -mod(ox - t * vx, 96); x < w; x += 96) cx.drawImage(s, Math.floor(x), Math.floor(y)); }
cx.globalAlpha = 1;
}
}
const EDGE = 12, HAZE = dent('dust');
const mod = (a , n ) => ((a % n) + n) % n;
const KINDS = ['dust', 'rust', 'dune', 'salt', 'glass', 'green', 'sea'];
