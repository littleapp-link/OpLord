/*! OpLord (c) 2026 littleapp.link */
import { unrope } from './broker.js';
import { MORALE, cheer } from './food.js';
import { WEAPONS } from '../../data/tables.js';
import { armsOf } from '../fight/muster.js';
import { chance, int } from '../rng.js';
import { bandLimit, everyone, gainXp, BAND } from './band.js';
import { HERO, addRenown, addXp, gain, loseRenown, titleUp, xpFor } from './hero.js';
import { OFFICER, addLoyalty, addMerit, knockOut, officerXp, onWing, shame } from './officers.js';
import { SITES } from './places.js';
import { markWorn } from './trade.js';
import { AFTER } from '../../config/people.js';
export { AFTER };
const GEAR_BY_RANK = [['goggles', 'duster', 'wraps', 'water-flask'], ['hard-hat', 'tyre-vest', 'road-boots', 'bandolier'], ['hard-hat', 'tyre-vest', 'road-boots', 'bandolier'], ['riot-helmet', 'plate-rig', 'steel-boots', 'scope']] ;
const GOOD = ['twin-cleavers', 'shock-pike', 'revolver', 'sawn-off', 'pump-shotgun', 'hunting-rifle', 'riot-helmet', 'plate-rig', 'steel-boots', 'scope', 'bandolier'] ;
const LINES = ['fighter', 'shooter', 'rider', 'support'], TOPS = ['spearman', 'shieldman', 'marksman', 'gunner', 'lancer', 'mounted-gunner', 'sapper', 'medic'];
export const classAt = (c , rank ) => (rank < 1 ? 'rookie' : rank < 2 ? LINES[int(c, 0, 3)] : TOPS[int(c, 0, 7)] );
function ground(c , felled , s ) {
let chits = 0;
for (const r of felled) {
chits += int(c, AFTER.chits[0], AFTER.chits[1]) * (r + 1);
const rank = Math.min(3, r);
if (chance(c, AFTER.weapon)) {
const w = rank < 1 ? (['machete', 'rebar-spear', 'pipe-pistol'] )[int(c, 0, 2)] : armsOf(classAt(c, rank), rank)[0] , id = w === 'belt-gun' ? 'submachine-gun' : w;
s.items.push(id); s.worn.push(id);
}
if (chance(c, AFTER.gear)) { const l = GEAR_BY_RANK[rank ]; s.items.push(l[int(c, 0, l.length - 1)] ); }
if (chance(c, AFTER.medkit)) s.medkits++;
if (r === 4) s.items.push(GOOD[int(c, 0, GOOD.length - 1)] );
}
const greedy = c.officers.some((o) => o.post.k === 'wing' && o.trait === 'greedy') ? 1 + AFTER.greedy : 1;
s.chits = Math.floor(chits * AFTER.mine * greedy);
}
function prisoner(c , r , rank ) {
const now = Math.max(0, rank - 1) , cls = classAt(c, now), from = r.foePower <= 17 ? r.foePower : r.foePower === 18 ? 18 : -1;
return { id: c.nextId++, from, cls, rank: now, xp: 0, kills: 0, hp: 0.5, mount: false };
}
export function afterFight(c , r ) {
const s = { chits: 0, items: [], worn: [], medkits: 0, saved: [], dead: [], prisoners: [], caught: null, xp: 0, renown: 0 }, evs = [];
const all = [...everyone(c), ...c.sites.flatMap((q) => q.left)], fallen = new Set(r.fallen), wing = c.officers.filter((o) => o.post.k === 'wing' || r.kills[o.id] !== undefined || fallen.has(o.id));
const down = all.filter((q) => fallen.has(q.id)).sort((a, b) => b.rank - a.rank || b.xp - a.xp || a.id - b.id);
const save = Math.min(down.length, r.medics * AFTER.medicSaves + (r.won ? Math.round(down.length * (AFTER.winSaves + (c.hero.renownLevel === 0 ? AFTER.freshSaves : 0) + (onWing(c, 2) ? AFTER.docSaves : 0))) : 0));
down.forEach((q, i) => { if (i < save) { q.hp = AFTER.savedHp; s.saved.push(q.id); } else s.dead.push(q.id); });
const dead = new Set(s.dead), lives = (q ) => !dead.has(q.id);
if (dead.size) { c.band = c.band.filter(lives); for (const o of c.officers) o.men = o.men.filter(lives); for (const q of c.sites) if (q.left.length) q.left = q.left.filter(lives); }
const worthOf = (l ) => l.reduce((n, k) => n + xpFor(k), 0), total = worthOf(r.foeFelled), own = Math.min(total, worthOf(r.heroKills)), each = r.foeFelled.length ? total / r.foeFelled.length : 0;
const kind = r.site === null ? undefined : SITES[r.site]?.kind, size = r.battle ?? (kind ? AFTER.siteSize[kind] : null), win = r.won && size !== null ? HERO.win[size] : 0;
const takes = r.won && kind !== undefined && kind !== 'settlement' && c.sites[r.site ] .owner === r.foePower;
s.xp = Math.round(own + (total - own) * HERO.share + win);
evs.push(...addXp(c, s.xp));
const there = (q ) => c.band.includes(q) || wing.some((o) => o.men.includes(q)) || r.kills[q.id] !== undefined || fallen.has(q.id);
for (const q of all) {
if (!lives(q) || !there(q)) continue;
const k = r.kills[q.id] ?? 0;
q.kills += k;
const xp = Math.round(k * each) + (r.won ? AFTER.soldierWin * (size === null ? 1 : size + 2) : 0);
if (xp) gainXp(c, q, xp);
}
for (const o of wing) {
const mine = Math.min(total, (r.kills[o.id] ?? 0) * each);
evs.push(...officerXp(c, o, mine + (total - mine) * HERO.share + win));
if (r.won) addMerit(c, o, takes ? AFTER.siteMerit : 1); else shame(o);
if (fallen.has(o.id)) { knockOut(c, o); evs.push({ k: 'officer', id: o.id, what: 'beaten' }); }
}
for (const o of wing) if (c.officers.includes(o)) evs.push(...addLoyalty(c, o, r.won ? OFFICER.win : OFFICER.defeat));
c.stats.felled += r.heroKills.length;
if (r.battle !== null) c.stats.battles++;
if (r.won) {
const o = AFTER.outnumbered;
s.renown = (r.battle !== null ? AFTER.renownBattle[r.battle] : r.foeMen > r.ownMen ? Math.min(o.high, o.low + Math.floor((r.foeMen - r.ownMen) / o.per)) : 0) + (r.commander !== null ? AFTER.renownCommander + Math.round((c.commanders.find((q) => q.id === r.commander)?.fame ?? 0) * AFTER.renownFamed) : 0);
evs.push(...addRenown(c, s.renown));
ground(c, r.foeFelled, s);
if (c.hero.renownLevel >= 1) for (const k of r.foeFelled) if (k < 4 && chance(c, AFTER.prisoners)) s.prisoners.push(prisoner(c, r, k));
const k = r.commander === null ? undefined : c.commanders.find((q) => q.id === r.commander);
if (k && k.state === 'free' && chance(c, AFTER.caught)) { k.state = 'caught'; s.caught = k.id; }
if (k) shame(k);
} else s.renown = 0 - loseRenown(c, r.battle !== null || r.site !== null ? AFTER.lostBig : AFTER.lost);
if (c.band.length) cheer(c, r.won ? (size !== null ? MORALE.winBig : MORALE.win) : MORALE.lost);
evs.push(...titleUp(c));
return { ...s, evs };
}
export function takeLoot(c , s ) {
c.hero.chits += s.chits; c.hero.medkits += s.medkits;
for (const id of s.items) gain(c, id);
for (const id of s.worn) if (WEAPONS.some((w) => w.id === id)) markWorn(c, id);
}
export function takePrisoners(c , s , ids ) {
const men = s.prisoners.filter((q) => ids.includes(q.id)), cost = men.length * BAND.prisoner;
if (!men.length) return { ok: false, why: 'none' };
if (c.band.length + men.length > bandLimit(c)) return { ok: false, why: 'full' };
if (c.hero.chits < cost) return { ok: false, why: 'chits' };
c.hero.chits -= cost; c.band.push(...men); s.prisoners = s.prisoners.filter((q) => !men.includes(q)); for (const m of men) unrope(c, m);
return { ok: true, n: men.length };
}
export function captured(c , fallen = []) {
const h = c.hero, chits = Math.floor(h.chits / 2), n = Math.floor(c.band.length / 2);
const down = new Set(fallen), men = [...c.band].sort((a, b) => Number(down.has(b.id)) - Number(down.has(a.id)) || a.rank - b.rank || a.xp - b.xp || b.id - a.id).slice(0, n).map((s) => s.id), gone = new Set(men);
h.chits -= chits; c.captives = []; cheer(c, MORALE.lost);
c.band = c.band.filter((s) => !gone.has(s.id)); for (const s of c.band) if (down.has(s.id)) s.hp = 0.2;
h.hp = Math.max(h.hp, AFTER.wakeHp);
return { chits, men, renown: loseRenown(c, Math.floor(h.renown * AFTER.capturedRenown)) };
}
