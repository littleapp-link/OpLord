/*! OpLord (c) 2026 littleapp.link */
import { dent, mark, } from '../art/index.js';
const N = 256, PX = 8, MOST = 48;
export class Marks {
sheets = new Map (); from = new Map (); ask ; lands = new Map ();
constructor(kind ) { this.ask = kind; }
kind(x , y ) { const id = Math.floor(x / 4) * 100003 + Math.floor(y / 4); let k = this.lands.get(id); if (!k) { if (this.lands.size > 3000) this.lands.clear(); k = this.ask(x, y); this.lands.set(id, k); } return k; }
clear() { this.soon.length = 0; this.sheets.clear(); this.from.clear(); }
get size() { return this.sheets.size; }
on(x , y , w , h , f ) {
for (let j = Math.floor(y / N); j <= Math.floor((y + h - 1) / N); j++) for (let i = Math.floor(x / N); i <= Math.floor((x + w - 1) / N); i++) {
const k = `${i},${j}`; let cx = this.sheets.get(k);
if (!cx) { const c = document.createElement('canvas'); c.width = c.height = N; cx = c.getContext('2d') ; this.sheets.set(k, cx); if (this.sheets.size > MOST) this.sheets.delete(this.sheets.keys().next().value ); }
f(cx, x - i * N, y - j * N);
}
}
lay(n , x , y ) { const s = mark(n), px = Math.round(x * PX) - s.ax, py = Math.round(y * PX) - s.ay; if (this.kind(x, y) !== 'sea') this.on(px, py, s.cv.width, s.cv.height, (cx, a, b) => cx.drawImage(s.cv, a, b)); }
soon = []; wait = 0;
press(x , y , w , h ) { if (this.soon.length < 4000) this.soon.push(x, y, w, h); }
flush() { const q = this.soon; for (let i = 0; i < q.length; i += 4) { const k = this.kind(q[i] , q[i + 1] ); if (k !== 'sea') this.on(Math.round(q[i] * PX), Math.round(q[i + 1] * PX), q[i + 2] , q[i + 3] , (cx, a, b) => { cx.fillStyle = dent(k); cx.fillRect(a, b, q[i + 2] , q[i + 3] ); }); } q.length = 0; }
tread(w , wheels ) {
const me = w.units[0] ; if (++this.wait >= 10) { this.wait = 0; this.flush(); }
for (const u of w.units) {
if ((u.id + w.tick) & 1) continue;
if (u.act === 'dead' || u.wall || Math.abs(u.x - me.x) > 45 || Math.abs(u.y - me.y) > 45) continue; const ride = u.horse !== null, was = this.from.get(u.id); if (!was) { this.from.set(u.id, [u.x, u.y, 0]); continue; }
const d = Math.hypot(u.x - was[0], u.y - was[1]), step = ride ? (wheels(u) ? 0.35 : 0.9) : 1.7; if (d < step) continue;
if (d < 4) { const nx = -(u.y - was[1]) / d, ny = (u.x - was[0]) / d, s = was[2] % 2 ? 1 : -1; if (ride && wheels(u)) for (const o of [-0.9, 0.9]) this.press(u.x + nx * o, u.y + ny * o * 0.6, 2, 1); else if (ride) { this.press(u.x + nx * 0.3 * s, u.y + ny * 0.3 * s, 2, 2); this.press(u.x - nx * 0.25 * s, u.y - ny * 0.25 * s + 0.35, 2, 1); } else this.press(u.x + nx * 0.18 * s, u.y + ny * 0.18 * s, 1, 1); }
was[0] = u.x; was[1] = u.y; was[2]++;
}
if (this.from.size > w.units.length + 200) this.from.clear();
}
feed(w , evs ) {
for (const e of evs) {
if (e.k === 'bomb') this.lay('scorch', e.x, e.y);
else if (e.k === 'gateDown') { this.lay('splinters', e.x - 1.5, e.y + 1); this.lay('splinters', e.x + 2, e.y + 1.8); }
else if (e.k === 'shot' && !e.hit) this.press(e.tx, e.ty, 2, 1);
else if (e.k === 'down') {
const u = w.units.find((q) => q.id === e.id), r = Math.random(), x = e.x + (Math.random() - 0.5) * 2.4, y = e.y + 0.5 + Math.random() * 1.2; if (!u || u.wall) continue;
this.lay(u.cls === 'shieldman' ? (r < 0.5 ? 'shield0' : 'shield1') : u.cls === 'spearman' || u.cls === 'lancer' ? (r < 0.35 ? 'stuck' : r < 0.7 ? 'shaft0' : 'shaft1') : u.cls === 'shooter' || u.cls === 'marksman' || u.cls === 'gunner' || u.cls === 'mounted-gunner' ? 'gun' : r < 0.4 ? 'cloth' : r < 0.7 ? 'shaft1' : 'stuck', x, y);
}
}
}
draw(cx , ox , oy , w , h ) {
if (!this.sheets.size) return;
for (let j = Math.floor(oy / N); j <= Math.floor((oy + h) / N); j++) for (let i = Math.floor(ox / N); i <= Math.floor((ox + w) / N); i++) { const s = this.sheets.get(`${i},${j}`); if (s) cx.drawImage(s.canvas, i * N - ox, j * N - oy); }
}
}
