/*! OpLord (c) 2026 littleapp.link */
import { today } from './band.js';
import { DAY } from './clock.js';
import { addRenown } from './hero.js';
import { SITES, WORLD, far, marchTo, roadLength } from './places.js';
import { addStanding, hostile } from './politics.js';
import { fixed } from './trade.js';
import { PORTS, dry, inland } from '../world/sea.js';
import { RAIDERS, YOU } from './types.js';
import { aimAgain, errandDone, errandFailed, isErrand } from './errand.js';
import { atWar, liege } from './wars.js';
import { JOBS } from '../../config/money.js';
export { JOBS };
const OPEN = ['nest', 'convoy', 'scout', 'pump', 'rescue', 'bounty'];
export const AMBUSHES = ['nest', 'bounty', 'pump', 'rescue', 'convoy', 'desert'];
const RETURNS = ['scout', 'rescue', 'storm'];
function spot(site , low , high , salt ) {
const s = SITES[site] ;
let x = s.x, y = s.y;
for (let i = 0; i < 24; i++) {
const a = fixed(salt, i, 1) * Math.PI * 2, d = s.r + low + fixed(salt, i, 2) * (high - low);
x = Math.round(s.x + Math.cos(a) * d); y = Math.round(s.y + Math.sin(a) * d);
if (dry(x, y, 40) && SITES.every((q) => far(x, y, q.x, q.y) > q.r + 25)) return { x, y };
}
return { x: s.x + s.r + 40, y: s.y };
}
const byRoad = (site , ok ) => SITES.filter((s) => s.id !== site && ok(s.id)).map((s) => s.id).sort((a, b) => roadLength(site, a) - roadLength(site, b) || a - b);
function make(c , site , kind , salt ) {
const s = SITES[site] , owner = c.sites[site] .owner, safe = (id ) => { const o = c.sites[id] .owner; return o === YOU || !hostile(c, o); };
const job = (to , pay , x , y ) => ({ kind, from: site, to, pay, x: Math.round(x), y: Math.round(y), until: null, step: 0, count: JOBS.count[kind] ?? 0 });
if (kind === 'letter') {
const to = byRoad(site, (id) => safe(id) && roadLength(site, id) >= JOBS.near && roadLength(site, id) <= JOBS.far), id = to[Math.floor(fixed(salt, 5) * to.length)];
if (id === undefined) return null;
const t = SITES[id] , share = (roadLength(site, id) - JOBS.near) / (JOBS.far - JOBS.near);
return job(id, Math.round(JOBS.letterLow + share * (JOBS.letterHigh - JOBS.letterLow)), t.x, t.y);
}
if (kind === 'convoy') {
const to = byRoad(site, (id) => safe(id) && roadLength(site, id) >= JOBS.near).slice(0, 4), id = to[Math.floor(fixed(salt, 6) * to.length)];
if (id === undefined) return null;
const p = marchTo(s.x, s.y, id, roadLength(site, id) / 2);
return job(id, JOBS.pay.convoy, p.x, p.y);
}
if (kind === 'scout') {
const other = (id ) => SITES[id] .kind !== 'settlement' && c.sites[id] .owner !== owner && c.sites[id] .owner !== YOU;
const foes = byRoad(site, (id) => other(id) && atWar(c, owner, c.sites[id] .owner)), to = (foes.length ? foes : byRoad(site, other)).slice(0, 3), id = to[Math.floor(fixed(salt, 7) * to.length)];
return id === undefined ? null : job(id, JOBS.pay.scout, SITES[id] .x, SITES[id] .y);
}
if (kind === 'pirates') { const q = PORTS.find((k) => k.site === site); if (!q) return null; for (let i = 0; i < 40; i++) { const a = fixed(salt, i, 21) * Math.PI * 2, d = 200 + fixed(salt, i, 22) * 260, x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d; if (x > 60 && y > 60 && x < WORLD.w - 60 && y < WORLD.h - 60 && inland(x, y) < -45) return job(site, JOBS.pay.pirates + Math.round(c.hero.renownLevel * 20), x, y); } return null; }
const [low, high] = JOBS.spot[kind], p = spot(site, low, high, salt);
return job(site, JOBS.pay[kind], p.x, p.y);
}
function board(c , site ) {
const day = today(c), rest = OPEN.map((k, i) => ({ k, n: fixed(site, day, i, 11) })).sort((a, b) => a.n - b.n).map((q) => q.k);
const storm = c.storm && c.t >= c.storm.from && c.storm.until - c.t > 90;
return (['letter', rest[0] , storm ? 'storm' : rest[1] , ...(PORTS.some((q) => q.site === site) ? ['pirates'] : [])] ).map((k, i) => make(c, site, k, site * 4096 + day * 8 + i));
}
const gone = (c , site ) => { const f = c.flags[`jobs:${site}`] ?? 0; return Math.floor(f / 16) === today(c) ? f % 16 : 0; };
const open = (c , site ) => { const o = c.sites[site]?.owner; return o !== undefined && o !== RAIDERS && (o === YOU || !hostile(c, o)); };
export const offers = (c , site ) => (open(c, site) ? board(c, site).filter((j, i) => j !== null && !(gone(c, site) & (1 << i))) : []);
export function take(c , job ) {
if (c.job) return { ok: false, why: 'busy' };
const i = open(c, job.from) ? board(c, job.from).findIndex((j) => j !== null && j.kind === job.kind && j.to === job.to && j.x === job.x && j.y === job.y) : -1;
if (i < 0 || gone(c, job.from) & (1 << i)) return { ok: false, why: 'none' };
c.flags[`jobs:${job.from}`] = today(c) * 16 + (gone(c, job.from) | (1 << i));
c.job = { ...board(c, job.from)[i] , until: job.kind === 'storm' ? c.storm .until : c.t + JOBS.days * DAY };
return { ok: true };
}
export function progress(c , what ) {
const j = c.job;
if (!j) return [];
if (isErrand(j)) {
if (liege(c) === null) { c.job = null; return []; }
if (!aimAgain(c, j)) { c.job = null; return []; }
if (j.until !== null && c.t > j.until) return errandFailed(c);
const ok = j.kind === 'order' ? what.k === 'arrive' && what.site === j.to : j.kind === 'desert' ? what.k === 'work' : j.kind === 'march' ? what.k === 'beside' : false;
return ok ? errandDone(c, j) : [];
}
if (j.until !== null && c.t > j.until) return fail(c, j);
if (what.k === 'work' && j.step === 0 && j.kind !== 'letter') {
if (j.kind === 'rescue') { j.step = 1; return []; }
j.count = Math.max(0, j.count - (what.n ?? 1));
if (j.count > 0) return [];
if (!RETURNS.includes(j.kind) && j.kind !== 'convoy') return done(c, j, j.pay);
j.step = 1;
} else if (what.k === 'lost') {
if (j.kind === 'convoy') return fail(c, j);
if (j.kind === 'rescue') { j.count = Math.max(0, j.count - (what.n ?? 1)); if (!j.count) return fail(c, j); }
} else if (what.k === 'arrive') {
if (j.kind === 'letter' ? what.site === j.to : j.step === 1 && what.site === (j.kind === 'convoy' ? j.to : j.from)) return done(c, j, j.kind === 'rescue' ? j.pay * j.count : j.pay);
}
return [];
}
function done(c , j , pay ) {
c.job = null; c.hero.chits += pay;
const o = c.sites[j.from] .owner;
if (o < RAIDERS) addStanding(c, o, JOBS.standing);
return [{ k: 'job', what: 'done', pay }, ...addRenown(c, JOBS.renown)];
}
function fail(c , j ) {
c.job = null;
const o = c.sites[j.from] .owner;
if (o < RAIDERS) addStanding(c, o, JOBS.failed);
return [{ k: 'job', what: 'failed', pay: 0 }];
}
export const drop = (c ) => (!c.job ? [] : isErrand(c.job) ? errandFailed(c) : fail(c, c.job));
