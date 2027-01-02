/*! OpLord (c) 2026 littleapp.link */
import { isSea, shore } from '../world/sea.js';
export const angDiff = (a , b ) => { const d = (((a - b) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; return d; };
export const dist = (a , b ) => Math.hypot(a.x - b.x, a.y - b.y);
const REACH = 80, WIDE = 600;
const TILE = 16;
export class Space {
solids ;
size ;
blocked ;
fields = new Map ();
wide = new Map ();
queue ; across ; tiles ;
ox ; oy ; world ; worldH ;
afloat ; deck = null;
constructor(size , solids , ox = 0, oy = 0, world = size, worldH = world, afloat = false) {
this.afloat = afloat;
this.worldH = worldH;
this.size = size; this.ox = ox; this.oy = oy; this.world = world;
this.solids = solids;
this.blocked = new Uint8Array(size * size); this.queue = new Int32Array(size * size);
this.across = Math.ceil(size / TILE); this.tiles = Array.from({ length: this.across * this.across }, () => []);
if (world > 1000) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (isSea(ox + x + 0.5, oy + y + 0.5) !== afloat) this.blocked[y * size + x] = 1;
for (const s of solids) {
const lo = (v , k ) => Math.max(0, Math.floor((v - 1) / k)), hi = (v , k , n ) => Math.min(n - 1, Math.floor((v + 1) / k));
for (let y = lo(s.y - oy, TILE); y <= hi(s.y + s.h - oy, TILE, this.across); y++) for (let x = lo(s.x - ox, TILE); x <= hi(s.x + s.w - ox, TILE, this.across); x++) this.tiles[y * this.across + x] .push(s);
for (let y = lo(s.y - oy, 1); y <= hi(s.y + s.h - oy, 1, size); y++) for (let x = lo(s.x - ox, 1); x <= hi(s.x + s.w - ox, 1, size); x++) { const px = ox + x + 0.5, py = oy + y + 0.5; if (px > s.x - 0.45 && px < s.x + s.w + 0.45 && py > s.y - 0.45 && py < s.y + s.h + 0.45) this.blocked[y * size + x] = 1; }
}
}
at(x , y ) { const a = Math.floor((x - this.ox) / TILE), b = Math.floor((y - this.oy) / TILE); return a < 0 || b < 0 || a >= this.across || b >= this.across ? this.solids : this.tiles[b * this.across + a] ; }
inside(x , y , r ) {
return this.at(x, y).some((s) => x > s.x - r && x < s.x + s.w + r && y > s.y - r && y < s.y + s.h + r);
}
clear(x0 , y0 , x1 , y1 , r = 0) {
const t = (v , o ) => Math.floor((v - o) / TILE), ax = t(Math.min(x0, x1), this.ox), bx = t(Math.max(x0, x1), this.ox), ay = t(Math.min(y0, y1), this.oy), by = t(Math.max(y0, y1), this.oy);
if (ax < 0 || ay < 0 || bx >= this.across || by >= this.across || (bx - ax + 1) * (by - ay + 1) > 16 || r > 1) return this.free(this.solids, x0, y0, x1, y1, r);
for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) if (!this.free(this.tiles[y * this.across + x] , x0, y0, x1, y1, r)) return false;
return true;
}
free(solids , x0 , y0 , x1 , y1 , r ) {
const dx = x1 - x0, dy = y1 - y0;
for (const s of solids) {
let t0 = 0, t1 = 1, hit = true;
for (const [p, d, lo, hi] of [[x0, dx, s.x - r, s.x + s.w + r], [y0, dy, s.y - r, s.y + s.h + r]] ) {
if (Math.abs(d) < 1e-9) { if (p <= lo || p >= hi) { hit = false; break; } continue; }
const a = (lo - p) / d, b = (hi - p) / d;
t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
if (t0 >= t1) { hit = false; break; }
}
if (hit) return false;
}
return true;
}
push(p , r ) {
if (this.deck) { const d = this.deck, x = Math.min(d.x + d.w - r, Math.max(d.x + r, p.x)), y = Math.min(d.y + d.h - r, Math.max(d.y + r, p.y)), out = x !== p.x || y !== p.y; p.x = x; p.y = y; return out; }
let touched = false;
for (const s of this.at(p.x, p.y)) {
const l = p.x - (s.x - r), ri = s.x + s.w + r - p.x, t = p.y - (s.y - r), b = s.y + s.h + r - p.y;
if (l <= 0 || ri <= 0 || t <= 0 || b <= 0) continue;
touched = true;
const m = Math.min(l, ri, t, b);
if (m === l) p.x -= l; else if (m === ri) p.x += ri; else if (m === t) p.y -= t; else p.y += b;
}
if (this.world > 3000 && shore(p, this.afloat)) touched = true;
p.x = Math.min(this.world - 0.6, Math.max(0.6, p.x)); p.y = Math.min(this.worldH - 0.6, Math.max(0.6, p.y));
return touched;
}
field(gx , gy , reach ) {
const n = this.size, key = gy * n + gx, all = reach > REACH ? this.wide : this.fields, hit = all.get(key);
if (hit) return hit;
if (all.size > (reach > REACH ? 16 : 120)) all.clear();
const f = new Uint16Array(n * n).fill(65535), q = this.queue, blocked = this.blocked;
let a = 0, b = 0; f[key] = 0; q[b++] = key;
while (a < b) {
const c = q[a++] , x = c % n, d = f[c] + 1;
if (d > reach) break;
if (x + 1 < n && f[c + 1] > d && !blocked[c + 1]) { f[c + 1] = d; q[b++] = c + 1; }
if (x > 0 && f[c - 1] > d && !blocked[c - 1]) { f[c - 1] = d; q[b++] = c - 1; }
if (c + n < n * n && f[c + n] > d && !blocked[c + n]) { f[c + n] = d; q[b++] = c + n; }
if (c >= n && f[c - n] > d && !blocked[c - n]) { f[c - n] = d; q[b++] = c - n; }
}
all.set(key, f);
return f;
}
heading(x , y , tx , ty , r = 0.4) {
const far = Math.hypot(tx - x, ty - y), straight = Math.atan2(ty - y, tx - x);
if (far > 100) { const k = 90 / far; tx = x + (tx - x) * k; ty = y + (ty - y) * k; }
if (this.clear(x, y, tx, ty, r)) return straight;
if (far > 100) { tx = Math.floor(tx / 8) * 8 + 4; ty = Math.floor(ty / 8) * 8 + 4; }
return (far > 60 ? null : this.walk(x, y, tx, ty, REACH, r)) ?? this.walk(x, y, tx, ty, WIDE, r) ?? straight;
}
walk(x , y , tx , ty , reach , r ) {
const n = this.size, cx0 = (v ) => Math.min(n - 1, Math.max(0, Math.floor(v - this.ox))), cy0 = (v ) => Math.min(n - 1, Math.max(0, Math.floor(v - this.oy)));
let gx = cx0(tx), gy = cy0(ty);
for (let k = 1; this.blocked[gy * n + gx] && k < 9; k++)
for (let i = 0; i < 8; i++) { const cx = cx0(tx + Math.cos((i * Math.PI) / 4) * k), cy = cy0(ty + Math.sin((i * Math.PI) / 4) * k); if (!this.blocked[cy * n + cx]) { gx = cx; gy = cy; break; } }
const f = this.field(gx, gy, reach), x0 = cx0(x), y0 = cy0(y);
let best = this.blocked[y0 * n + x0] ? 65535 : f[y0 * n + x0] , a = null;
if (this.blocked[gy * n + gx]) return null;
for (const body of [r, 0.3]) {
for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
const cx = x0 + dx, cy = y0 + dy;
if (cx < 0 || cy < 0 || cx >= n || cy >= n) continue;
const v = f[cy * n + cx] ;
if (v < best && this.clear(x, y, this.ox + cx + 0.5, this.oy + cy + 0.5, body)) { best = v; a = Math.atan2(this.oy + cy + 0.5 - y, this.ox + cx + 0.5 - x); }
}
if (a !== null) break;
}
if (a === null && best < 65535 && best > 0) a = Math.atan2(this.oy + y0 + 0.5 - y, this.ox + x0 + 0.5 - x);
return a;
}
}
