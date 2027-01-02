/*! OpLord (c) 2026 littleapp.link */
import { LASTWELL, REGIONS, REGION_SEEDS, ROADS, SITES, WORLD } from '../../data/map.js';
import { regionOf } from './ground.js';
import { PORTS, dry, isleAt } from './sea.js';
import { startProps } from './start.js';
import { clearOf, DIRS, WALL } from './size.js';
export function hash(a , b , c = 0) {
let h = Math.imul(a | 0, 0x9e3779b1) ^ Math.imul((b | 0) + 0x7f4a7c15, 0x85ebca6b) ^ Math.imul((c | 0) + 0x165667b1, 0xc2b2ae35);
h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
const BIG = [8, 5] ;
const FOOT = {
hut0: [7, 4], hut1: [7, 4], hut2: [7, 4], 'water-tower': [3.4, 2.2], well: [1.8, 1.2], pump: [2.6, 1.6], 'fence-h': [4, 0.4], 'fence-v': [0.4, 4], crates: [2, 1.2], barrel: [0.9, 0.6], wreck: [4, 2],
rock0: [2.4, 1.2], rock1: [1.8, 1], 'dead-tree': [0.7, 0.5], sign: [0.5, 0.3],
'wall-h': [4, 1.75], 'wall-v': [1.75, 4], 'wall-tower': [4, 4], house0: BIG, house1: BIG, house2: BIG, house3: BIG, house4: BIG, house5: BIG, hall: [12, 7], tavern: BIG, shop: BIG, stable: BIG,
stall: [5, 1.6], lamp: [0.6, 0.4], tent: [5, 2.6], sandbags: [4, 1], barricade: [5, 1], spikes: [4.2, 1.2], tank: [5, 2], solar: [3.6, 1.2], cactus: [0.8, 0.5], 'salt-rock': [3, 1.4], 'glass-shard': [2, 1], 'green-tree': [0.9, 0.6],
};
export function solidOf(p ) {
const f = FOOT[p.name];
return f ? { x: p.x - f[0] / 2, y: p.y - f[1], w: f[0], h: f[1] } : null;
}
const hits = (a , b , gap = 0) => a.x < b.x + b.w + gap && a.x + a.w > b.x - gap && a.y < b.y + b.h + gap && a.y + a.h > b.y - gap;
const inRect = (p , s , r ) => p.x > s.x - r && p.x < s.x + s.w + r && p.y > s.y - r && p.y < s.y + s.h + r;
const LOOK = {
dust: { houses: ['house1', 'house2', 'house4'], clutter: ['crates', 'barrel', 'tank', 'scrub', 'lamp'], wild: [['scrub', 8], ['rock0', 3], ['rock1', 3], ['dead-tree', 3], ['bones', 1], ['wreck', 1]], density: 0.13 },
rust: { houses: ['house0', 'house3', 'house5'], clutter: ['crates', 'barrel', 'tank', 'wreck', 'lamp'], wild: [['scrub', 4], ['wreck', 4], ['barrel', 3], ['rock1', 3], ['dead-tree', 3], ['crates', 1], ['tank', 0.4]], density: 0.13 },
dune: { houses: ['house4', 'house1', 'house3'], clutter: ['tent', 'barrel', 'crates', 'cactus', 'lamp'], wild: [['dune', 7], ['cactus', 4], ['bones', 1.5], ['rock0', 1.5], ['scrub', 1]], density: 0.1 },
salt: { houses: ['house1', 'house5', 'house2'], clutter: ['salt-rock', 'crates', 'barrel', 'solar', 'lamp'], wild: [['salt-rock', 7], ['bones', 2], ['rock1', 1], ['wreck', 0.7], ['scrub', 1]], density: 0.08 },
glass: { houses: ['house5', 'house3', 'house1'], clutter: ['solar', 'glass-shard', 'crates', 'lamp', 'barrel'], wild: [['glass-shard', 7], ['rock0', 2], ['rock1', 2], ['bones', 0.7], ['dead-tree', 0.7]], density: 0.1 },
green: { houses: ['house0', 'house4', 'house2'], clutter: ['crop', 'crates', 'green-tree', 'barrel', 'lamp'], wild: [['green-tree', 6], ['scrub', 7], ['rock1', 1.5], ['dead-tree', 1]], density: 0.17 },
};
const groundOf = (s ) => REGIONS[s.region] .ground;
const EVERY = ['n', 'e', 's', 'w'];
function waysOut(s ) {
const used = new Set ();
for (const i of s.roads) {
const r = ROADS[i] , p = r.a === s.id || r.b === r.a ? r.pts[1] : r.pts[r.pts.length - 2] , dx = p[0] - s.x, dy = p[1] - s.y;
used.add(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : dy > 0 ? 's' : 'n');
}
return EVERY.filter((d) => used.has(d));
}
class Builder {
props = []; solids = [];
s ;
constructor(s ) { this.s = s; }
h(n ) { return hash(this.s.id + 1, n, 77); }
pick (xs , n ) { return xs[Math.floor(this.h(n) * xs.length)] ; }
add(name , x , y ) { const p = { name, x, y }, r = solidOf(p); this.props.push(p); if (r) this.solids.push(r); }
fit(name , x , y , gap , keep = []) {
const r = solidOf({ name, x, y }) ?? { x: x - 1, y: y - 1, w: 2, h: 1 };
if (this.solids.some((o) => hits(r, o, gap)) || keep.some((o) => hits(r, o))) return false;
this.add(name, x, y); return true;
}
free(p , r ) { return !this.solids.some((o) => inRect(p, o, r)); }
}
const at = (d , far , side = 0) => ({ x: DIRS[d][0] * far - DIRS[d][1] * side, y: DIRS[d][1] * far + DIRS[d][0] * side });
function choose(b , from , n , apart = 2) {
const out = [];
for (const p of from) if (out.length < n && b.free(p, 0.9) && out.every((o) => Math.hypot(o.x - p.x, o.y - p.y) >= apart)) out.push(p);
return out;
}
const SQUARE = { citadel: 22, city: 19, town: 15 } , GUARDS = { citadel: 40, city: 26, town: 16 } , ARCHERS = { citadel: 14, city: 10, town: 6 } ;
const BLOCKS = { citadel: 4, city: 3, town: 2 } ;
function walled(s , kind ) {
const b = new Builder(s), H = WALL[kind], look = LOOK[groundOf(s)], sq = SQUARE[kind], T = 0.875;
const gatesAt = waysOut(s);
for (const d of [...EVERY].sort((p, q) => b.h(EVERY.indexOf(p)) - b.h(EVERY.indexOf(q)))) if (gatesAt.length < 3 && !gatesAt.includes(d)) gatesAt.push(d);
const gates = [], posts = [];
for (const y of [-H, H]) for (const x of [-H, H]) b.add('wall-tower', x, y + 2);
for (const d of EVERY) {
const across = d === 'n' || d === 's', line = d === 'n' || d === 'w' ? -H : H, gate = gatesAt.includes(d);
for (let c = -H + 4; c < H - 2; c += 4) {
if (Math.abs(c) < 4) { if (!gate && Math.abs(c) < 1) b.add('wall-tower', across ? 0 : line, across ? line + 2 : 2); if (gate || Math.abs(c) < 1) continue; }
if (across) b.add('wall-h', c, line + T); else b.add('wall-v', line, c + 2);
}
if (gate) {
const g = at(d, H);
b.solids.push(...(across ? [{ x: -4, y: line - T, w: 1, h: 2 * T }, { x: 3, y: line - T, w: 1, h: 2 * T }] : [{ x: line - T, y: -4, w: 2 * T, h: 1 }, { x: line - T, y: 3, w: 2 * T, h: 1 }]));
gates.push({ x: g.x, y: g.y, rect: across ? { x: -3, y: line - T, w: 6, h: 2 * T } : { x: line - T, y: -3, w: 2 * T, h: 6 }, dir: d });
posts.push([6, -6, 10, -10, 14, -14, 18, -18].map((k) => at(d, H, k)));
for (const k of [8, -8]) { const p = at(d, H - (across ? (d === 'n' ? 3.6 : 1) : 2.8), k); b.props.push({ name: 'stairs', x: p.x, y: p.y + (across ? 0 : 2) }); }
}
}
const wallPosts = []; for (let i = 0; wallPosts.length < ARCHERS[kind]; i++) wallPosts.push(posts[i % gates.length] [Math.floor(i / gates.length)] );
const hallX = -4.5 - 6, y0 = -sq;
b.add('hall', hallX, y0 + 7); b.add('shop', 8.5, y0 + 6);
b.add('tavern', -sq - 5, -4.5); b.add('stable', sq + 5, -4.5);
b.add('flagpole', 6.5, 6.5); b.add('sign', -7, 7);
b.fit('tent', sq - 4, sq - 1.5, 1); b.fit('stall', -sq + 4, sq - 1.5, 1);
if (kind !== 'town') { b.fit('stall', -sq + 4, sq - 9, 2); b.fit('well', sq - 2, 6.5, 2); }
if (kind === 'citadel') b.fit('water-tower', sq - 4, sq - 9, 2);
for (const [x, y] of [[5.2, y0 + 9.5], [-5.2, y0 + 9.5], [5.2, sq - 1], [-5.2, sq - 1]] ) b.fit('lamp', x, y, 1);
const spots = [
{ k: 'lord', x: hallX, y: y0 + 8.4 }, { k: 'trader', x: 8.5, y: y0 + 7.4 }, { k: 'tavern', x: -sq - 5, y: -3.2 }, { k: 'stable', x: sq + 5, y: -3.2 }, { k: 'jobs', x: -7, y: 8.2 }, { k: 'marshal', x: sq - 4, y: sq - 0.2 },
];
const edge = H - 5, span = edge - 4.5, rows = Math.floor((span + 6) / 11), step = rows > 1 ? 5 + (span - 5 * rows) / (rows - 1) : 0;
const keep = [{ x: -sq, y: -sq - 6, w: 2 * sq, h: 2 * sq + 6 }, { x: -4.5, y: -H, w: 9, h: 2 * H }, { x: -H, y: -4.5, w: 2 * H, h: 9 }];
let n = 100;
for (const up of [true, false]) for (const right of [true, false]) for (let r = 0; r < rows; r++) {
const near = 4.5 + r * step, foot = up ? -near : near + 5;
let x = 4.5 + (r ? Math.floor(b.h(n++) * 3) : 0), run = 0; const most = 1 + Math.floor(b.h(n++) * 3);
while (x + 8 <= edge) {
const cx = (x + 4) * (right ? 1 : -1), box = { x: cx - 4, y: foot - 5, w: 8, h: 5 };
if (keep.some((k) => hits(box, k)) || b.solids.some((o) => hits(box, o, o.w < 8 ? 3.9 : o.w === 8 && o.y === box.y ? 0.2 : 5.9))) { x += 1; run = 0; continue; }
b.add(b.pick(look.houses, n++), cx, foot); x += 8.4; run++;
if (run >= most) { x += 5.6 + b.h(n++); run = 0; }
}
}
for (const h of [...b.props]) if (h.name.startsWith('house') && b.h(n++) < 0.55) { const what = b.pick(look.clutter, n++), side = b.h(n++) < 0.5 ? -1 : 1, f = solidOf({ name: what, x: 0, y: 0 }); b.fit(what, h.x + side * (4.1 + (f?.w ?? 3) / 2), h.y - 0.4, 0.05, [...keep, { x: -H, y: -H, w: 2 * H, h: 5 }]); }
tidy(b, 1.6);
const barricades = [];
for (const d of gatesAt) for (let i = 0; i < BLOCKS[kind]; i++) {
const far = sq + 3 + ((H - 9 - sq - 3) * (i + 0.5)) / BLOCKS[kind], side = i % 2 ? 1 : -1;
for (const p of d === 'n' || d === 's' ? [{ name: 'barricade', x: side * 2, y: DIRS[d][1] * far + 0.5 }] : [0, 1.25, 2.5, 3.75].map((k) => ({ name: 'spikes', x: DIRS[d][0] * (far + (i - (BLOCKS[kind] - 1) / 2) * 1.1), y: side > 0 ? 4.45 - k : -4.45 + 1.2 + k }))) barricades.push({ prop: p, rect: solidOf(p) });
}
const want = [];
for (let i = 0; i < 8; i++) want.push({ x: Math.cos((i * Math.PI) / 4 + 0.4) * 5, y: Math.sin((i * Math.PI) / 4 + 0.4) * 5 });
for (const back of [6, 9]) for (const side of [-2, 2]) for (const d of gatesAt) want.push(at(d, H - back, side));
for (let far = 9; far < H - 12; far += 3) for (const d of EVERY) for (const side of [-3, 3]) want.push(at(d, far, side));
const keepOff = [...spots, { x: 0, y: 0 }, { x: 6.5, y: 7.5 }];
return finish(b, {
yards: [{ x: 0, y: 0, r: sq * 0.95 }, ...gates.map((g) => ({ x: g.x, y: g.y, r: 8 }))], gates, barricades, flag: { x: 6.5, y: 7.2 }, wallPosts, spots,
posts: choose(b, want.filter((p) => keepOff.every((o) => Math.hypot(o.x - p.x, o.y - p.y) > 1.8) && !barricades.some((k) => inRect(p, k.rect, 0.9))), GUARDS[kind]), gather: gatesAt.map((d) => at(d, H + 60)),
});
}
function tidy(b , slit ) {
const big = (p ) => /^(house|hall|shop|tavern|stable|wall|hut|pump|well)/.test(p.name);
b.props = b.props.filter((p) => {
const r = solidOf(p); if (!r || big(p)) return true;
const near = b.solids.filter((o) => !(o.x === r.x && o.y === r.y) && hits(r, o, slit));
if (near.length < 2) return true;
b.solids = b.solids.filter((o) => !(o.x === r.x && o.y === r.y && o.w === r.w)); return false;
});
}
const twoWays = (ways ) => (ways.length > 1 ? ways : [...ways, ways[0] === 'n' ? 's' : 'n']);
function outpost(s ) {
const b = new Builder(s), look = LOOK[groundOf(s)], ways = waysOut(s), camp = s.owner === 18, soft = camp ? 'fence' : 'bags';
const wallPosts = [];
if (!camp) for (const d of EVERY) for (const c of [-6, 6]) { const across = d === 'n' || d === 's', line = d === 'n' || d === 'w' ? -18 : 18; if (across) b.add('wall-h', c, line + 0.875); else b.add('wall-v', line, c + 2); wallPosts.push(at(d, 18, c - 0.9), at(d, 18, c + 0.9)); }
for (const y of [-18, 18.4]) for (const x of camp ? [-13, -9, -5.5, 5.5, 9, 13] : [-14, -10.2, 10.2, 14]) if (b.h(x * 7 + y) < 0.86) b.add(soft === 'fence' ? 'fence-h' : 'sandbags', x, y);
for (const x of [-18, 18]) for (const y of camp ? [-9, -5, 9, 13] : [-9, 13]) b.add('fence-v', x, y);
for (const [i, d] of EVERY.entries()) if (!ways.includes(d)) { const p = at(d, 20.5); if (d === 'n' || d === 's') { b.add('spikes', p.x - 2.6, p.y); b.add('spikes', p.x + 2.6, p.y); } else for (const k of [-2.5, 1.2]) b.add('spikes', p.x, k + i * 0.1); }
b.add('flagpole', 3.5, -4); b.add('campfire', -4.5, 5.2);
b.add('tent', -10, -8); b.add('tent', 10, -8.5); b.add('tent', -10.5, 11); b.add(b.pick(look.houses, 3), 11, 12);
b.fit('crates', -10, 5.6, 0.8); b.fit('barrel', 6, -11, 0.8); b.fit('stall', 11, -14, 0.8); b.fit(b.pick(['tank', 'solar', 'water-tower'], 5), -11, -13.2, 0.8); b.fit('lamp', 5, 6, 0.8); b.fit(b.pick(look.clutter, 6), -5.5, 13.5, 1.2);
tidy(b, 1.4);
const want = [{ x: 3, y: 0 }, { x: -3, y: -3 }, { x: -3, y: 2.5 }];
for (const k of [2.2, -2.2]) for (const d of EVERY) want.push(at(d, 14, k));
for (const d of EVERY) want.push(at(d, 9, 3), at(d, 9, -3));
const spots = [{ k: 'trader', x: 11, y: -12.6 }];
return finish(b, { yards: [{ x: 0, y: 0, r: 17 }], gates: [], barricades: [], flag: { x: 3.5, y: -3.2 }, wallPosts, spots, posts: choose(b, want, 10), gather: twoWays(ways).map((d) => at(d, s.r + 60)) });
}
function settlement(s ) {
const b = new Builder(s), g = groundOf(s), look = LOOK[g], ways = waysOut(s), hut = (i ) => `hut${Math.floor(b.h(i) * 3)}`;
const slots = [[-12, -7], [-11.5, 11], [11.5, 12], [12, -8], [-12, -16], [12.5, -17], [-12, 19.5], [12, 20.5]];
let left = 4 + Math.floor(b.h(1) * 3);
slots.map((p, i) => ({ p, w: i < 4 ? i * 0.01 : 1 + b.h(10 + i) })).sort((p, q) => p.w - q.w).forEach(({ p: [x, y] }, i) => { if (left-- > 0) b.add(hut(20 + i), x + Math.round(b.h(40 + i) * 3 - 1.5), y + Math.round(b.h(50 + i) * 2 - 1)); });
const flip = b.h(2) < 0.5 ? -1 : 1;
b.add('pump', 6 * flip, -5); b.add('well', -5.5 * flip, 6); b.add('campfire', 5 * flip, 6);
b.fit('water-tower', -6 * flip, -13, 1.2); b.fit('crates', -7 * flip, -4.2, 1); b.fit('barrel', 9 * flip, -4.4, 0.8); b.fit('sign', 4, 21, 1); b.fit('stall', 19 * flip, 6.8, 1.2);
for (const [i, [x, y]] of ([[-20, -4.5], [20, -11], [-20, 7.5], [19.5, 13], [6, 17], [-5.5, -19]] ).entries()) if (b.h(60 + i) < 0.8) b.fit(b.pick(look.clutter, 70 + i), x, y, 1.3);
if (g === 'green' || g === 'dust') for (let i = 0; i < 6; i++) b.props.push({ name: 'crop', x: (22 + (i % 2) * 4) * flip, y: -20 + Math.floor(i / 2) * 2 });
for (const d of ['n', 's'] ) for (const x of [-15, -11, -7, 7, 11, 15]) if (b.h(80 + x + (d === 'n' ? 40 : 0)) < 0.65) b.fit('fence-h', x, d === 'n' ? -24.5 : 24.5, 1.2);
tidy(b, 1.4);
const spots = [{ k: 'elder', x: -3 * flip, y: -3 }, { k: 'jobs', x: 3 * flip, y: 4 }];
const want = [...EVERY.flatMap((d) => [at(d, 12, 2), at(d, 18, -2)]), { x: 3, y: 0 }];
return finish(b, { yards: [{ x: 0, y: 0, r: 16 }, { x: 6 * flip, y: -5, r: 7 }], gates: [], barricades: [], flag: { x: 0, y: 3 }, wallPosts: [], spots, posts: choose(b, want, 6), gather: twoWays(ways).map((d) => at(d, s.r + 60)) });
}
function lastwell(s ) {
const b = new Builder(s);
for (const p of startProps()) { const r = solidOf(p), q = { x: p.x + s.x, y: p.y + s.y }; if (Math.hypot(p.x, p.y) < s.r || !r || roadDist(q.x, q.y - r.h / 2) > r.w / 2 + 3) b.add(p.name, p.x, p.y); }
return finish(b, {
yards: [{ x: 0, y: 0, r: 19 }, { x: 24, y: -7, r: 8 }], gates: [], barricades: [], flag: { x: 0, y: 3 }, wallPosts: [], spots: [{ k: 'elder', x: -2, y: 6 }, { k: 'jobs', x: 2, y: 8 }],
posts: [[-5, 8], [2, 9], [-1, 10], [4, 10], [7, 7], [-7, 10]].map(([x, y]) => ({ x: x , y: y })), gather: waysOut(s).map((d) => at(d, s.r + 60)),
});
}
function finish(b , l ) {
const { x, y } = b.s, m = (p ) => ({ ...p, x: p.x + x, y: p.y + y });
return {
props: b.props.map(m).sort((p, q) => p.y - q.y || p.x - q.x), solids: b.solids.map(m), yards: l.yards.map(m), gates: l.gates.map((g) => ({ ...m(g), rect: m(g.rect) })), barricades: l.barricades.map((k) => ({ prop: m(k.prop), rect: m(k.rect) })),
core: { x, y }, flag: m(l.flag), wallPosts: l.wallPosts.map(m), spots: l.spots.map(m), posts: l.posts.map(m), gather: l.gather.map(m),
};
}
const built = new Map ();
export function layoutOf(site ) {
let l = built.get(site.id);
if (!l) built.set(site.id, l = site.id === LASTWELL ? lastwell(site) : site.kind === 'outpost' ? outpost(site) : site.kind === 'settlement' ? settlement(site) : walled(site, site.kind));
return l;
}
export function gatePiece(g , state ) {
const across = g.dir === 'n' || g.dir === 's';
return { name: `gate-${state}-${across ? 'h' : 'v'}`, x: g.x, y: across ? g.rect.y + g.rect.h : g.rect.y + g.rect.h + 1 };
}
const CELL = 100, cols = Math.ceil(WORLD.w / CELL), lines = Math.ceil(WORLD.h / CELL), cellAt = (x , y ) => (x < 0 || y < 0 || x >= WORLD.w || y >= WORLD.h ? -1 : Math.floor(y / CELL) * cols + Math.floor(x / CELL));
const siteCells = Array.from({ length: cols * lines }, () => []), roadCells = Array.from({ length: cols * lines }, () => []);
const segs = [];
const reach = (into , x0 , y0 , x1 , y1 ) => {
for (let j = Math.max(0, Math.floor(y0 / CELL)); j <= Math.min(lines - 1, Math.floor(y1 / CELL)); j++) for (let i = Math.max(0, Math.floor(x0 / CELL)); i <= Math.min(cols - 1, Math.floor(x1 / CELL)); i++) into(j * cols + i);
};
for (const s of SITES) reach((c) => siteCells[c] .push(s), s.x - 160, s.y - 160, s.x + 160, s.y + 160);
ROADS.forEach((r, road) => { for (let i = 1; i < r.pts.length; i++) { const [ax, ay] = r.pts[i - 1] , [bx, by] = r.pts[i] , n = segs.push({ ax, ay, bx, by, road, i }) - 1; reach((c) => roadCells[c] .push(n), Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by)); } });
const NONE = [];
const sitesBy = (x , y ) => siteCells[cellAt(x, y)] ?? NONE;
export function siteAt(x , y ) { for (const s of sitesBy(x, y)) if ((s.x - x) ** 2 + (s.y - y) ** 2 <= s.r * s.r) return s; return null; }
export function sitesIn(x0 , y0 , x1 , y1 ) {
const out = [], pad = (s ) => (s.id === LASTWELL ? 85 : s.r + 10);
for (const s of SITES) { const p = pad(s); if (s.x + p > x0 && s.x - p < x1 && s.y + p > y0 && s.y - p < y1) out.push(s); }
return out;
}
export function nearestSite(x , y ) { let best = SITES[0] , near = Infinity; for (const s of SITES) { const d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < near) { near = d; best = s; } } return best; }
export const regionAt = (x , y ) => REGIONS[regionOf(REGION_SEEDS, x, y)] ;
const segDist = (g , x , y ) => { const dx = g.bx - g.ax, dy = g.by - g.ay, t = Math.max(0, Math.min(1, ((x - g.ax) * dx + (y - g.ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(g.ax + dx * t - x, g.ay + dy * t - y); };
export function roadDist(x , y ) {
const ci = Math.floor(Math.min(WORLD.w - 1, Math.max(0, x)) / CELL), cj = Math.floor(Math.min(WORLD.h - 1, Math.max(0, y)) / CELL);
let best = Infinity;
for (let ring = 0; ring < cols; ring++) {
for (let j = cj - ring; j <= cj + ring; j++) for (let i = ci - ring; i <= ci + ring; i++) if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) === ring && i >= 0 && j >= 0 && i < cols && j < lines) for (const n of roadCells[j * cols + i] ) best = Math.min(best, segDist(segs[n] , x, y));
const safe = Math.min(x - (ci - ring) * CELL, (ci + ring + 1) * CELL - x, y - (cj - ring) * CELL, (cj + ring + 1) * CELL - y);
if (best <= safe) break;
}
return best;
}
export function roadsIn(x0 , y0 , x1 , y1 ) {
const found = new Set (), out = [], pad = 8;
reach((c) => { for (const n of roadCells[c] ) { const g = segs[n] ; if (Math.max(g.ax, g.bx) > x0 - pad && Math.min(g.ax, g.bx) < x1 + pad && Math.max(g.ay, g.by) > y0 - pad && Math.min(g.ay, g.by) < y1 + pad) found.add(n); } }, x0 - pad, y0 - pad, x1 + pad, y1 + pad);
let last = -9;
for (const n of [...found].sort((a, b) => a - b)) { const g = segs[n] ; if (n === last + 1 && segs[last] .road === g.road) out[out.length - 1] .pts.push([g.bx, g.by]); else out.push({ pts: [[g.ax, g.ay], [g.bx, g.by]], w: ROADS[g.road] .w }); last = n; }
for (const s of sitesIn(x0, y0, x1, y1)) if (WALL[s.kind]) {
const ways = waysOut(s), l = layoutOf(s);
for (const d of EVERY) if (!ways.includes(d)) { const p = at(d, WALL[s.kind] + (l.gates.some((g) => g.dir === d) ? 12 : -7)); out.push({ pts: [[s.x, s.y], [s.x + p.x, s.y + p.y]], w: 4 }); }
}
return out;
}
const STEP = 8, CHUNK = 8, chunks = new Map ();
function noise(x , y ) { const i = Math.floor(x), j = Math.floor(y), s = (v ) => v * v * (3 - 2 * v), u = s(x - i), v = s(y - j), a = hash(i, j, 5), b = hash(i + 1, j, 5), c = hash(i, j + 1, 5), d = hash(i + 1, j + 1, 5); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function wildThing(i , j ) {
const x = i * STEP + 1.5 + Math.round(hash(i, j, 2) * 10) / 2, y = j * STEP + 1.5 + Math.round(hash(i, j, 3) * 10) / 2;
if (x > WORLD.w - 3 || y > WORLD.h - 1 || !(dry(x, y, 6) || isleAt(x, y, -4)) || PORTS.some((p) => (p.dir === 'n' || p.dir === 's' ? Math.abs(p.x - x) < 9 && Math.abs(p.y - y) < 40 : Math.abs(p.y - y) < 9 && Math.abs(p.x - x) < 40))) return null;
const look = LOOK[regionAt(x, y).ground], roll = hash(i, j, 1);
if (roll > look.density * 2.2 * noise(x / 46, y / 46) ** 1.3) return null;
const sum = look.wild.reduce((t, w) => t + w[1], 0);
let k = hash(i, j, 4) * sum, name = look.wild[0] [0]; for (const [n, w] of look.wild) { name = n; if ((k -= w) < 0) break; }
const foot = FOOT[name]?.[0] ?? 2;
if (roadDist(x, y - 0.6) < foot / 2 + 4) return null;
for (const s of sitesBy(x, y)) { const d = Math.hypot(s.x - x, s.y - y); if (d < (s.id === LASTWELL ? 82 : clearOf(s)) + foot / 2 || (d < 160 && layoutOf(s).gather.some((g) => Math.hypot(g.x - x, g.y - y) < 12))) return null; }
return { name, x, y };
}
export function wild(x0 , y0 , x1 , y1 ) {
const out = [], size = STEP * CHUNK, last = (v , full ) => Math.min(Math.ceil(full / size) - 1, Math.floor(v / size));
for (let cj = Math.max(0, Math.floor(y0 / size)); cj <= last(y1, WORLD.h); cj++) for (let ci = Math.max(0, Math.floor(x0 / size)); ci <= last(x1, WORLD.w); ci++) {
const key = cj * 1000 + ci; let c = chunks.get(key);
if (!c) {
const made = [];
for (let j = 0; j < CHUNK; j++) for (let i = 0; i < CHUNK; i++) { const p = wildThing(ci * CHUNK + i, cj * CHUNK + j); if (p) made.push(p); }
if (chunks.size > 600) chunks.clear();
chunks.set(key, c = made.sort((p, q) => p.y - q.y));
}
for (const p of c) if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1) out.push(p);
}
return out;
}
const long = (r ) => r.pts.reduce((l, p, i) => (i ? l + Math.hypot(p[0] - r.pts[i - 1] [0], p[1] - r.pts[i - 1] [1]) : 0), 0);
const LONG = ROADS.map(long), trees = new Map ();
export function route(a , b ) {
let next = trees.get(b);
if (!next) {
next = new Int16Array(SITES.length).fill(-1); const d = SITES.map(() => Infinity), done = new Set (); d[b] = 0;
for (;;) {
let c = -1; for (const s of SITES) if (!done.has(s.id) && d[s.id] < (c < 0 ? Infinity : d[c] )) c = s.id;
if (c < 0) break; done.add(c);
for (const i of SITES[c] .roads) { const r = ROADS[i] , o = r.a === c ? r.b : r.a, e = d[c] + LONG[i] ; if (e < d[o] ) { d[o] = e; next[o] = c; } }
}
trees.set(b, next);
}
const out = [a]; for (let c = a; c !== b;) { c = next[c] ; if (c < 0) return []; out.push(c); }
return out;
}
