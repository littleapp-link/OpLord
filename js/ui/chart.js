/*! OpLord (c) 2026 littleapp.link */
import { arrange, } from './labels.js';
import { flag, mapMark, person, rider, ship, vehicle, wild } from '../art/index.js';
import { shade, word } from '../art/paint.js';
import { GROUND, K, REGION, ROAD, SPARK, WHITE, YARD } from '../art/palette.js';
import { SITES, WORLD, wayTo } from '../core/campaign/places.js';
import { hostile } from '../core/campaign/politics.js';
import { RAIDERS, YOU, } from '../core/campaign/types.js';
import { regionOf } from '../core/world/ground.js';
import { ISLES, PORTS, WRECKS, across, inland, isSea, round } from '../core/world/sea.js';
import { atBase } from '../core/campaign/base.js';
import { LANES, REGIONS, REGION_SEEDS, ROADS } from '../data/map.js';
import { FACTIONS } from '../data/tables.js';
import { h } from '../dom.js';
import { s } from '../i18n/sheets.js';
import { BANNER_COLORS } from './sheets/banner.js';
import { clockText, colorOf, inkOn, signOf } from './sheets/kit.js';
const RIDER = 30;
const CELL = 5, MAX = 2, SEE = 600, FAR_SEE = 1.5, AREA = 10, BLOCK = 40;
let ground = null;
const luck = (x , y ) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const patch = (x , y ) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = luck(i, j), b = luck(i + 1, j), c = luck(i, j + 1), d = luck(i + 1, j + 1); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; };
function land() {
if (ground) return ground;
const w = WORLD.w / CELL, hh = WORLD.h / CELL, cv = h('canvas', { width: w, height: hh }), g = cv.getContext('2d') , img = g.createImageData(w, hh), px = new Uint32Array(img.data.buffer), n = BLOCK / CELL, dry = new Uint8Array(w * hh);
const tones = REGIONS.map((q) => (q.ground === 'dust' ? GROUND : REGION[q.ground].g).map(word)), sand = word(YARD[1] ), sea = REGION.sea.g.map(word), foam = word(REGION.sea.markL), shoal = word(REGION.sea.mark), deep = word(shade(REGION.sea.g[0] , 0.93));
for (let by = 0; by < hh; by += n) for (let bx = 0; bx < w; bx += n) {
const mid = inland((bx + n / 2) * CELL, (by + n / 2) * CELL), near = Math.abs(mid) < 75;
for (let y = by; y < Math.min(hh, by + n); y++) for (let x = bx; x < Math.min(w, bx + n); x++) {
const wx = (x + 0.5) * CELL, wy = (y + 0.5) * CELL, l = near ? inland(wx, wy) : mid, i = y * w + x, r = luck(x, y);
if (l > 0) { dry[i] = 1; const t = tones[regionOf(REGION_SEEDS, wx, wy)] , v = patch(x / 9, y / 9) + (r - 0.5) * 0.5; px[i] = l < 7 ? sand : t[v < 0.24 ? 0 : v > 0.8 ? 2 : 1] ; }
else px[i] = l > -7 ? foam : l > -20 ? (r < 0.3 ? foam : shoal) : l > -42 ? sea[3] : l > -70 ? sea[2] : (y % 4 === 0 && luck(x >> 2, y) < 0.05) ? sea[3] : patch(x / 26, y / 18) < 0.35 ? deep : sea[r < 0.05 ? 0 : 1] ;
}
}
g.putImageData(img, 0, 0);
const put = (x , y , a , b , c ) => { g.fillStyle = c; g.fillRect(x, y, a, b); };
for (let y = 4; y < hh - 8; y += 10) for (let x = 3; x < w - 10; x += 12) { const q = luck(x, y); if (q > 0.6) continue; const qx = x + Math.floor(q * 12), qy = y + Math.floor(luck(y, x) * 7), wx = qx * CELL + 20, wy = qy * CELL + 15; if (!dry[qy * w + qx] || inland(wx, wy) < 25 || patch(wx / 260, wy / 260) < 0.33 || SITES.some((t) => Math.abs(t.x - wx) < 75 && Math.abs(t.y - wy) < 70)) continue; wild(put, REGIONS[regionOf(REGION_SEEDS, wx, wy)] .ground, qx, qy, Math.floor(q * 100)); }
return (ground = cv);
}
let lands = null;
function realms(sh ) {
const key = sh.c.sites.map((q) => q.owner).join(); if (lands?.key === key) return lands.cv;
const w = WORLD.w / AREA, hh = Math.floor(WORLD.h / AREA), cv = h('canvas', { width: w, height: hh }), g = cv.getContext('2d') , seats = SITES.filter((q) => q.kind !== 'settlement'), of = new Int16Array(w * hh).fill(-1);
for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const wx = (x + 0.5) * AREA, wy = (y + 0.5) * AREA; if (isSea(wx, wy)) continue; let best = Infinity, id = 0; for (const q of seats) { const d = (q.x - wx) ** 2 + (q.y - wy) ** 2; if (d < best) { best = d; id = q.id; } } of[y * w + x] = sh.c.sites[id] .owner; }
for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const o = of[y * w + x] ; if (o < 0 || o === RAIDERS) continue; const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const p = x + a , q = y + b ; return p >= 0 && q >= 0 && p < w && q < hh && of[q * w + p] !== o; }); g.globalAlpha = edge ? 0.8 : 0.14; g.fillStyle = colorOf(o); g.fillRect(x, y, 1, 1); }
lands = { key, cv }; return cv;
}
const SIZE = { citadel: 20, city: 17, town: 13, outpost: 11, settlement: 9 } , NAMES = { citadel: 0, city: 0.16, town: 0.24, outpost: 0.5, settlement: 0.34 } , ORDER = ['citadel', 'city', 'town', 'settlement', 'outpost'];
let showRealms = true;
export function chart(sh , live , onTap ) {
const names = [];
const cv = h('canvas', { class: 's-map', tabindex: live ? '-1' : '0', role: 'img', 'aria-label': s('map.label') }), wrap = h('div', { class: 's-mapbox' }, cv);
let z = 0, x = sh.c.x, y = sh.c.y, W = 0, H = 0, follow = live, pickSite = null, spot = null, route = null;
const toX = (wx ) => across(x, round(wx)) * z + W / 2, toY = (wy ) => (wy - y) * z + H / 2, low = () => Math.max(live ? 0.12 : 0.06, W / WORLD.w);
const sides = new Map();
const trace = (g , pts ) => { const x0 = pts[0] [0], a = toX(x0); for (const k of [0, -WORLD.w * z, WORLD.w * z]) { if (k && !pts.some((p) => { const q = a + (p[0] - x0) * z + k; return q > -20 && q < W + 20; })) continue; pts.forEach((p, i) => (i ? g.lineTo(a + (p[0] - x0) * z + k, toY(p[1])) : g.moveTo(a + k, toY(p[1])))); } };
const near = () => (W > 700 ? 1 : 0.8);
const keep = () => { z = Math.max(low(), Math.min(MAX, z)); const my = Math.min(WORLD.h / 2, H / 2 / z); x = round(x); y = Math.max(my, Math.min(WORLD.h - my, y)); };
const zoom = (k , px = W / 2, py = H / 2) => { const wx = (px - W / 2) / z + x, wy = (py - H / 2) / z + y; z = Math.max(low(), Math.min(MAX, z * k)); x = wx - (px - W / 2) / z; y = wy - (py - H / 2) / z; draw(); };
function draw() {
if (!W) return; const c = sh.c; if (follow) { x = c.x; y = c.y; } keep();
const r = devicePixelRatio || 1, g = cv.getContext('2d') , font = getComputedStyle(cv).fontFamily, swift = c.officers.some((o) => o.companion === 5 && o.post.k === 'wing'), see = SEE * (swift ? FAR_SEE : 1);
g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = REGION.sea.g[1] ; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = false; const ww = WORLD.w * z; for (let k = Math.floor((x - W / 2 / z) / WORLD.w); k * WORLD.w < x + W / 2 / z; k++) { const ox = (k * WORLD.w - x) * z + W / 2; g.drawImage(land(), ox, toY(0), ww, WORLD.h * z); if (showRealms) g.drawImage(realms(sh), ox, toY(0), ww, Math.floor(WORLD.h / AREA) * AREA * z); }
if (sh.play.storm()) { g.strokeStyle = WHITE; g.globalAlpha = 0.25; g.lineWidth = 2; g.beginPath(); for (let i = -H; i < W; i += 14) { g.moveTo(i, H); g.lineTo(i + H, 0); } g.stroke(); g.globalAlpha = 1; }
g.lineJoin = g.lineCap = 'round';
for (const [col, more] of [[REGION.rust.peb[2], 2], [ROAD[2] , 0]] ) { g.strokeStyle = col; g.lineWidth = Math.max(1.5, 5 * z) + more; g.beginPath(); for (const q of ROADS) trace(g, q.pts); g.stroke(); }
g.strokeStyle = WHITE; g.globalAlpha = 0.45; g.lineWidth = z > 0.4 ? 2 : 1.2; g.setLineDash([5, 7]); g.beginPath(); for (const l of LANES) trace(g, l.pts); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
g.strokeStyle = SPARK; g.globalAlpha = 0.5; g.lineWidth = 1; g.setLineDash([4, 6]); g.beginPath(); g.arc(toX(c.x), toY(c.y), see * z, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
if (route) for (const [col, wd] of [[K, 6], [WHITE, 3]] ) { g.strokeStyle = col; g.lineWidth = wd; g.setLineDash([2, 9]); g.beginPath(); trace(g, route.pts); g.stroke(); g.setLineDash([]); }
const boxes = [], wants = []; names.length = 0;
const label = (text, px, py, size, col = WHITE, more = {}) => { if (px < -30 || px > W + 30 || py < -20 || py > H + 6) return; g.font = `700 ${size}px ${font}`; wants.push({ text, x: px, y: py, w: g.measureText(text).width, size, col, rank: 6, body: [10, 18], ...more }); };
const grow = z > 0.7 ? 1.5 : z > 0.16 ? 1 : 0.5, list = [...SITES].sort((a, b) => ORDER.indexOf(b.kind) - ORDER.indexOf(a.kind));
for (const q of list) { const px = toX(q.x), py = toY(q.y), n = SIZE[q.kind] * grow; if (px > -30 && py > -30 && px < W + 30 && py < H + 30) { place(g, q, px, py, n); { const lv = c.sites[q.id] .build[0] ?? 0; if (lv && n >= 8) { g.fillStyle = K; g.fillRect(px - n, py + n * 0.55, n * 2, 5); g.fillStyle = lv > 2 ? '#e8dcc0' : lv > 1 ? '#cbb893' : '#a98d63'; for (let i = 0; i < 5; i++) g.fillRect(px - n + 1 + (i * (n * 2 - 2)) / 5, py + n * 0.55 + 1, (n * 2 - 2) / 5 - 1.5, 3); } } boxes.push([px - n, py - n, n * 2, n * 2]); } }
if (z < 0.6) for (const q of REGIONS) for (const east of [false, true]) { const at = REGION_SEEDS.filter((r) => r[0] === q.id && r[1] > WORLD.w / 2 === east); if (at.length < 2) continue; const px = toX(at.reduce((a, r) => a + r[1], 0) / at.length), py = toY(at.reduce((a, r) => a + r[2], 0) / at.length); label(sh.name(q.name), px, py, z > 0.2 ? 22 : 16, WHITE, { rank: 4, fixed: true, faint: true }); }
if (!live) for (const v of c.realm.caravans) { const px = toX(v.x), py = toY(v.y); g.fillStyle = K; g.fillRect(px - 5, py - 4, 10, 8); g.fillStyle = colorOf(YOU); g.fillRect(px - 4, py - 3, 8, 6); }
if (c.realm.cup) { const S = SITES[c.realm.cup.site] , px = toX(S.x), py = toY(S.y) - 14; g.fillStyle = K; g.fillRect(px - 5, py - 6, 10, 9); g.fillStyle = SPARK; g.fillRect(px - 4, py - 5, 8, 5); g.fillRect(px - 1, py, 2, 2); }
for (const a of c.armies) {
if (a.state === 'gone' || a.men <= 0 || (a.power !== YOU && Math.hypot(across(c.x, a.x), a.y - c.y) > see)) continue;
const px = toX(a.x), py = toY(a.y) - (a.state === 'rest' ? 26 : 10), o = a.power === YOU ? c.officers.find((q) => q.id === a.officer) : undefined;
const col = colorOf(a.power), at = put(a.x, a.y, isSea(a.x, a.y) ? ship('barge', 'right', 0, col, false) : a.state === 'rest' ? null : rider(leader(a.power), 'right', a.state === 'siege' ? 'stand' : step()), false, 0, 0, isSea(a.x, a.y) ? 1.3 : 0), top = at ? at - 9 : py;
g.fillStyle = K; g.fillRect(px - 12, top - 8, 24, 16); g.fillStyle = col; g.fillRect(px - 11, top - 7, 22, 14); g.fillStyle = shade(col, 1.25); g.fillRect(px - 11, top - 7, 22, 2); if (!at) { g.fillStyle = K; g.beginPath(); g.moveTo(px - 4, py + 7); g.lineTo(px + 4, py + 7); g.lineTo(px, py + 12); g.fill(); }
g.font = `700 12px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = inkOn(col); g.fillText(String(a.men), px, top + 1); g.textAlign = 'start';
boxes.push([px - 13, top - 9, 26, py - top + 14]); if (o) label(sh.name(o.name), px, py + 12, 12, SPARK, { rank: 2, must: true, body: [13, py - top + 18], key: `a${a.id}` }); else if (a.power !== YOU && hostile(c, a.power)) label('✕', px + 19, top - 6, 12, REGION.salt.markL, { rank: 0, must: true, fixed: true });
}
const flagAt = (wx , wy , text , col ) => { const px = toX(wx), py = toY(wy); g.fillStyle = K; g.fillRect(px - 1.5, py - 18, 3, 19); g.fillStyle = col; g.strokeStyle = K; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px + 1, py - 19); g.lineTo(px + 13, py - 14); g.lineTo(px + 1, py - 9); g.closePath(); g.fill(); g.stroke(); if (text) label(text, px, py + 3, 12, col, { rank: 1, must: true, body: [12, 22], key: `f${text}` }); };
for (const q of PORTS) { const px = toX(q.x), py = toY(q.y); g.fillStyle = K; g.fillRect(px - 6, py - 6, 12, 12); g.strokeStyle = WHITE; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, py - 4); g.lineTo(px, py + 4); g.moveTo(px - 3, py - 2); g.lineTo(px + 3, py - 2); g.moveTo(px - 4, py + 1); g.quadraticCurveTo(px, py + 7, px + 4, py + 1); g.stroke(); boxes.push([px - 6, py - 6, 12, 12]); if (z > 0.2) label(s('sea.port'), px, py + 8, 12, WHITE, { rank: 8, body: [6, 14], key: `p${q.site}` }); }
for (const q of WRECKS) { const px = toX(q.x), py = toY(q.y); g.fillStyle = K; g.fillRect(px - 3, py - 3, 6, 6); g.fillStyle = REGION.rust.peb[2]; g.fillRect(px - 2, py - 2, 4, 4); }
if (z > 0.12) for (const q of ISLES) label(sh.name(q.name), toX(q.x), toY(q.y) + q.r * z + 2, 12, REGION.sea.markL, { rank: 7 });
if (c.realm.ship && !c.realm.ship.aboard) flagAt(c.realm.ship.x, c.realm.ship.y, s(`ship.${c.realm.ship.kind}`), REGION.sea.markL); if (c.realm.base && !atBase(c)) flagAt(c.realm.base.x, c.realm.base.y, s('base.title'), colorOf(YOU));
if (!live) for (const v of c.realm.caravans) if (v.raid !== null) flagAt(v.x, v.y, s('map.helpVan'), '#ff5a44');
if (c.flags['convoyX'] !== undefined && c.flags['convoyY'] !== undefined) flagAt(c.flags['convoyX'], c.flags['convoyY'], s('map.lost'), SPARK);
if (c.job) flagAt(c.job.x, c.job.y, s(`job.${c.job.kind}`), SPARK);
if (spot) flagAt(spot.x, spot.y, '', WHITE);
if (c.battle) { const px = toX(c.battle.x), py = toY(c.battle.y); for (const [col, w] of [[K, 7], [REGION.salt.markL, 3]] ) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(px - 8, py - 8); g.lineTo(px + 8, py + 8); g.moveTo(px + 8, py - 8); g.lineTo(px - 8, py + 8); g.stroke(); } label(c.battle.startsIn > 0 ? s('map.battleIn', { t: clockText(c.battle.startsIn) }) : s('map.battleNow'), px, py + 12, 12, WHITE, { rank: 1, must: true, body: [12, 24], key: 'battle' }); }
if (!live) { const px = toX(c.x), py = toY(c.y); g.fillStyle = K; g.beginPath(); g.arc(px, py, 9, 0, 7); g.fill(); g.fillStyle = colorOf(YOU); g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); g.fillStyle = WHITE; g.beginPath(); g.arc(px, py, 2.5, 0, 7); g.fill(); boxes.push([px - 9, py - 9, 18, 18]); label(s('you'), px, py + 10, 12, colorOf(YOU), { rank: 0, must: true, body: [9, 19] }); }
for (const q of [...list].reverse()) if (z >= NAMES[q.kind] || q.id === pickSite) { const px = toX(q.x), py = toY(q.y); if (px > -40 && py > -20 && px < W + 40 && py < H) label(sh.name(q.name), px, py + SIZE[q.kind] * grow + 2, q.kind === 'citadel' ? 14 : 12, c.sites[q.id] .owner === YOU ? SPARK : WHITE, { rank: q.id === pickSite ? 1 : q.kind === 'citadel' || q.kind === 'city' ? 3 : q.kind === 'town' ? 5 : 6, must: q.id === pickSite, body: [SIZE[q.kind] * grow, SIZE[q.kind] * grow * 2 + (q.kind === 'settlement' ? 4 : 16)], key: `s${q.id}` }); }
if (live) party(g, label, boxes);
if (live) boxes.push([0, 0, W > 700 ? 285 : 250, 92], W > 900 ? [W - 280, 0, 280, 58] : [W - 62, 0, 62, 246], [W - 60, H - 285, 60, 210]);
g.textBaseline = 'top'; g.textAlign = 'start'; g.strokeStyle = K; g.lineJoin = 'round';
for (const { want: q, x: a, y: b } of arrange(wants, boxes, W, H, sides, performance.now())) { if (/^s\d+$/.test(q.key ?? '')) names.push({ id: Number(q.key .slice(1)), x: a, y: b, w: q.w, h: q.size }); g.font = `700 ${q.size}px ${font}`; g.globalAlpha = q.faint ? 0.5 : 1; g.lineWidth = 3; g.strokeText(q.text, a, b); g.fillStyle = q.col; g.fillText(q.text, a, b); } g.globalAlpha = 1;
}
const crisp = (k ) => { const r = devicePixelRatio || 1; return Math.max(1, Math.round(k * r)) / r; }, snap = (v ) => { const r = devicePixelRatio || 1; return Math.round(v * r) / r; };
const step = () => `gallop${(Math.floor(performance.now() / 110) % 4) }`, walk = () => (Math.floor(performance.now() / 170) % 2 ? 'walk3' : 'walk1');
const leader = (o ) => ({ side: o < RAIDERS ? FACTIONS[o] .id : 'you', cls: 'officer', weapon: null, variant: o % 8, mine: false }), many = (side , cls , i , weapon ) => ({ side, cls, weapon, variant: i * 3 + 1, mine: false, rank: 1 });
const put = (wx , wy , q , left , dx = 0, dy = 0, wide = 0) => {
if (!q) return 0; const g = cv.getContext('2d') , man = crisp(z > 0.7 ? 2 : z > 0.3 ? 1.5 : 1), fit = wide ? (wide * RIDER * man) / q.cv.width : man, k = fit * (devicePixelRatio || 1) >= 1 ? crisp(fit) : fit, px = snap(toX(wx) + dx * k), py = snap(toY(wy) + dy * k);
g.fillStyle = 'rgba(29,21,16,.35)'; g.beginPath(); g.ellipse(px, py, q.cv.width * k * 0.34, 3.2 * k, 0, 0, 7); g.fill(); g.save(); g.translate(px, py); if (left) g.scale(-1, 1); if (k * (devicePixelRatio || 1) < 1) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; } g.drawImage(q.cv, -q.ax * k, -q.ay * k, q.cv.width * k, q.cv.height * k); g.restore(); return py - q.ay * k;
};
function party(g , label , boxes ) {
const c = sh.c, t = sh.play.trek, now = performance.now(), foot = () => (t.moving ? walk() : 'walk0'), ride = () => (t.moving ? step() : 'stand');
for (const b of [...t.bands].sort((p, q) => p.y - q.y)) {
if (!t.sees(b)) continue; const px = toX(b.x), py = toY(b.y), left = b.dir < 0, back = left ? 1 : -1, few = Math.min(3, 1 + Math.floor(b.n / 6)); if (px < -40 || py < -40 || px > W + 40 || py > H + 50) continue;
if (b.kind === 'pirates' || b.kind === 'barge' || b.kind === 'warship') put(b.x, b.y, ship(b.kind === 'pirates' ? 'skiff' : b.kind === 'warship' ? 'gunboat' : 'barge', 'right', 0, b.kind === 'pirates' ? K : b.kind === 'warship' ? colorOf(b.power) : '#c98f4a', false), left, 0, 0, 1.2);
else if (b.kind === 'trader' || b.kind === 'freight') { if (b.kind === 'freight') put(b.x, b.y, person(many(FACTIONS[b.power] .id, 'shooter', 1, 'scrap-rifle'), 'right', foot()), left, back * 26); put(b.x, b.y, vehicle('truck', 'right', t.moving && Math.floor(now / 120) % 2 ? 1 : 0, true, false, many(b.kind === 'freight' ? FACTIONS[b.power] .id : 'townsfolk', 'rookie', 1, 'machete')), left, 0, 0, 1.2); }
else for (let i = few - 1; i >= 0; i--) { const dx = back * i * 12, dy = i % 2 ? -5 : 0; if (b.kind === 'raiders') put(b.x, b.y, person(many('raiders', i ? 'fighter' : 'shieldman', i, 'machete'), 'right', foot()), left, dx, dy); else put(b.x, b.y, rider(b.kind === 'marshals' ? many('marshals', 'lancer', i, 'lance') : i ? many(FACTIONS[b.power] .id, 'lancer', i, 'lance') : leader(b.power), 'right', ride()), left, dx * 1.5, dy); }
const foe = t.foe(b), text = b.kind === 'trader' ? s('map.cart') : b.kind === 'freight' ? s('map.freight', { p: sh.name(FACTIONS[b.power] .name), n: b.n }) : b.kind === 'barge' ? s('map.barge') : b.kind === 'warship' ? s('map.warship', { p: sh.name(FACTIONS[b.power] .name), n: b.n }) : `${b.kind === 'pirates' ? s('map.pirates') : b.kind === 'raiders' ? s('map.raiders') : b.kind === 'marshals' ? s('map.marshals') : sh.name(FACTIONS[b.power] .name)} ${b.n}`; label(b.mind === 'hunt' ? `${text} !` : text, px, py + 7, 13, b.mind === 'hunt' ? '#ff8a6a' : foe ? '#ffd0b0' : WHITE, { rank: 2, must: true, body: [22, 40], key: `b${b.id}` }); boxes.push([px - 20, py - 34, 40, 38]);
}
for (const v of c.realm.caravans) { const px = toX(v.x), py = toY(v.y), left = SITES[v.to] .x < v.x, hit = v.raid !== null; if (px < -40 || py < -40 || px > W + 40 || py > H + 50) continue; if (hit && v.sea) put(v.x, v.y, ship('skiff', 'right', 0, K, false), !left, 30, 4, 1.2); else if (hit) for (const k of [-1, 1]) put(v.x, v.y, person(many('raiders', 'fighter', k + 1, 'machete'), 'right', Math.floor(now / 200) % 2 ? 'strike1' : 'walk1'), k > 0, k * 24, 5); put(v.x, v.y, v.sea ? ship('barge', 'right', 0, colorOf(YOU), false) : vehicle('truck', 'right', !hit && t.moving && Math.floor(now / 120) % 2 ? 1 : 0, true, false, many('you', 'rookie', 1, 'machete')), left, 0, 0, 1.2); label(s(hit ? 'map.helpVan' : 'map.van'), px, py + 7, 13, hit ? '#ff8a6a' : SPARK, { rank: 2, must: true, body: [22, 34], key: `v${v.id}` }); boxes.push([px - 20, py - 26, 40, 30]); }
if (t.tracks.length) for (const [i, q] of t.tracks.entries()) { g.globalAlpha = 0.25 + (0.6 * i) / t.tracks.length; g.fillStyle = K; const px = toX(q.x), py = toY(q.y); g.fillRect(px - 3, py - 1 + (i % 2) * 4, 5, 3); } g.globalAlpha = 1;
const goal = t.goal; if (goal) { const px = toX(goal.x), py = toY(goal.y), q = 5 + Math.sin(now / 200) * 2; g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.ellipse(px, py, q * 2, q, 0, 0, 7); g.stroke(); g.strokeStyle = SPARK; g.lineWidth = 2.5; g.stroke(); }
const left = Math.cos(t.dir) < 0, back = left ? 1 : -1, men = c.band.length, you = colorOf(YOU), m = c.hero.mount, me = { side: 'you', cls: 'none', weapon: null, variant: 0, mine: false, dress: c.hero.look };
if (t.afloat) put(c.x, c.y, ship(c.realm.ship?.aboard ? c.realm.ship.kind : 'barge', 'right', 0, you, false), left, 0, 0, 1.4);
else {
{ const px = toX(c.x), py = toY(c.y), k = crisp(z > 0.7 ? 2 : 1.5); g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.ellipse(px, py, 17 * k, 6 * k, 0, 0, 7); g.stroke(); g.strokeStyle = you; g.lineWidth = 2; g.stroke(); }
const kinds = ['shieldman', 'spearman', 'marksman'] ; for (let i = Math.min(3, Math.ceil(men / 5)); i > 0; i--) put(c.x, c.y, person(many('militia', kinds[i - 1] , i, i === 1 ? 'machete' : i === 2 ? 'rebar-spear' : 'hunting-rifle'), 'right', foot()), left, back * (9 + i * 10), i % 2 ? -6 : 1);
if (z > 0.3) { const b = c.hero.banner, q = flag(you, BANNER_COLORS[b.b] ?? WHITE, b.shape, b.mark, (Math.floor(now / 220) % 3) ), k = crisp(z > 0.7 ? 1 : 0.75), pole = m ? 62 : 52, u = crisp(z > 0.7 ? 1 : 0.75), px = snap(toX(c.x) + back * 13 * u), py = snap(toY(c.y)); g.fillStyle = K; g.fillRect(px - 2 * u, py - pole * u, 4 * u, pole * u); g.fillStyle = ROAD[1] ; g.fillRect(px - u, py - (pole - 1) * u, 2 * u, (pole - 1) * u); g.save(); g.translate(px, py - pole * u); if (!left) g.scale(-1, 1); g.drawImage(q.cv, 0, 0, q.cv.width * k, q.cv.height * k); g.restore(); }
put(c.x, c.y, !m ? person(me, 'right', foot()) : m.gallop > 16 ? vehicle('buggy', 'right', t.moving && Math.floor(now / 100) % 2 ? 1 : 0, true, false) : rider(me, 'right', ride()), left, 0, 0, m && m.gallop > 16 ? 1.3 : 0);
}
label(`${sh.play.company().length + 1}`, toX(c.x), toY(c.y) + 9, 15, SPARK, { rank: 0, must: true, fixed: true }); { const k = crisp(z > 0.7 ? 2 : 1.5), a = toX(c.x), b = toY(c.y); boxes.push([a - 24 * k + (back < 0 ? -(men ? 12 * k : 0) : 0), b - 26 * k, 48 * k + (men ? 12 * k : 0), 32 * k]); }
}
function place(g , q , px , py , n ) {
const c = sh.c, o = c.sites[q.id] .owner, col = o === RAIDERS ? REGION.rust.peb[2] : colorOf(o), close = z > 0.16, m = mapMark(q.kind, col, close), k = close ? crisp(z > 0.7 ? 1.7 : 1) : 1, foe = o !== YOU && o !== RAIDERS && hostile(c, o);
if (q.id === pickSite) { g.strokeStyle = K; g.lineWidth = 6; g.beginPath(); g.ellipse(px, py + n * 0.35, n + 7, n * 0.7 + 4, 0, 0, 7); g.stroke(); g.strokeStyle = SPARK; g.lineWidth = 3; g.stroke(); }
const w = m.cv.width * k, hh = m.cv.height * k, x0 = snap(px - m.ax * k), y0 = snap(py + n * 0.5 - m.ay * k); g.drawImage(m.cv, x0, y0, w, hh);
if (q.kind === 'citadel' || q.kind === 'city' || o === YOU) { const fx = Math.round(px + w * 0.2), fy = y0 - 12, fw = q.kind === 'citadel' ? 20 : 17; g.fillStyle = K; g.fillRect(fx - 1, fy - 1, 3, 18); g.fillRect(fx + 1, fy - 1, fw + 2, 15); g.fillStyle = col; g.fillRect(fx + 2, fy, fw, 13); g.font = `700 ${sh.lang === 'en' ? 10 : 12}px ${getComputedStyle(cv).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = inkOn(col); g.fillText(o === YOU ? c.hero.banner.mark || '★' : signOf(sh.lang, o), fx + 2 + fw / 2, fy + 7); g.textAlign = 'start'; }
if (foe && q.kind !== 'settlement') { const a = px - n, b = py - n * 0.7; g.fillStyle = K; g.beginPath(); g.arc(a, b, 6, 0, 7); g.fill(); g.strokeStyle = REGION.salt.markL; g.lineWidth = 2; g.beginPath(); g.moveTo(a - 3, b - 3); g.lineTo(a + 3, b + 3); g.moveTo(a + 3, b - 3); g.lineTo(a - 3, b + 3); g.stroke(); }
}
const show = (id , at , move = false) => {
pickSite = id; const c = sh.c, q = id === null ? null : SITES[id] , to = q ?? at; spot = q ? null : at; route = to ? wayTo(c.x, c.y, to.x, to.y) : null; if (move && to) { x = to.x; y = to.y; z = Math.max(z, 0.3); } fit(); draw(); return route?.len ?? 0;
};
const tap = (px , py ) => {
if (live) { const t = sh.play.trek, b = t.bands.filter((q) => t.sees(q)).map((q) => ({ q, d: Math.hypot(toX(q.x) - px, toY(q.y) - 12 - py) })).filter((q) => q.d < 30).sort((p, q) => p.d - q.d)[0]; const a = sh.c.armies.filter((q) => q.power !== YOU && q.state !== 'gone' && q.men > 0 && Math.hypot(across(sh.c.x, q.x), q.y - sh.c.y) < SEE * (sh.c.officers.some((o) => o.companion === 5 && o.post.k === 'wing') ? FAR_SEE : 1)).map((q) => ({ q, d: Math.hypot(toX(q.x) - px, toY(q.y) - (q.state === 'rest' ? 26 : 14) - py) })).filter((q) => q.d < (q.q.state === 'rest' ? 15 : 28)).sort((p, q) => p.d - q.d)[0]; if (a && (!b || a.d < b.d)) { onTap({ site: null, band: null, army: a.q.id, spot: null }); return; }
if (b) { onTap({ site: null, band: b.q.id, spot: null }); return; } }
let best = null, close = 24; for (const q of SITES) { const d = Math.hypot(toX(q.x) - px, toY(q.y) - py) - SIZE[q.kind] / 2; if (d < close) { close = d; best = q; } }
if (!best) { const n = names.find((q) => px > q.x - 6 && px < q.x + q.w + 6 && py > q.y - 6 && py < q.y + q.h + 8); if (n) best = SITES[n.id] ; }
const wx = Math.round((px - W / 2) / z + x), wy = Math.round((py - H / 2) / z + y);
onTap({ site: best?.id ?? null, band: null, spot: best || wy < 0 || wy > WORLD.h ? null : { x: round(wx), y: wy } });
};
const fingers = new Map (); let moved = 0, gap = 0;
const at = (e ) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, at(e)); if (fingers.size === 1) moved = 0; gap = 0; });
cv.addEventListener('pointermove', (e) => {
const was = fingers.get(e.pointerId); if (!was) return; const now = at(e); fingers.set(e.pointerId, now); moved += Math.hypot(now.x - was.x, now.y - was.y); if (moved < 6 && fingers.size === 1) return; follow = false;
const share = 1 / fingers.size; x -= ((now.x - was.x) / z) * share; y -= ((now.y - was.y) / z) * share;
if (fingers.size === 2) { const [a, b] = [...fingers.values()] , d = Math.hypot(a.x - b.x, a.y - b.y); moved = 99; if (gap) zoom(d / gap, (a.x + b.x) / 2, (a.y + b.y) / 2); gap = d; }
draw();
});
const up = (e ) => { const p = fingers.get(e.pointerId); fingers.delete(e.pointerId); gap = 0; if (p && moved < 8 && e.type === 'pointerup' && fingers.size === 0) tap(p.x, p.y); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', (e) => { e.preventDefault(); const b = cv.getBoundingClientRect(); zoom(Math.exp(-e.deltaY / 400), e.clientX - b.left, e.clientY - b.top); }, { passive: false });
cv.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); x += (d[0] * 60) / z; y += (d[1] * 60) / z; draw(); } else if (e.key === '+' || e.key === '=') zoom(1.4); else if (e.key === '-') zoom(1 / 1.4); });
function fit() {
const b = wrap.getBoundingClientRect(), r = devicePixelRatio || 1; if (!b.width || !b.height) return;
if (W === b.width && H === b.height && cv.width === Math.round(b.width * r)) { draw(); return; }
W = b.width; H = b.height; cv.width = Math.round(W * r); cv.height = Math.round(H * r); if (!z) z = Math.max(low(), live ? near() : 0.3); draw();
}
const eye = new ResizeObserver(fit); eye.observe(wrap);
return { wrap, draw, zoom: (k) => zoom(k), fit, realms: () => { showRealms = !showRealms; draw(); return showRealms; }, shown: () => showRealms, show, home: () => { x = sh.c.x; y = sh.c.y; follow = live; z = Math.max(z, live ? near() : 0.3); draw(); }, destroy: () => eye.disconnect() };
}
