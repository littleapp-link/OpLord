/*! OpLord (c) 2026 littleapp.link */
import { crowded, pressed, spread, } from './crowd.js';
import { badge, FACTION_COLOR, flag, fx, ground, horse, person, prop, rider, ship, vehicle } from '../art/index.js';
import { lettersOf } from '../i18n/game.js';
import { FACTIONS } from '../data/tables.js';
import { charging, held, isGun } from '../core/fight/combat.js';
import { Camera, PX } from './camera.js';
import { Air } from './air.js';
import { Marks } from './marks.js';
import { fewFlashes, TIERS, } from './feel.js';
const isShip = (k ) => k === 'skiff' || k === 'barge' || k === 'gunboat';
const BADGE = new Map(FACTIONS.map((f) => [f.id , f.badge ]));
const LETTERS = new Map(FACTIONS.map((f) => [f.id , lettersOf(f)]));
const NONE = [0, 0];
const CHUNK = 256, CM = CHUNK / PX;
const dist2 = (a , b ) => Math.hypot(a.x - b.x, a.y - b.y);
export class Renderer {
cam ;
cx ;
chunks = new Map ();
bits = [];
strike = new Map ();
prev = new Map ();
flash = new Map ();
dustT = 0;
scenery ;
goal = null;
air ; marks ; down = false;
constructor(cv , scenery ) { this.cam = new Camera(cv); this.cx = cv.getContext('2d', { alpha: false }) ; this.scenery = scenery; this.air = new Air({ kind: (x, y) => this.scenery.kind(x, y), roads: (a, b, c, d) => this.scenery.roads(a, b, c, d), yards: (a, b, c, d) => this.scenery.yards(a, b, c, d) }); this.marks = new Marks((x, y) => this.scenery.kind(x, y)); }
remember(w ) { for (const u of w.units) this.prev.set(u.id, [u.x, u.y]); if (this.prev.size > w.units.length + 200) this.prev.clear(); if (!this.deck) this.marks.tread(w, (u) => this.cars.has(u.id)); }
feed(w , evs ) {
if (!this.deck) this.marks.feed(w, evs);
const add = (b ) => { if (this.bits.length < 240) this.bits.push({ t: 0, life: 0.4, vx: 0, vy: 0, ...b }); }, me = w.units[0] ;
for (const e of evs) {
if (e.k === 'swing') { this.strike.set(e.id, 0.22); const u = w.units.find((q) => q.id === e.id); if (u && e.move !== 'thrust') add({ x: u.x + Math.cos(e.a) * 1.3, y: u.y - 1 + Math.sin(e.a) * 1.1, fx: ['slash0', 'slash1', 'slash2'], life: 0.15, a: e.a }); }
if (e.k === 'hit') {
add({ x: e.x, y: e.y - 1.2, fx: ['spark0', 'spark1'], life: 0.18 }); this.flash.set(e.id, 0.12);
if (!this.crowd || e.id === me.id || e.by === me.id) add({ x: e.x + (Math.random() - 0.5), y: e.y - 2.8, vy: -2.2, life: 0.7, text: String(e.dmg), big: e.crit || e.charge, col: e.id === me.id ? 'mine' : e.by === me.id ? 'you' : 'other' });
if (e.id === me.id) this.cam.shake(2.5);
if (e.charge && e.by !== me.id) for (let i = 0; i < 4; i++) add({ x: e.x + (Math.random() - 0.5) * 2, y: e.y, vx: (Math.random() - 0.5) * 5, vy: -1, fx: ['dust0', 'dust1', 'dust2'], life: 0.5 });
}
if (e.k === 'block' || e.k === 'parry') { add({ x: e.x, y: e.y - 1.2, fx: ['spark0', 'spark1'], life: 0.15 }); if (e.k === 'parry') add({ x: e.x, y: e.y - 3, fx: ['stun'], life: 0.6 }); }
if (e.k === 'shot') { const a = Math.atan2(e.ty - e.y, e.tx - e.x); add({ x: e.x + Math.cos(a) * 1.3, y: e.y - 1.3 + Math.sin(a), fx: [fewFlashes() ? 'puff0' : 'flash'], life: 0.06 }); add({ x: e.x + Math.cos(a) * 1.4, y: e.y - 1.3 + Math.sin(a), line: [e.tx, e.ty - 1.2], life: 0.09 }); add({ x: e.x + Math.cos(a) * 1.4, y: e.y - 1.4, fx: ['puff0', 'puff1'], vy: -0.6, life: 0.5 }); if (!e.hit) add({ x: e.tx, y: e.ty, fx: ['puff0', 'puff1'], life: 0.35 }); if (e.id === me.id) this.cam.shake(1.5); }
if (e.k === 'bomb') { for (let i = 0; i < 9; i++) add({ x: e.x + (Math.random() - 0.5) * 3, y: e.y + (Math.random() - 0.5) * 2, vx: (Math.random() - 0.5) * 6, vy: -2, fx: i % 3 ? ['dust0', 'dust1', 'dust2'] : [fewFlashes() ? 'puff0' : 'flash', 'spark0', 'puff1'], life: 0.55 }); this.cam.shake(4); }
if (e.k === 'gate') add({ x: e.x, y: e.y - 1.5, fx: ['spark0', 'spark1'], life: 0.15 });
if (e.k === 'gateDown') { for (let i = 0; i < 16; i++) add({ x: e.x + (Math.random() - 0.5) * 6, y: e.y, vx: (Math.random() - 0.5) * 6, vy: -2, fx: ['dust0', 'dust1', 'dust2'], life: 0.8 }); this.cam.shake(5); }
if (e.k === 'shot' && e.id === me.id && !e.hit && this.miss && !this.bits.some((b) => b.text === this.miss && b.t < 0.15)) add({ x: e.tx, y: e.ty - 2, vy: -1.4, life: 0.6, text: this.miss, col: 'other' });
if (e.k === 'brace') { add({ x: e.x, y: e.y - 1.5, fx: ['spark0', 'spark1'], life: 0.2 }); this.cam.shake(2); }
if (e.k === 'rally') add({ x: e.x, y: e.y - 3, fx: ['marker'], life: 0.6 });
if (e.k === 'down') add({ x: e.x, y: e.y, fx: ['dust0', 'dust1', 'dust2'], life: 0.5 });
}
}
burst(w , b ) {
const t = TIERS[b.tier], me = w.units[0] , a = Math.atan2(b.y - me.y, b.x - me.x), r = Math.random, few = fewFlashes(), big = b.fell || b.tier === 'smash'; this.cam.shake(t.shake, a);
const put = (q ) => { if (this.bits.length >= 240) this.bits.shift(); this.bits.push({ t: 0, life: 0.4, x: b.x, y: b.y, vx: 0, vy: 0, ...q }); };
for (let i = 0; i < t.dust; i++) { const c = a + (i / (t.dust - 1) - 0.5) * 2.8 + (r() - 0.5) * 0.3, v = 4.5 + r() * 2.5; put({ x: b.x + Math.cos(c) * 1.4, y: b.y + 0.3 + Math.sin(c) * 0.9, vx: Math.cos(c) * v, vy: Math.sin(c) * v * 0.5, fx: ['dust0', 'dust0', 'dust1'], life: 0.3 + r() * 0.15 }); }
for (let i = 0; i < t.chips; i++) { const c = a + (r() - 0.5) * (big ? 2.6 : 1.2), v = (big ? 5 : 3.5) + r() * 5; put({ y: b.y - 1.3, vx: Math.cos(c) * v, vy: Math.sin(c) * v * 0.6 - 2.5 - r() * 2.5, g: 17, fx: i % 3 ? ['chip0', 'chip1'] : ['clod'], life: 0.3 + r() * 0.25 }); }
if (big && !few) put({ y: b.y - 1.3, fx: ['burst0', 'burst1', 'burst2'], life: 0.2 });
}
chunk(i , j , budget ) {
const k = `${i},${j}`, hit = this.chunks.get(k);
if (hit) { this.chunks.delete(k); this.chunks.set(k, hit); return hit; }
if (budget.n <= 0) return null;
budget.n--;
const c = document.createElement('canvas'); c.width = c.height = CHUNK;
const x0 = i * CM, y0 = j * CM, sc = this.scenery;
ground(c.getContext('2d') , x0, y0, sc.roads(x0 - 8, y0 - 8, x0 + CM + 8, y0 + CM + 8), sc.yards(x0, y0, x0 + CM, y0 + CM), (x, y) => sc.kind(x, y));
this.chunks.set(k, c);
if (this.chunks.size > 80) this.chunks.delete(this.chunks.keys().next().value );
return c;
}
aim = null; scoped = false; post = null; reload = 0; miss = '';
brackets(x , y , tall , lock , ok ) {
const cx = this.cx, w = 10, k = lock ? 5 : 3, col = !ok ? '#b9ab90' : lock ? '#ff6a4d' : '#ffd34d'; for (const [c, o] of [['#2a1d14', 1], [col, 0]] ) { cx.fillStyle = c; for (const sx of [-1, 1]) for (const sy of [0, 1]) { const px = x + sx * w, py = y - (sy ? tall : -2); cx.fillRect(px - (sx > 0 ? k - 1 : 0) - o, py - o, k + o * 2, (lock ? 2 : 1) + o * 2); cx.fillRect(px - (lock && sx > 0 ? 1 : 0) - o, py - (sy ? 0 : k - 1) - o, (lock ? 2 : 1) + o * 2, k + o * 2); } }
}
shift = new Map(); crowd = false; heads = []; pressT = 0;
seen(u ) { const [a, b] = this.shift.get(u.id) ?? NONE; return [u.x + a, u.y + b]; }
forgetGround() { this.chunks.clear(); this.marks.clear(); this.air.forget(); }
draw(w , alpha , dt , now , real = dt) {
const me = w.units[0] , cx = this.cx, cam = this.cam, v = Math.hypot(me.vx, me.vy);
const at = (u ) => { const p = this.prev.get(u.id), [sx, sy] = this.shift.get(u.id) ?? NONE; return p && Math.abs(p[0] - u.x) < 3 && Math.abs(p[1] - u.y) < 3 ? [p[0] + (u.x - p[0]) * alpha + sx, p[1] + (u.y - p[1]) * alpha + sy] : [u.x + sx, u.y + sy]; };
this.crowd = crowded(w.units, me); spread(w.units, me, this.shift, dt); this.pressT = pressed(w.units, me) ? 1.5 : Math.max(0, this.pressT - dt);
const [mx, my] = at(me);
cam.fit((me.horse !== null && this.pressT <= 0) || this.scoped, dt); if (this.heart) cam.follow(this.heart.x, this.heart.y, 0, 0, dt, false); else if (this.watch) { const [ax, ay] = at(this.watch); cam.follow(ax, ay, 0, 0, dt, false); } else cam.follow(mx, my, me.vx, me.vy, dt, cam.x === 0 && cam.y === 0, this.aim?.sure ? this.aim.u : this.post);
if (charging(me) && v > 9) cam.shake(1);
cam.sway(real);
const [ox, oy] = cam.corner();
cx.imageSmoothingEnabled = false;
const i0 = Math.floor(ox / CHUNK), j0 = Math.floor(oy / CHUNK), i1 = Math.floor((ox + cam.w) / CHUNK), j1 = Math.floor((oy + cam.h) / CHUNK), budget = { n: this.chunks.size < 4 ? 99 : 1 };
for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = this.chunk(i, j, budget); if (c) cx.drawImage(c, i * CHUNK - ox, j * CHUNK - oy); else { cx.fillStyle = '#cda873'; cx.fillRect(i * CHUNK - ox, j * CHUNK - oy, CHUNK, CHUNK); } }
if (budget.n > 0) this.chunk(me.vx > 0 ? i1 + 1 : i0 - 1, me.vy > 0 ? j1 : j0, budget);
if (budget.n > 0) this.chunk(me.vx > 0 ? i1 : i0, me.vy > 0 ? j1 + 1 : j0 - 1, budget);
const put = (s , x , y , flip = false) => {
const px = Math.round(x * PX) - ox, py = Math.round(y * PX) - oy;
if (px < -60 || py < -20 || px > cam.w + 60 || py > cam.h + 90) return;
if (!flip) { cx.drawImage(s.cv, px - s.ax, py - s.ay); return; }
cx.save(); cx.translate(px, py); cx.scale(-1, 1); cx.drawImage(s.cv, -s.ax, -s.ay); cx.restore();
};
const shadow = (x , y , r ) => { cx.fillStyle = 'rgba(42,29,20,.28)'; const px = Math.round(x * PX) - ox, py = Math.round(y * PX) - oy; cx.fillRect(px - r, py - 1, r * 2, 2); cx.fillRect(px - r + 2, py - 2, r * 2 - 4, 4); };
const slice = (s , x , y , lean ) => {
const px = Math.round(x * PX) - ox - s.ax, py = Math.round(y * PX) - oy - s.ay, W = s.cv.width, H = s.cv.height, q = Math.round(H * 0.55); if (px < -60 || px > cam.w + 20 || py > cam.h + 20) return; if (!lean) { cx.drawImage(s.cv, px, py); return; }
cx.drawImage(s.cv, 0, 0, W, q, px + lean, py, W, q); cx.drawImage(s.cv, 0, q, W, H - q, px, py + q, W, H - q);
};
const list = [], m = 8, x0 = ox / PX - m, y0 = oy / PX - 3, x1 = (ox + cam.w) / PX + m, y1 = (oy + cam.h) / PX + 11;
this.air.begin(ox, oy, cam.w, cam.h);
if (!this.deck) { this.marks.draw(cx, ox, oy, cam.w, cam.h); this.air.low(x0, y0, x1, y1, now, ox, oy, cam.w, cam.h, cx, put); }
this.fly(real, true, ox, oy, put);
if (!this.deck) for (const p of this.scenery.props(x0, y0, x1, y1)) list.push({ y: p.y, f: () => this.air.thing(p.name , p.x, p.y, now, put, slice) });
if (this.job) { const j = this.job; list.push({ y: j.y, f: () => put(prop('pump'), j.x, j.y) }); }
const wave = (Math.floor(now / 260) % 4) ;
for (const f of this.scenery.flags(x0, y0, x1, y1)) list.push({ y: f.y + 0.05, f: () => { const s = flag(f.a, f.b, f.shape, f.mark, (wave === 3 ? 1 : wave) ); const px = Math.round(f.x * PX) - ox, py = Math.round(f.y * PX) - oy; cx.drawImage(s.cv, px + 2, py - 58); } });
for (const h of w.horses) if (h.rider === null) list.push({ y: h.hp > 0 ? h.y : h.y - 50, f: () => { if (h.kind && !isShip(h.kind)) { put(vehicle(h.kind, 'right', 0, false, h.hp <= 0), h.x, h.y, Math.cos(h.dir) < 0); return; } if (h.hp > 0) shadow(h.x, h.y, 11); put(horse('right', h.hp > 0 ? 'stand' : 'down'), h.x, h.y, Math.cos(h.dir) < 0); } });
for (const b of this.boats) list.push({ y: b.y, f: () => { this.hull(b.kind, b.x, b.y, b.dir, b.col, now, put); if (b.hp < 1) { const px = Math.round(b.x * PX) - ox, py = Math.round(b.y * PX) - oy - 46; cx.fillStyle = '#2a1d14'; cx.fillRect(px - 21, py, 42, 5); cx.fillStyle = '#ff6a4d'; cx.fillRect(px - 20, py + 1, Math.round(40 * Math.max(0, b.hp)), 3); } } });
if (this.deck) this.planks(this.deck, ox, oy, now, put);
this.full = w.full; this.cars.clear(); for (const h of w.horses) if (h.kind && h.rider !== null) this.cars.set(h.rider, h.kind);
for (const u of w.units) {
const [x, y] = at(u);
if (x < x0 || x > x1 || y < y0 || y > y1) continue;
list.push({ y: u.act === 'dead' ? y - 200 : u.act === 'floor' ? y - 0.6 : u.wall ? y + 2.2 : y, f: () => { const q = u.wall ? y - 2.4 : y; this.unit(u, x, q, now, put, shadow, me); this.air.man(u, me, x, q, now, put); } });
}
list.sort((a, b) => a.y - b.y);
this.heads.length = 0; for (const q of list) q.f(); this.weather(ox, oy, now); for (const [x, y, horse] of this.heads) this.team(x, y, false, horse, true);
if (this.goal) { const bob = Math.sin(now / 250) * 3; if (this.onScreen(this.goal.x, this.goal.y, ox, oy)) put(fx('marker'), this.goal.x, this.goal.y - 3 + bob / PX); else this.pointer(this.goal, ox, oy); }
if (this.aim && me.act !== 'dead') {
const t = this.aim, [tx, ty] = at(t.u), px = (x ) => Math.round(x * PX) - ox, py = (y ) => Math.round(y * PX) - oy;
for (const [dist, col, gap] of [[t.sure, '#ffe08a', 3.6], [t.far > t.sure ? t.far : 0, '#ff9a5a', 1.5]] ) if (dist > 0) { const n = Math.round(dist * gap); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, qx = px(mx + Math.cos(a) * dist), qy = py(my + Math.sin(a) * dist); cx.fillStyle = 'rgba(42,29,20,.7)'; cx.fillRect(qx - 1, qy - 1, 4, 4); cx.fillStyle = col; cx.fillRect(qx, qy, 2, 2); } }
if (this.onScreen(tx, ty, ox, oy)) { this.brackets(px(tx), py(ty), t.u.horse !== null ? 30 : 23, t.lock, t.ok); if (!t.ok) this.number(`${Math.round(Math.hypot(tx - mx, ty - my))} m`, px(tx), py(ty) - 32, '#d8cdb4', false); }
}
if (this.reload > 0) { const x = Math.round(mx * PX) - ox, y = Math.round(my * PX) - oy - (me.horse !== null ? 40 : 30); cx.fillStyle = '#2a1d14'; cx.fillRect(x - 15, y - 1, 30, 5); cx.fillStyle = '#ffd34d'; cx.fillRect(x - 14, y, Math.round(28 * Math.min(1, this.reload)), 3); }
if (w.siege) this.rings(w, ox, oy);
this.dustT -= dt;
if (this.dustT <= 0) { this.dustT = 0.05; for (const s of [...(isShip(this.cars.get(me.id)) ? [{ x: me.x, y: me.y, a: Math.atan2(me.vy, me.vx), v: Math.hypot(me.vx, me.vy) }] : []), ...(this.deck ? [] : this.boats.map((b) => ({ x: b.x, y: b.y, a: b.dir, v: b.v })))]) if (s.v > 2 && Math.random() < 0.7) this.bits.push({ t: 0, life: 1.1, x: s.x - Math.cos(s.a) * 5 + (Math.random() - 0.5) * 2, y: s.y - Math.sin(s.a) * 4 + (Math.random() - 0.5), vx: 0, vy: 0, fx: ['puff0', 'puff1'] }); for (const u of w.units) if (u.horse !== null && Math.hypot(u.vx, u.vy) > 8 && u.side !== 2 && this.bits.length < 160) this.bits.push({ t: 0, life: 0.55, x: u.x - u.vx * 0.1 + (Math.random() - 0.5) * 0.8, y: u.y + (Math.random() - 0.5) * 0.4, vx: 0, vy: -0.4, fx: ['dust0', 'dust1', 'dust2'] }); }
for (const [mapT] of [[this.strike], [this.flash]] ) for (const [k, t] of mapT) if (t - dt <= 0) mapT.delete(k); else mapT.set(k, t - dt);
this.fly(real, false, ox, oy, put);
}
fly(real , low , ox , oy , put ) {
const cx = this.cx; if (low) this.bits = this.bits.filter((b) => (b.t += real) < b.life);
for (const b of this.bits) {
if (low !== (b.fx?.[0]?.startsWith('dust') ?? false)) continue;
const x = b.x + b.vx * b.t, y = b.y + b.vy * b.t + (b.g ?? 0) * b.t * b.t * 0.5;
if (b.line) { cx.strokeStyle = `rgba(255,236,170,${0.9 - b.t * 8})`; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(Math.round(x * PX) - ox + 0.5, Math.round(y * PX) - oy + 0.5); cx.lineTo(Math.round(b.line[0] * PX) - ox + 0.5, Math.round(b.line[1] * PX) - oy + 0.5); cx.stroke(); }
else if (b.text) this.number(b.text, Math.round(x * PX) - ox, Math.round(y * PX) - oy, b.col === 'mine' ? '#ff6a4d' : b.col === 'you' ? '#fff3c4' : '#d8cdb4', !!b.big);
else if (b.fx) {
const s = fx(b.fx[Math.min(b.fx.length - 1, Math.floor((b.t / b.life) * b.fx.length))] );
if (b.a === undefined) put(s, x, y); else { cx.save(); cx.translate(Math.round(x * PX) - ox, Math.round(y * PX) - oy); cx.rotate(Math.round(b.a / (Math.PI / 2)) * (Math.PI / 2)); cx.drawImage(s.cv, -s.ax, -s.ay); cx.restore(); }
}
}
}
hull(kind , x , y , dir , col , now , put ) { const c = Math.cos(dir), s = Math.sin(dir), side = Math.abs(c) > 0.45; put(ship(kind, side ? 'right' : s > 0 ? 'front' : 'back', (Math.floor(now / 380) % 2) , col, false), x, y, side && c < 0); }
planks(d , ox , oy , now , put ) {
const cx = this.cx, x = Math.round(d.x * PX) - ox, y = Math.round(d.y * PX) - oy, w = d.w * PX, h = d.h * PX, box = (a , b , c , e , col ) => { cx.fillStyle = col; cx.fillRect(x + a, y + b, c, e); };
box(-6, -6, w + 12, h + 22, '#2a1d14'); box(-4, h, w + 8, 12, '#5b3f28'); box(0, 0, w, h, '#8a6440'); for (let k = 0; k < h; k += 8) { box(0, k, w, 1, '#6f4e31'); for (let i = (k % 16) * 3; i < w; i += 56) box(i, k, 1, 8, '#6f4e31'); }
box(w / 2 - 3, 0, 6, h, '#4a3322'); for (let k = 10; k < h; k += 26) box(w / 2 - 9, k, 18, 7, '#a98055'); for (const k of [-5, h - 1]) { box(-4, k, w + 8, 4, '#c79a62'); for (let i = 0; i <= w; i += 24) box(i - 2, k - 3, 4, 8, '#5b3f28'); } void now; void put;
}
unit(u , x , y , now , put , shadow , me ) {
const dx = Math.cos(u.dir), dy = Math.sin(u.dir), sideways = Math.abs(dx) > (u.horse !== null ? 0.3 : 0.62), view = sideways ? 'right' : dy > 0 ? 'front' : 'back', flip = sideways && dx < 0;
const g = u.arms.length ? held(u) : null, look = { side: u.look, cls: u.kind === 'officer' || u.chief ? 'officer' : u.cls, weapon: g?.id ?? null, variant: u.variant, mine: u.mine && u.kind !== 'you', ...(u.kind === 'you' && this.dress ? { dress: this.dress } : {}) };
const v = Math.hypot(u.vx, u.vy), st = this.strike.get(u.id), aim = !!g && isGun(g) && (u.aimT > 0 || u.cd > g.every - 0.35) && u.reload <= 0;
const car = u.horse !== null ? this.cars.get(u.id) : undefined;
if (u.act !== 'dead' && !isShip(car)) shadow(x, y, car ? (sideways ? 22 : 13) : u.horse !== null ? 11 : 6);
if (u === me && u.act !== 'dead' && !isShip(car)) { const [cx, cy] = this.cam.corner(), px = Math.round(x * PX) - cx, py = Math.round(y * PX) - cy, r = u.horse !== null ? 14 : 9; this.cx.strokeStyle = '#ffd34d'; this.cx.lineWidth = 2; this.cx.beginPath(); this.cx.ellipse(px, py, r, r * 0.45, 0, 0, 7); this.cx.stroke(); }
const mark = this.crowd && u !== me && u.act !== 'dead' && u.side !== 2 && !isShip(car); if (mark) this.team(x, y, u.side === 0, u.horse !== null, false);
if (this.crowd && u.act === 'dead') this.cx.globalAlpha = 0.55;
const lit = this.flash.has(u.id) && !fewFlashes(), skin = (s ) => (lit ? this.lit(s) : s);
if (isShip(car)) this.hull(car, x, y, Math.hypot(u.vx, u.vy) > 0.4 ? Math.atan2(u.vy, u.vx) : u.dir, this.yours, now, put); else if (car) put(skin(vehicle(car, view, v > 0.5 && Math.floor(now / 90) % 2 ? 1 : 0, true, false, u === me ? undefined : look)), x, y, flip);
else if (u.horse !== null) {
const p = charging(u) && g && !isGun(g) ? 'charge' : st !== undefined || u.act === 'windup' ? 'strike' : aim ? 'aim' : v < 0.6 ? 'stand' : (`gallop${Math.floor((now / (v > 8 ? 75 : 130) + u.id) % 4)}` );
put(skin(rider(look, view, p)), x, y, flip);
} else {
const p = u.act === 'dead' || u.act === 'floor' ? 'down' : u.act === 'block' ? 'block' : u.act === 'windup' ? 'strike0' : st !== undefined ? (st > 0.11 ? 'strike1' : 'strike2') : aim ? 'aim' : v < 0.4 ? 'walk1' : (`walk${Math.floor((now / (v > 5 ? 85 : 125) + u.id) % 4)}` );
put(skin(person(look, view, p)), x, y, flip);
}
this.cx.globalAlpha = 1; if (mark && u.side === 1 && u.cls !== 'spearman' && u.kind !== 'officer') this.heads.push([x, y, u.horse !== null]);
if (this.full && ((u.act === 'windup' && u.side === 1 && dist2(u, me) < 6) || (u === me && u.act === 'block'))) this.sideSign(x, y, u.way, u === me ? '#7fd1ff' : '#ff5a3c');
if (u.act === 'stun') put(fx('stun'), x, y - 3);
if (u.side === 1 && u.cls === 'spearman' && u.act !== 'dead') { const [ox, oy] = this.cam.corner(), px = Math.round(x * PX) - ox, py = Math.round(y * PX) - oy - 34; this.cx.fillStyle = '#2a1d14'; this.cx.fillRect(px - 3, py - 1, 7, 9); this.cx.fillStyle = '#e2513d'; for (let i = 0; i < 3; i++) this.cx.fillRect(px - 2 + i * 2, py + (i === 1 ? 0 : 2), 1, 7 - (i === 1 ? 0 : 2)); }
if (u.kind === 'officer' && u.act !== 'dead' && !u.mine) { const b = badge(BADGE.get(u.look) ?? '?', FACTION_COLOR[u.look] ?? '#777777', this.latin ? LETTERS.get(u.look) : undefined); put(b, x, y - (u.horse !== null ? 4.6 : 3.9)); }
else if (u.act !== 'dead' && u.kind === 'soldier' && !u.mine && !mark && u.slot % 6 === 0 && u.side !== 2) { const b = badge(BADGE.get(u.look) ?? '?', FACTION_COLOR[u.look] ?? '#777777', this.latin ? LETTERS.get(u.look) : undefined); put(b, x, y - (u.horse !== null ? 4.4 : 3.7)); }
if (u.act !== 'dead' && u !== me && u.side !== 2 && u.hp < u.maxHp * (this.crowd && u.side === 0 ? 0.5 : 1)) this.bar(x, y - (u.horse !== null ? 4 : 3.3), u.hp / u.maxHp, u.side === 0);
}
white = new WeakMap ();
lit(s ) {
let c = this.white.get(s.cv); if (!c) { c = document.createElement('canvas'); c.width = s.cv.width; c.height = s.cv.height; const q = c.getContext('2d') ; q.drawImage(s.cv, 0, 0); q.globalCompositeOperation = 'lighter'; q.drawImage(s.cv, 0, 0); this.white.set(s.cv, c); }
return { cv: c, ax: s.ax, ay: s.ay };
}
team(x , y , ours , horse , head ) {
const [ox, oy] = this.cam.corner(), px = Math.round(x * PX) - ox, py = Math.round(y * PX) - oy, cx = this.cx, r = horse ? 13 : 8;
if (head) { const t = py - (horse ? 42 : 33); for (const [c, k] of [['#2a1d14', 1], ['#ff4a33', 0]] ) { cx.fillStyle = c; for (let i = 0; i < 4 + k; i++) cx.fillRect(px - 3 - k + i, t - k + i, 7 + k * 2 - i * 2, 1 + k); } return; }
cx.fillStyle = ours ? 'rgba(255,240,190,.55)' : 'rgba(226,45,30,.6)'; cx.beginPath(); cx.ellipse(px, py, r, r * 0.45, 0, 0, 7); cx.fill();
}
weather(ox , oy , now ) {
this.air.over(this.cx, ox, oy, this.cam.w, this.cam.h, now); if (this.down) { this.cx.fillStyle = 'rgba(60,12,10,.5)'; this.cx.fillRect(0, 0, this.cam.w, this.cam.h); }
}
rings(w , ox , oy ) {
const s = w.siege , cx = this.cx, ring = (x , y , r , k , col ) => { const px = Math.round(x * PX) - ox, py = Math.round(y * PX) - oy; cx.lineWidth = 1; cx.strokeStyle = 'rgba(42,29,20,.45)'; cx.beginPath(); cx.ellipse(px, py, r * PX, r * PX * 0.62, 0, 0, 7); cx.stroke(); if (k > 0) { cx.lineWidth = 3; cx.strokeStyle = col; cx.beginPath(); cx.ellipse(px, py, r * PX, r * PX * 0.62, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); cx.stroke(); } };
if (!s.cut) ring(s.core.x, s.core.y, 15, s.hold / 10, '#ff9a2e'); else ring(s.flag.x, s.flag.y, 6, s.raise / 12, '#ffe08a');
for (const g of s.gates) if (g.hp > 0 && g.hp < g.max) { const px = Math.round(g.x * PX) - ox - 20, py = Math.round((g.y - 4.4) * PX) - oy; cx.fillStyle = '#2a1d14'; cx.fillRect(px, py, 40, 5); cx.fillStyle = '#e2513d'; cx.fillRect(px + 1, py + 1, Math.round((38 * g.hp) / g.max), 3); }
}
bar(x , y , k , ours ) {
const [ox, oy] = this.cam.corner(), px = Math.round(x * PX) - ox - 7, py = Math.round(y * PX) - oy;
this.cx.fillStyle = '#2a1d14'; this.cx.fillRect(px, py, 14, 3); this.cx.fillStyle = ours ? '#ffa23c' : '#e2513d'; this.cx.fillRect(px + 1, py + 1, Math.max(1, Math.round(12 * k)), 1);
}
number(s , x , y , col , big ) {
const cx = this.cx; cx.font = `bold ${big ? 12 : 8}px ui-monospace, Menlo, Consolas, monospace`; cx.textAlign = 'center'; cx.lineWidth = 3; cx.strokeStyle = '#2a1d14'; cx.lineJoin = 'round'; cx.strokeText(s, x, y); cx.fillStyle = col; cx.fillText(s, x, y);
}
onScreen(x , y , ox , oy ) { const px = x * PX - ox, py = y * PX - oy; return px > 12 && py > 40 && px < this.cam.w - 12 && py < this.cam.h - 40; }
watch = null; heart = null; job = null;
dress = null; full = false;
cars = new Map ();
boats = []; deck = null; yours = '#ff9a2e'; latin = false;
sideSign(x , y , way , col ) {
const [ox, oy] = this.cam.corner(), px = Math.round(x * PX) - ox, py = Math.round(y * PX) - oy - 36, cx = this.cx, t = [[0, -6, -5, 3, 5, 3], [-6, 0, 3, -5, 3, 5], [6, 0, -3, -5, -3, 5], [0, 6, -5, -3, 5, -3]][way] ;
for (const [c, k] of [['#2a1d14', 1.5], [col, 1]] ) { cx.fillStyle = c; cx.beginPath(); cx.moveTo(px + t[0] * k, py + t[1] * k); cx.lineTo(px + t[2] * k, py + t[3] * k); cx.lineTo(px + t[4] * k, py + t[5] * k); cx.closePath(); cx.fill(); }
}
way = null;
pointer(g , ox , oy ) {
const cw = this.cam.w, ch = this.cam.h, a = this.way ?? Math.atan2(g.y * PX - oy - ch / 2, g.x * PX - ox - cw / 2), q = cw / Math.max(1, this.cam.cssW()), ca = Math.cos(a), sa = Math.sin(a), top = ch / 2 - 128 * q, low = ch / 2 - 175 * q, side = ca > 0 ? cw / 2 - 76 * q : cw / 2 - 18 * q, k = Math.max(40, Math.min(side / Math.max(0.01, Math.abs(ca)), (sa < 0 ? top : low) / Math.max(0.01, Math.abs(sa))));
this.cx.save(); this.cx.translate(Math.round(cw / 2 + Math.cos(a) * k), Math.round(ch / 2 + Math.sin(a) * k)); this.cx.rotate(a); for (const [c, d] of [['#2a1d14', 0], ['#ffa23c', 2]] ) { this.cx.fillStyle = c; this.cx.beginPath(); this.cx.moveTo(12 - d * 1.7, 0); this.cx.lineTo(-8 + d, -9 + d * 1.3); this.cx.lineTo(-4 + d * 0.4, 0); this.cx.lineTo(-8 + d, 9 - d * 1.3); this.cx.closePath(); this.cx.fill(); } this.cx.restore();
}
}
