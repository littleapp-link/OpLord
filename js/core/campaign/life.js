/*! OpLord (c) 2026 littleapp.link */
import { HOUSES, } from '../../data/houses.js';
import { NAMES } from '../../data/people.js';
import { chance, int } from '../rng.js';
import { newSoldier } from './band.js';
import { DIPLO } from './diplomacy.js';
import { addRenown } from './hero.js';
import { roomFor, takeOn } from './officers.js';
import { CAPTURABLE, SITES, far } from './places.js';
import { addStanding, declareWar, hostile } from './politics.js';
import { LEGION, YOU } from './types.js';
import { holds, liege, seatOf, transfer } from './wars.js';
import { LORD, LOVE, CUP } from '../../config/people.js';
import { DAY } from '../../config/world.js';
export { LORD, LOVE, CUP };
const today = (c ) => Math.floor(c.t / DAY) + 1;
const once = (c , key ) => { if (c.flags[key] === today(c)) return false; c.flags[key] = today(c); return true; };
export const asked = (c , key ) => c.flags[key] === today(c);
export const warm = (k , n ) => { k.like = Math.max(-100, Math.min(100, k.like + n)); };
export const lordsAt = (c , site ) => c.commanders.filter((k) => k.state === 'free' && c.armies.some((a) => a.commander === k.id && a.state === 'rest' && far(a.x, a.y, SITES[site] .x, SITES[site] .y) < SITES[site] .r + 20));
export function talkTo(c , id ) { const k = c.commanders.find((q) => q.id === id && q.state === 'free'); if (!k) return { ok: false, why: 'none' }; if (!once(c, `talk:${id}`)) return { ok: false, why: 'today' }; const n = LORD.talk + Math.floor(c.hero.renownLevel / 2); warm(k, n); return { ok: true, n }; }
export function giftTo(c , id ) { const k = c.commanders.find((q) => q.id === id && q.state === 'free'); if (!k) return { ok: false, why: 'none' }; if (c.hero.chits < LORD.giftPrice) return { ok: false, why: 'chits' }; if (!once(c, `gift:${id}`)) return { ok: false, why: 'today' }; c.hero.chits -= LORD.giftPrice; warm(k, LORD.gift); return { ok: true }; }
export const landOfLord = (c , k ) => (holds(c, k.power) < 2 ? null : CAPTURABLE.filter((s) => c.sites[s] .owner === k.power && (SITES[s] .kind === 'outpost' || SITES[s] .kind === 'town')).sort((a, b) => far(c.x, c.y, SITES[a] .x, SITES[a] .y) - far(c.x, c.y, SITES[b] .x, SITES[b] .y))[0] ?? null);
export const winChance = (c , k ) => Math.max(0, Math.min(0.9, (k.like - LORD.win) / 90 + (c.realm.tired[k.power] ?? 0) / 250 + c.hero.renownLevel * 0.03));
export function winOver(c , id ) {
const k = c.commanders.find((q) => q.id === id && q.state === 'free'); if (!k || k.power === LEGION) return { ok: false, why: k ? 'legion' : 'none' };
if (c.sworn[k.power]) return { ok: false, why: 'sworn' };
if (holds(c, YOU) === 0) return { ok: false, why: 'site' }; if (liege(c) !== null) return { ok: false, why: 'service' };
if (k.like < LORD.win) return { ok: false, why: 'like' }; if (!roomFor(c)) return { ok: false, why: 'slots' };
const site = landOfLord(c, k); if (site === null) return { ok: false, why: 'noTown' };
if ((c.flags[`ask:${id}`] ?? -1e9) > c.t - 10 * DAY) return { ok: false, why: 'refused' };
c.flags[`ask:${id}`] = c.t; if (!chance(c, winChance(c, k))) { warm(k, -10); return { ok: false, why: 'refused' }; }
const was = k.power, a = c.armies.find((q) => q.commander === k.id), men = Math.min(LORD.men, a?.men ?? LORD.men); k.state = 'yours'; if (a) { a.men = 0; a.state = 'gone'; a.wait = 240; }
const o = takeOn(c, k); o.rank = 1; o.loyalty = 70; for (let i = 0; i < men; i++) o.men.push(newSoldier(c, was, 'fighter', 1));
transfer(c, site, YOU); c.sites[site] .troops = 8; c.sites[site] .vassal = o.id; c.sites[site] .loyalty = 55; const d = declareWar(c, was); return { ok: true, id: o.id, site, evs: d.ok ? d.evs : [] };
}
export const houseOf = (power ) => HOUSES.find((q) => q.power === power);
export const received = (c , site ) => { const p = c.sites[site] .owner; return p < LEGION && seatOf(p) === site && !hostile(c, p) ? houseOf(p) ?? null : null; };
const taste = (c , q , how ) => (q.likes === how || (how === 'talk' && ((q.likes === 'renown' && c.hero.renownLevel >= 3) || (q.likes === 'land' && holds(c, YOU) >= 2))) ? LOVE.likes : 0);
const love = (c , p , n ) => { c.realm.love[p] = Math.max(0, Math.min(100, c.realm.love[p] + n)); };
export function court(c , p , how ) {
const q = houseOf(p); if (!q) return { ok: false, why: 'none' }; if (c.realm.spouse !== null) return { ok: false, why: 'married' };
if (how === 'gift' && c.hero.chits < LOVE.giftPrice) return { ok: false, why: 'chits' }; if (!once(c, `court:${how}:${p}`)) return { ok: false, why: 'today' };
if (how === 'gift') c.hero.chits -= LOVE.giftPrice; const n = LOVE[how] + taste(c, q, how); love(c, p, n); return { ok: true, n };
}
export function marry(c , p ) {
if (!houseOf(p) || c.gone[p]) return { ok: false, why: 'none' }; if (c.realm.spouse !== null) return { ok: false, why: 'married' };
if (c.realm.love[p] < LOVE.wed) return { ok: false, why: 'love' }; if (c.hero.renownLevel < LOVE.renown) return { ok: false, why: 'renown2' }; if (c.standing[p] < LOVE.standing) return { ok: false, why: 'standing' }; if (c.hero.chits < LOVE.price) return { ok: false, why: 'chits' };
c.hero.chits -= LOVE.price; c.realm.spouse = p; c.flags['wed'] = c.t; addStanding(c, p, LOVE.wedStanding); c.realm.allies[`${p}:${YOU}`] = c.t + DIPLO.ally * 2 * DAY; return { ok: true, evs: addRenown(c, LOVE.wedRenown) };
}
function childName(c ) { const used = new Set([...c.realm.children.map((k) => k.name.en), ...c.officers.map((o) => o.name.en)]), free = NAMES.filter((n) => !used.has(n.en)); return { ...free[int(c, 0, free.length - 1)] }; }
export function household(c ) {
const evs = [], r = c.realm;
if (r.spouse !== null && r.children.length < LOVE.most && c.t - (r.children[r.children.length - 1]?.born ?? c.flags['wed'] ?? c.t) >= LOVE.birth * DAY && chance(c, 0.25)) { const name = childName(c); r.children.push({ name, born: c.t, grown: false }); evs.push({ k: 'born', name }); }
for (const k of r.children) if (!k.grown && c.t - k.born >= LOVE.grow * DAY && roomFor(c)) { k.grown = true; const g = () => int(c, 45, 78), o = takeOn(c, { name: k.name, cls: ['shieldman', 'lancer', 'marksman'][int(c, 0, 2)] , power: -1, command: g(), valour: g(), wits: g(), trait: (['vanguard', 'wall', 'steward', 'hawkeye'] )[int(c, 0, 3)] }); o.loyalty = 95; evs.push({ k: 'grown', name: k.name }); }
if (r.cup && r.cup.until <= c.t) r.cup = null;
if (!r.cup && chance(c, CUP.day)) { const l = SITES.filter((s) => (s.kind === 'city' || s.kind === 'citadel') && c.sites[s.id] .owner !== LEGION && !(c.sites[s.id] .owner !== YOU && hostile(c, c.sites[s.id] .owner))).sort((a, b) => far(a.x, a.y, c.x, c.y) - far(b.x, b.y, c.x, c.y)).slice(0, 5), s = l[int(c, 0, l.length - 1)]; if (s) { r.cup = { site: s.id, from: c.t, until: c.t + CUP.days * DAY, round: 0 }; evs.push({ k: 'cup', site: s.id }); } }
return evs;
}
export const practiceLeft = (c ) => Math.max(0, CUP.practice - (Math.floor((c.flags['arena'] ?? 0) / 10) === today(c) ? (c.flags['arena'] ?? 0) % 10 : 0));
export const practiceWon = (c ) => (Math.floor((c.flags['arenaWon'] ?? 0) / 10) === today(c) ? (c.flags['arenaWon'] ?? 0) % 10 : 0);
export const wonPractice = (c ) => { c.flags['arenaWon'] = today(c) * 10 + practiceWon(c) + 1; };
export const usePractice = (c ) => { c.flags['arena'] = today(c) * 10 + (CUP.practice - practiceLeft(c)) + 1; };
export const cupHere = (c , site ) => c.realm.cup?.site === site && c.realm.cup.until > c.t && c.realm.cup.round < 3;
export function cupWon(c ) { c.hero.chits += CUP.prize; c.realm.cup = null; const p = c.sites.length ? c.flags['cupFor'] ?? -1 : -1, q = houseOf(p); if (q && c.realm.spouse === null) love(c, p, LOVE.cup + taste(c, q, 'cup')); return addRenown(c, CUP.renown); }
