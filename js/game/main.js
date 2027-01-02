/*! OpLord (c) 2026 littleapp.link */
import { ERRAND, answerErrand } from '../core/campaign/errand.js';
import { gotText } from '../ui/sheets/notes.js';
import { overlordFilm, showFilm } from '../ui/finale.js';
import { FUEL } from '../config/money.js';
import { rangeLeft, tankLeft, tankMost } from '../core/campaign/trade.js';
import { helpAt } from '../core/campaign/level.js';
import { COMPANIONS, FACTIONS } from '../data/tables.js';
import { LASTWELL, SITES } from '../data/map.js';
import { FACTION_COLOR, person, prop, ship, vehicle } from '../art/index.js';
import { scene, shipPic } from '../ui/sheets/pics.js';
import { isTestHost } from '../core/ads.js';
import { answer } from '../core/campaign/diplomacy.js';
import { canKeep, canPitch, daysThere, inCamp, strike, walled } from '../core/campaign/camp.js';
import { liege } from '../core/campaign/wars.js';
import { raidersAt, standAlone } from '../core/campaign/caravan.js';
import { declareWar, hostile, payFine, POLITICS, stars } from '../core/campaign/politics.js';
import { newCampaign } from '../core/campaign/start.js';
import { closestSite } from '../core/campaign/places.js';
import { RAIDERS, YOU, } from '../core/campaign/types.js';
import { unpack } from '../core/campaign/save.js';
import { aimAt, alive, canShoot, carries, chanceOn, foes, held, isGun } from '../core/fight/combat.js';
import { BOMB } from '../core/fight/step.js';
import { DT, NO_INPUT, } from '../core/fight/types.js';
import { MARCH, } from '../core/march.js';
import { openPlan } from '../ui/plan.js';
import { Deputy } from '../core/deputy.js';
import { CAP, ROAD, Play, } from '../core/play.js';
import { chart, } from '../ui/chart.js';
import { layoutOf, regionAt, roadsIn } from '../core/world/layout.js';
import { ISLES, WRECKS, isSea, isleAt, portNear, quay, span } from '../core/world/sea.js';
import { isleHeld } from '../core/campaign/sea.js';
import { atBase } from '../core/campaign/base.js';
import { besiegers } from '../core/defence.js';
import { canChoose } from '../core/campaign/meet.js';
import { bandLimit } from '../core/campaign/band.js';
import { COPYRIGHT, OWNER, isCopy } from '../core/owner.js';
import { START } from '../core/world/start.js';
import { loadGameText, g, nameIn } from '../i18n/game.js';
import { Hud } from '../ui/hud.js';
import { describe, exportText, newest, readSave, writeSave } from '../ui/store.js';
import { Controls } from './controls.js';
import { blows, buzz, FEEL, HitStop, Presses, TIERS, lessMotion } from './feel.js';
import { Renderer, } from './render.js';
import { heat } from './mix.js';
import { dipMusic, victory, music, musicOn, setMusic, setVolume, volumes, play as sfx, setSound, sleep, soundOn, wake } from './sound.js';
export { newest };
function fresh(seed , name ) {
const c = newCampaign(seed, name), at = SITES[LASTWELL] ; c.x = at.x + START.you.x; c.y = at.y + START.you.y; c.flags['opening'] = 0; return c;
}
export async function startGame(host , lang , leave , how = 'continue') {
if (isCopy(location.hostname, window.top !== window.self)) throw new Error(`OpLord ${COPYRIGHT}: ${OWNER.home}`);
const [{ loadSheets, noteText, openSheet, whyText }, { BANNER_COLORS: COLORS }] = await Promise.all([import('../ui/sheets/index.js'), import('../ui/sheets/banner.js'), loadGameText(lang)]);
await loadSheets(lang);
const q = new URLSearchParams(isTestHost(location.hostname) ? location.search : ''), seed = q.has('seed') ? Number(q.get('seed')) : Date.now() & 0x7fffffff, cap = Math.min(innerWidth, innerHeight) < 600 ? CAP.phone : CAP.desktop;
let p = new Play((how === 'continue' ? newest() : null) ?? fresh(seed, g('you.name')), cap), dead = false, raf = 0, last = performance.now(), acc = 0, wheelT = 0, sheet = null, waypoint = null, saveT = 0, radarT = 0, hoofT = 0, wantSave = false, hidden = false, spears = false;
const hud = new Hud(host, lang, { sheet: (n) => open(n), use: () => use(), attack: () => raid(), resume: () => {}, go: () => { if (p.trek.goal) halt(); else { const at = waypoint ?? goalNow().at; if (at) go({ x: at.x, y: at.y, site: (SITES ).find((q) => Math.hypot(q.x - at.x, q.y - at.y) < q.r)?.id ?? null, band: null }); } }, wait: () => waitHere(), walk: () => { if (map) toField(false); else if (p.canLeave()) toMap(); } });
const scenery = {
props: (a, b, c, d) => p.props(a, b, c, d), roads: (a, b, c, d) => roadsIn(a, b, c, d), kind: (x, y) => (isSea(x, y) ? 'sea' : regionAt(x, y).ground),
yards: (a, b, c, d) => (SITES ).filter((s) => s.x + s.r + 20 > a && s.x - s.r - 20 < c && s.y + s.r + 20 > b && s.y - s.r - 20 < d).flatMap((s) => layoutOf(s).yards),
flags: (a, b, c, d) => (SITES ).filter((s) => s.x > a - 90 && s.x < c + 90 && s.y > b - 90 && s.y < d + 90).flatMap((s) => { const o = p.c.sites[s.id] .owner, f = layoutOf(s).flag, bn = p.c.hero.banner, col = o === YOU ? COLORS[bn.a] ?? '#ff9a2e' : FACTION_COLOR[FACTIONS[o] .id] ?? '#888888'; return f.x > a && f.x < c && f.y > b && f.y < d + 6 ? [{ x: f.x, y: f.y, a: col, b: o === YOU ? COLORS[bn.b] ?? '#f1e7d0' : '#f1e7d0', shape: o === YOU ? bn.shape : o % 6, mark: o === YOU ? bn.mark : lang === 'en' ? FACTIONS[o] .name.en[0] : FACTIONS[o] .badge }] : []; }),
};
const ren = new Renderer(hud.canvas, scenery);
const con = new Controls(hud.canvas, hud.attack, hud.block, hud.stick, hud.nub, (x, y) => { const [wx, wy] = ren.cam.toWorld(x, y), me = p.w.units[0] ; return Math.atan2(wy + 1 - me.y, wx - me.x); });
const stopped = new HitStop(), presses = new Presses(); let held0 = 0, thawed = false;
const bind = () => { stopped.clear(); presses.clear(); thawed = false; hud.bind(p, (c) => con.push(c), (x, y) => ren.cam.toWorld(x, y)); ren.cam.x = ren.cam.y = 0; ren.forgetGround(); };
bind();
const save = (id ) => { if (!p.canSave()) { hud.note(g('save.later'), 'bad'); return false; } const ok = writeSave(id, p.c); if (id !== 'auto' || !ok) hud.note(g(ok ? 'save.done' : 'save.failed'), ok ? 'good' : 'bad'); return ok; };
const load = (c ) => { if (!c) { hud.note(g('save.broken'), 'bad'); return; } deputy = null; hud.auto(null); shut(); if (map) { map.destroy(); map = null; hud.onMap(null); hud.unteach(); } p = new Play(c, cap); waypoint = null; bind(); start(); };
const shut = () => { if (sheet) p.resync(); sheet?.close(); sheet = null; last = performance.now(); acc = 0; con.drop(); presses.clear(); };
const open = (name , arg ) => {
if (sheet) { shut(); return; } if (hud.hasCard) return; hud.closeOrders(); sfx('tap');
sheet = openSheet(hud.layer, name, { play: p, lang, close: shut, toast: (t) => hud.note(t), leave: () => { save('auto'); leave(); }, raid: () => { shut(); raid(); }, film: (id) => { film(id); }, ending: (ev) => { late.push({ k: 'camp', ev }); setTimeout(() => { if (sheet) shut(); }, 0); }, storm: (site, auto) => { shut(); if (auto && !map) toMap(); if (auto) autoBattle(() => p.attack(site)); else p.attack(site); }, defend: (site) => { shut(); defend(site); }, breakIn: (id) => { shut(); if (map) toField(false, false); const ok = p.breakIn(id); if (ok) { bind(); sfx('gong'); } else hud.note(g('jail.no'), 'bad'); return true; }, setGoal: (x, y) => { waypoint = { x, y }; }, travel: (x, y) => { waypoint = { x, y }; shut(); if (!p.canLeave()) { hud.note(g('trip.busy'), 'bad'); return; } if (!map) toMap(); const site = (SITES ).find((q) => q.x === x && q.y === y)?.id ?? null; go({ x, y, site, band: null }); }, mute: { on: () => !soundOn(), set: (b) => setSound(!b), music: musicOn, setMusic, volumes, setVolume: (w, v, done) => { setVolume(w, v); if (done && w === 'sound') sfx('hit'); } }, feel: FEEL, save: { slots: () => describe(lang), write: save, load: (id) => load(readSave(id)), exportText: () => exportText(p.c), importText: (s) => { const c = unpack(s.trim()); if (!c) return false; load(c); return true; } } }, arg);
};
const use = () => {
if (p.mode === 'down') { p.giveUp(); return; }
if (p.looking) { p.lookAway(); return; }
if (p.sea.aboard && !map) { const b = p.sea.prize(); if (b) { const go = () => { sfx('gong'); p.sea.board(b); }; if (b.foe) go(); else hud.card(g('sea.robTitle'), g('sea.robBody', { n: b.crew }), [[g('sea.leave'), () => {}], [g('sea.rob'), go]]); return; } const r = p.sea.dive(); if (r.ok) { sfx('coin'); hud.note(g('sea.dived', { s: r.scrap, f: r.fuel }), 'good'); } else hud.note(whyText(r.why), 'bad'); return; }
const me = map ? p.c : p.w.units[0] , port = p.canSave() ? portNear(me.x, me.y) : null; if (port) { open('site', { site: port.site, spot: 'port' }); return; } if (p.sea.near() && p.sea.embark()) return; if (p.canSave() && atBase(p.c)) { open('site', { spot: 'base' }); return; }
if (p.tired()) { const r = p.rest(); if (r.ok && r.ambush && map) toField(true, false); hud.note(g(r.ok ? 'say.camped' : 'say.nocamp'), r.ok ? 'good' : 'bad'); return; } const s = map ? null : p.spot(), sid = s?.site ?? siteHere(); if (sid !== null) open('site', s ? { site: sid, spot: s.k } : { site: sid }); };
let lock = null, auto = null, farT = 0, scopeT = 0;
con.pick = (x, y, tap) => { const [wx, wy] = ren.cam.toWorld(x, y), me = p.w.units[0] , d = (u ) => Math.hypot(u.x - wx, u.y - 0.9 - wy), foe = p.w.units.filter((u) => alive(u) && foes(me, u) && d(u) < (tap ? 2.8 : 1.9)).sort((a, b) => d(a) - d(b))[0]; if (foe) lock = foe.id; else if (!tap) lock = null; return !!foe; };
const target = (now ) => {
const me = p.w.units[0] , u = lock === null ? undefined : p.w.units.find((q) => q.id === lock); if (u && alive(u) && foes(me, u) && Math.hypot(u.x - me.x, u.y - me.y) < 55) return u; lock = null;
if ((!isGun(held(me)) && !hud.bomb) || p.sea.aboard || p.looking) { auto = null; return null; } if (hud.bomb) return p.w.units.filter((q) => alive(q) && foes(me, q) && Math.hypot(q.x - me.x, q.y - me.y) < BOMB).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0] ?? null; if (!auto || now - auto.t > 120 || !alive(auto.u)) { const q = aimAt(p.w, p.sp, me, null) ?? p.w.units.filter((q) => alive(q) && foes(me, q) && Math.hypot(q.x - me.x, q.y - me.y) < Math.min(40, carries(p.w, me).far * 1.8)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; auto = q ? { u: q, t: now } : null; } return auto?.u ?? null;
};
const aimed = (i ) => {
if (hud.bomb && i.cmds.some((c) => c.k === 'attack')) { const t = target(performance.now()), me = p.w.units[0] ; i.cmds = i.cmds.filter((c) => c.k !== 'attack'); if (lock !== null && t && Math.hypot(t.x - me.x, t.y - me.y) > BOMB) { if (performance.now() > farT) { farT = performance.now() + 2500; hud.note(g('say.bombFar', { d: BOMB }), 'bad'); } } else i.cmds.push(t ? { k: 'bomb', on: t.id } : { k: 'bomb' }); return i; }
{ const me = p.w.units[0] ; for (const c of i.cmds) { const no = c.k === 'heal' && me.heal <= 0 && !p.sea.aboard ? (me.medkits === 0 ? 'say.noKit' : me.hp >= me.maxHp ? 'say.wholeHp' : null) : c.k === 'mount' && !hud.near && !p.sea.aboard ? 'say.noHorse' : null; if (no && p.mode !== 'down') hud.note(g(no)); } }
if (lock !== null) for (const c of i.cmds) if (c.k === 'attack' && c.on !== -1) c.on = lock; return i;
};
let map = null, back = true, quiet = 0, foe = null, fled = false, steer = false, wayT = 0, hunted = new Set ();
const toMap = () => {
if (map) return; p.onMap = true; p.endStake(null); if (foe) { p.trek.leave(foe, 120); foe = null; } if ((p.c.flags['opening'] ?? 9) === 4) p.c.flags['opening'] = 5; hud.closeOrders(); con.drop(); p.trek.to(null); quiet = 0; back = true;
hud.unteach(); map = chart({ get c() { return p.c; }, get play() { return p; }, lang, name: (n) => nameIn(lang, n) }, true, (t) => tapped(t)); hud.onMap(map); hud.teach('map', 'hint.map', 9);
};
const toField = (home , land = true) => { if (!map) return; if (p.trek.ferry) { hud.note(g('trip.ferry'), 'bad'); return; } map.destroy(); map = null; p.onMap = false; hud.onMap(null); back = home; fled = false; quiet = 0; if (land) p.land(); ren.cam.x = ren.cam.y = 0; ren.forgetGround(); con.drop(); acc = 0; };
const halt = () => { p.trek.to(null); map?.show(null, null); if (map) p.land(); };
const go = (to ) => { p.trek.to(to); map?.show(to.site, to.site === null && to.band === null ? { x: to.x, y: to.y } : null); };
const waitHere = () => { if (p.trek.waiting) { halt(); return; } p.trek.to(null); p.trek.waiting = true; };
const siteAtMap = (x , y ) => (SITES ).find((q) => span(q.x, q.y, x, y) < q.r + 6)?.id ?? null;
const defend = (site ) => { const c = p.c, foes = besiegers(c, site), n = foes.reduce((k, a) => k + a.men, 0), us = p.company().length + 1, home = p.wall.garrison(site).length; if (!n || hud.hasCard) return; sfx('horn'); const v = { s: nameIn(lang, SITES[site] .name), p: nameIn(lang, FACTIONS[foes[0] .power] .name), n, m: us, g: home, a: us + home };
askHow(g('def.title', v), g('def.body', v), () => { p.defend(site); }, scene([[prop('wall-h'), -48], [prop('gate-shut-h'), 0], [prop('wall-h'), 48], [prop('wall-tower'), 72]], 170, 72), [g('def.no'), () => p.trek.resume()]); };
const tapped = (t ) => {
if (hud.hasCard || sheet || hud.settling) return;
if (t.army !== undefined) { const a = p.c.armies.find((q) => q.id === t.army); if (!a) return; if (a.state === 'rest' && siteAtMap(a.x, a.y) !== null) { const id = siteAtMap(a.x, a.y) ; hud.note(g('army.inside', { p: nameIn(lang, FACTIONS[a.power] .name), s: nameIn(lang, SITES[id] .name) })); go({ x: SITES[id] .x, y: SITES[id] .y, site: id, band: null }); return; } const k = p.c.commanders.find((q) => q.id === a.commander); hud.note(g('army.after', { p: k ? nameIn(lang, k.name) : nameIn(lang, FACTIONS[a.power] .name), n: a.men })); go({ x: a.x, y: a.y, site: null, band: null, army: a.id }); return; }
if (t.band !== null) { const b = p.trek.bands.find((q) => q.id === t.band) ; go({ x: b.x, y: b.y, site: null, band: b.id }); return; }
if (t.site !== null) { if (p.c.realm.camp?.site === t.site && inCamp(p.c)) { open('site', { site: t.site, spot: 'camp' }); return; } if (siteHere() === t.site) { open('site', { site: t.site }); return; } const q = SITES[t.site] ; waypoint = { x: q.x, y: q.y }; go({ x: q.x, y: q.y, site: t.site, band: null }); return; }
if (t.spot) { const q = t.spot, port = portNear(q.x, q.y, 75), wreck = WRECKS.find((w) => span(w.x, w.y, q.x, q.y) < 60), isle = ISLES.find((w) => span(w.x, w.y, q.x, q.y) < w.r + 45), at = port ? quay(port) : wreck ?? (isle ? { x: isle.x, y: isle.y } : q); if ((isle || isSea(at.x, at.y)) && !p.c.realm.ship) { hud.note(g('trip.sea'), 'bad'); return; } waypoint = null; go({ x: at.x, y: at.y, site: null, band: null }); }
};
const faces = (l , q ) => scene([...l.map((u, i) => [person(u, 'right', 'walk1'), -26 - i * 12] ), ...q.map((u, i) => [person(u, 'front', 'walk1'), 26 + i * 12] )], 150, 44);
const men = (side , n , weapon ) => Array.from({ length: Math.min(4, n) }, (_, i) => ({ side, cls: i ? 'fighter' : 'shieldman', weapon, variant: i * 3, mine: false, rank: 1 })), ours = () => [{ side: 'you', cls: 'none', weapon: 'machete', variant: 0, mine: false, dress: p.c.hero.look }, ...men('militia', p.c.band.length, 'rebar-spear').slice(0, 3)];
let deputy = null, autoT = 0;
const autoBattle = (begin ) => { begin(); if (!map) return; if (p.canPlan()) p.lineUp(); deputy = new Deputy(p); autoT = 0; sfx('gong'); hud.auto(() => { if (!deputy || deputy.done) return; late.push(...deputy.notes.filter((q) => q.k !== 'fightStart' && q.k !== 'arrive')); deputy = null; hud.auto(null); toField(true, false); }); };
const autoFrame = (dt ) => {
const d = deputy ; autoT += dt; d.run(7, 2 + Math.floor(autoT * autoT * 1.2)); const w = p.w, [ra, rb] = p.waiting(), n = (side ) => w.units.reduce((k, u) => k + (u.side === side && alive(u) && u.mind !== 'flee' ? 1 : 0), 0); if (!d.done) hud.autoNow(n(0) + ra, n(1) + rb, d.secs);
if (!d.done || autoT < 0.9) return; const lost = d.notes.some((q) => q.k === 'captured' || q.k === 'carried'); deputy = null; p.onMap = true; hud.auto(null); if (lost) bind(); p.trek.to(null); triumph(d.notes); late.push(...d.notes.filter((q) => q.k !== 'fightStart' && q.k !== 'arrive')); saveT = 0; wantSave = true;
};
const drawnUp = () => { const go = () => { sfx('gong'); }; if (p.canPlan()) { sfx('horn', 0.6); openPlan(hud.layer, p, lang, go); } else go(); };
const askHow = (title , body , begin , pic , no = null) => hud.card(title, body, [[g('met.lead'), () => { toField(true, false); begin(); drawnUp(); }], [g('met.auto'), () => autoBattle(begin)], ...(no ? [no] : [])], pic);
const fight = (power , n , b , formed = true) => { foe = b; toField(true, false); p.faceBand(power, n); if (formed) drawnUp(); else sfx('gong'); };
const met = (m ) => {
const c = p.c, us = p.company().length + p.friends().length + 1, odds = (n ) => { const k = p.trek.strength() / Math.max(1, n); const h = p.trek.hurt(); return g(k > 1.6 ? 'odds.good' : k > 0.85 ? 'odds.even' : 'odds.bad') + (h ? `${lang === 'en' ? ' ' : ''}${g('odds.hurt', { n: h })}` : ''); };
if (m.k === 'arrive') { p.trek.to(null); waypoint = null; const o = c.sites[m.site] .owner; if (o === YOU || !hostile(c, o)) open('site', { site: m.site }); else raid(); return; }
if (m.k === 'pier') {
const own = p.trek.shipHere(), cost = p.trek.fare(), v = { n: cost, m: us, c: c.hero.chits }; hud.card(g('pier.title', { s: nameIn(lang, SITES[m.site] .name) }), g(own ? 'pier.own' : 'pier.body', v), [...(own ? [[g('pier.sail'), () => { sfx('horn'); p.trek.setSail(); hud.teach('sail', 'hint.sailMap', 9); }] ] : []), [g('pier.pay', v), () => { const ok = p.trek.payFare(); sfx(ok ? 'coin' : 'tap'); if (!ok) hud.note(g('road.poor'), 'bad'); }], [g('pier.no'), () => halt()]], shipPic(own ? c.realm.ship .kind : 'barge', own ? '#ff9a2e' : '#c98f4a')); return;
}
if (m.k === 'battle') { p.land(); say({ k: 'askBattle', id: c.battle .id }); return; }
if (m.k === 'isle') { const held = isleHeld(c, m.id), v = { s: nameIn(lang, ISLES[m.id] .name), m: Math.min(us, p.sea.men() + 1) }; if (held) hud.card(v.s, g('isle.held', v), [[g('met.lead'), () => { toField(true, false); p.landIsle(); sfx('gong'); }], [g('met.auto'), () => autoBattle(() => p.landIsle())], [g('pier.no'), () => {}]], faces(ours(), men('raiders', 4, 'machete'))); else hud.card(v.s, g('isle.empty', v), [[g('isle.walk'), () => { toField(false, false); p.landIsle(); }], [g('pier.no'), () => {}]]); return; }
if (m.k === 'wreck') { p.land(); const r = p.sea.dive(); if (r.ok) { sfx('coin'); hud.note(g('sea.dived', { s: r.scrap, f: r.fuel }), 'good'); wantSave = true; } else hud.note(whyText(r.why), 'bad'); return; }
p.land(); if (m.k === 'spot') { const q = p.canSave() && !p.sea.aboard ? portNear(c.x, c.y) : null; if (q) open('site', { site: q.site, spot: 'port' }); return; } if (m.k === 'job') { const k = c.job .kind; if (k === 'storm') { toField(true, false); p.startJob(); return; } askHow(g('met.jobTitle'), g('met.jobBody', { m: us }), () => p.startJob(), faces(ours(), men('raiders', 4, 'machete')), [g('met.later'), () => {}]); return; }
if (m.k === 'defend') { p.land(); defend(m.site); return; }
if (m.k === 'edge') { hud.card(g('edge.title', { s: nameIn(lang, SITES[m.site] .name) }), g('edge.body', { n: daysThere(c) }), [[g('edge.stay'), () => {}], ...(c.officers.some((o) => canKeep(c, o).ok) ? [[g('edge.officer'), () => open('site', { site: m.site, spot: 'camp' })] ] : []), [g('edge.go'), () => { strike(c); p.trek.resume(); wantSave = true; }]]); return; }
if (m.k === 'relief') { const S = nameIn(lang, SITES[m.site] .name), v = { p: nameIn(lang, FACTIONS[m.power] .name), s: S, n: m.n, m: us }; sfx('horn'); p.land(); askHow(g(m.out ? 'relief.sally' : 'relief.title', v), `${g('met.sides', v)} ${odds(m.n)}`, () => p.faceBand(m.power, m.n), faces(ours(), men(FACTIONS[m.power] .id, m.n, 'scrap-rifle')), [g('relief.no'), () => { strike(c); hud.note(g('relief.left', v), 'bad'); wantSave = true; }]); return; }
if (m.k === 'lord') { const a = c.armies.find((q) => q.id === m.id), k = c.commanders.find((q) => q.id === a?.commander), v = { p: k ? nameIn(lang, k.name) : nameIn(lang, FACTIONS[m.power] .name), f: nameIn(lang, FACTIONS[m.power] .name), n: m.n, m: us }; const go = (begin ) => () => { if (liege(c) === m.power) { hud.note(g('army.liege'), 'bad'); return; } const d = declareWar(c, m.power); if (!d.ok) { hud.note(whyText(d.why), 'bad'); return; } for (const ev of d.evs) say({ k: 'camp', ev }); begin(); };
hud.card(g('met.army', { p: v.p, n: m.n }), `${g('army.friend', v)} ${odds(m.n)}`, [[g('sea.leave'), () => {}], [g('army.attack'), go(() => { toField(true, false); p.faceArmy(m.id); drawnUp(); })], [g('met.auto'), go(() => autoBattle(() => p.faceArmy(m.id)))]], faces(ours(), men(FACTIONS[m.power] .id, m.n, 'scrap-rifle'))); return; }
if (m.k === 'army') { const v = { p: nameIn(lang, FACTIONS[m.power] .name), n: m.n, m: us }; sfx('horn'); hud.card(g('met.army', v), `${g('met.sides', v)} ${odds(m.n)}`, [[g('met.fight'), () => { toField(true, false); p.faceArmy(m.id); drawnUp(); }], [g('met.auto'), () => autoBattle(() => p.faceArmy(m.id))], [g('met.slip', { p: Math.round(p.trek.odds({ n: m.n }, 4.4) * 100) }), () => { if (p.trek.slipArmy(m.id, m.n)) hud.note(g('met.away'), 'good'); else { hud.note(g('met.caught'), 'bad'); toField(true, false); p.faceArmy(m.id); } }]], faces(ours(), men(FACTIONS[m.power] .id, m.n, 'scrap-rifle'))); return; }
if (m.k === 'van') { const q = c.realm.caravans.find((k) => k.id === m.id); if (!q) return; const n = raidersAt(c, q), alone = g('van.alone', { p: Math.round(standAlone(c, q) * 100) }), pic = faces(ours(), men('raiders', 4, 'machete')), off = [g('van.leave'), () => { p.leaveVan(q.id); p.trek.resume(); }]; if (q.sea) hud.card(g('van.saveTitle'), `${g('van.seaBody', { n, m: p.sea.men() + 1 })} ${alone}`, [[g('met.guns'), () => { toField(true, false); p.saveVan(m.id); sfx('gong'); }], [g('met.auto'), () => autoBattle(() => p.saveVan(m.id, true))], off], pic); else askHow(g('van.saveTitle'), `${g('van.saveBody', { n, m: us, g: q.guards })} ${alone}`, () => p.saveVan(m.id), pic, off); return; }
if (m.k === 'lost') { askHow(g('lost.title'), `${g('lost.body', { n: m.n })} ${odds(m.n)}`, () => { p.faceBand(RAIDERS, m.n); p.stake = { k: 'lost' }; }, faces(ours(), men('raiders', 4, 'machete')), [g('met.later'), () => p.trek.resume()]); return; }
const b = m.band, sea = b.kind === 'pirates' || b.kind === 'warship', name = b.kind === 'pirates' ? g('met.pirates') : b.kind === 'raiders' ? g('met.raiders') : b.kind === 'marshals' ? g('met.marshals') : nameIn(lang, FACTIONS[b.power]?.name ?? { en: '', zh: '' }), v = { p: name, n: b.n, m: us };
if (b.kind === 'trader') { p.trek.leave(b); p.trek.resume(); say({ k: 'trader' }); return; }
if (b.kind === 'freight') {
const to = nameIn(lang, SITES[b.site ?? 0] .name), go = (begin ) => () => { p.trek.robFreight(b); foe = b; const stake = p.stake; begin(); p.stake = stake; }, face = () => p.faceBand(b.power, b.n);
hud.card(g('freight.title', v), `${g(hostile(c, b.power) ? 'freight.foe' : 'freight.friend', { ...v, s: to })} ${odds(b.n)}`, [[g('sea.leave'), () => { p.trek.leave(b); p.trek.resume(); }], [g('freight.rob'), go(() => { toField(true, false); face(); drawnUp(); })], [g('freight.auto'), go(() => autoBattle(face))]], scene([[vehicle('truck', 'right', 0, true, false), 24], ...men(FACTIONS[b.power] .id, 3, 'scrap-rifle').map((u, i) => [person(u, 'right', 'walk1'), -14 - i * 13] )], 150, 44)); return;
}
if (b.kind === 'barge') { p.trek.leave(b, 200); hud.card(g('sea.robTitle'), g('sea.robBody', { n: b.n }), [[g('sea.leave'), () => p.trek.resume()], [g('sea.rob'), () => { p.trek.rob(b); toField(true, false); p.faceBoat(b, true); foe = b; sfx('gong'); }], [g('freight.auto'), () => { p.trek.rob(b); foe = b; autoBattle(() => p.faceBoat(b, true)); }]]); return; }
if (!p.trek.foe(b)) { p.trek.leave(b); p.trek.resume(); hud.note(g('road.pass', v)); return; }
sfx('horn'); const run = [g('met.slip', { p: Math.round(p.trek.slipOdds(b) * 100) }), () => { if (p.trek.slip(b)) { hud.note(g('met.away'), 'good'); p.trek.resume(); } else { hud.note(g('met.caught'), 'bad'); meet(false); } }], meet = (formed = true) => { if (!sea) { fight(b.power, b.n, b, formed); return; } foe = b; toField(true, false); p.faceBoat(b, false); sfx('gong'); hud.teach('sail', 'hint.sail', 10); };
hud.card(g('met.band', v), `${g('met.sides', v)} ${odds(b.n)}`, [[g(sea ? 'met.guns' : 'met.fight'), () => meet()], [g('met.auto'), () => { foe = b; autoBattle(() => (sea ? p.faceBoat(b, true) : p.faceBand(b.power, b.n))); }], ...(b.kind === 'raiders' || b.kind === 'pirates' ? [[g('met.toll', { n: p.trek.toll(b) }), () => { const ok = p.trek.pay(b); if (ok) p.trek.resume(); sfx(ok ? 'coin' : 'tap'); hud.note(g(ok ? 'met.paid' : 'road.poor'), ok ? 'good' : 'bad'); if (!ok) met(m); }] ] : []), ...(b.kind === 'marshals' ? [[g('met.fine', { n: POLITICS.fine * stars(c, b.power) }), () => { if (payFine(c, b.power).ok) { p.trek.gone(b); p.trek.resume(); hud.note(g('met.clean'), 'good'); } else { hud.note(g('road.poor'), 'bad'); met(m); } }] ] : []), run], faces(ours(), men(b.kind === 'raiders' || sea ? 'raiders' : b.kind === 'marshals' ? 'marshals' : FACTIONS[b.power] .id, b.n, b.kind === 'raiders' || sea ? 'machete' : 'scrap-rifle')));
};
const mapFrame = (dt , stop ) => {
if (!stop) {
con.gun = false; const i = con.take(); if (i.cmds.some((q) => q.k === 'attack' && q.move !== 'heavy')) waitHere();
if (Math.hypot(i.mx, i.my) > 0.2) { steer = true; const c = p.c, a = Math.atan2(i.my, i.mx); p.trek.to({ x: c.x + Math.cos(a) * 60, y: c.y + Math.sin(a) * 60, site: null, band: null, free: true }); map .home(); } else if (steer) { steer = false; halt(); const at = siteHere(); if (at !== null) met({ k: 'arrive', site: at }); }
if (p.trek.moving || p.trek.pending) { const r = p.march(dt); late.push(...r.notes); for (const b of p.trek.bands) if (b.mind === 'hunt' && !hunted.has(b.id)) { hunted.add(b.id); if (p.trek.sees(b)) { sfx('horn', 0.6); hud.note(g('met.hunt', { p: b.kind === 'pirates' ? g('met.pirates') : b.kind === 'marshals' ? g('met.marshals') : b.kind === 'warship' || b.kind === 'patrol' ? nameIn(lang, FACTIONS[b.power] .name) : g('met.raiders'), n: b.n }), 'bad'); } } else if (b.mind !== 'hunt') hunted.delete(b.id); if (p.trek.cold) { p.trek.cold = false; hud.note(g('met.cold'), 'bad'); } if (r.met) met(r.met); }
} else con.drop();
if (map && (wayT += dt) > 0.5) { wayT = 0; const t = p.trek.goal; if (!t || t.band !== null || steer) map.show(null, null); else if (p.trek.moving) map.show(t.site, t.site === null ? { x: t.x, y: t.y } : null); }
map?.draw();
};
let tank = { low: false, dry: false, cans: 0, bikes: false };
const petrol = () => {
const c = p.c, most = tankMost(c), left = tankLeft(c), cans = c.hero.goods['fuel'] ?? 0, now = { low: most > 0 && rangeLeft(c) < most * MARCH.tank * FUEL.low, dry: most > 0 && left <= 0 && !cans, cans, bikes: !!c.flags['bikesDry'] };
if (now.dry && !tank.dry) hud.note(g('say.tankDry'), 'bad'); else if (now.low && !tank.low && !now.dry) hud.note(g('say.tankLow', { m: Math.round(rangeLeft(c) / 100) * 100 }), 'bad'); else if (most > 0 && cans === tank.cans - 1 && left > (FUEL.metres * 0.8) && !sheet) hud.note(g('say.tankCan', { n: cans }));
if (now.bikes && !tank.bikes) hud.note(g('say.bikesDry'), 'bad'); tank = now;
};
const siteHere = () => { const me = map ? p.c : p.w.units[0] , s = (SITES ).find((t) => Math.hypot(t.x - me.x, t.y - me.y) < t.r); return s && !(map && p.trek.moving) && p.canSave() ? s.id : null; };
const raid = () => {
const t = p.target(); if (t === null || hud.hasCard) return; if (p.c.realm.camp?.site === t) { p.outside(t); open('site', { site: t, spot: 'camp' }); return; } const s = SITES[t] , st = p.c.sites[t] , peace = p.canAttack(t) === 'peace';
hud.card(g('raid.title', { s: nameIn(lang, s.name) }), g(peace ? 'raid.peace' : 'raid.body', { n: st.troops, m: p.company().length + p.aid(st.owner).length, p: nameIn(lang, FACTIONS[st.owner]?.name ?? { en: '', zh: '' }) }) + (p.behind(t) ? `\n${p.behind(t) < 0 ? g('raid.endless') : g('raid.behind', { n: p.behind(t) })}` : '') + (helpAt(p.c, t) ? `\n${g('raid.help', { n: helpAt(p.c, t) })}` : ''), [[g('raid.go'), () => { p.attack(t); sfx('gong'); }], ...(map ? [[g('met.auto'), () => autoBattle(() => p.attack(t))] ] : []), ...(walled(t) ? [[g('raid.camp'), () => { const can = canPitch(p.c, t); if (!can.ok) { hud.note(whyText(can.why), 'bad'); return; } if (st.owner < 18 && !p.c.declared[st.owner]) { const d = declareWar(p.c, st.owner); if (d.ok) for (const ev of d.evs) say({ k: 'camp', ev }); } p.pitchAt(t); hud.note(g('raid.camped'), 'good'); open('site', { site: t, spot: 'camp' }); }] ] : []), [g('raid.no'), () => {}]], scene([[prop('wall-h'), -48], [prop('gate-open-h'), 0], [prop('wall-h'), 48], [prop('wall-tower'), 72]], 170, 72));
};
const distant = (e ) => { const c = p.c, mine = (o ) => o === YOU || o === c.pledged || o === c.enlisted?.power, here = c.sites[(closestSite(c.x, c.y) ?? SITES[LASTWELL] ).id] .owner, near = (o ) => mine(o) || o === here; return e.k === 'war' || e.k === 'peace' || e.k === 'ally' ? !near(e.a) && !near(e.b) : e.k === 'fell' ? !mine(e.by) && !mine(e.from) && Math.hypot(SITES[e.site] .x - c.x, SITES[e.site] .y - c.y) > 700 : e.k === 'retaken' ? !mine(e.by) && Math.hypot(SITES[e.site] .x - c.x, SITES[e.site] .y - c.y) > 700 : false; };
const film = (id ) => { sfx('taken'); victory(75); showFilm(hud.layer, p.c, id, (how) => { victory(0); if (how === 'home') { shut(); save('auto'); leave(); } }, lessMotion()); };
const say = (n ) => {
if (n.k === 'camp' && n.ev.k === 'ending' && n.ev.id === 'legion' && p.c.won) { hud.note(noteText(n, p, lang)?.text ?? '', 'good'); return; }
if (n.k === 'camp' && (n.ev.k === 'won' || n.ev.k === 'ending')) { wantSave = true; film(n.ev.k === 'won' ? overlordFilm(p.c) : n.ev.id); return; }
if (n.k === 'fightStart') { sfx('gong', 0.6); return; }
if (n.k === 'camp' && n.ev.k === 'caravan' && n.ev.what === 'help' && !p.inFight) {
const v = p.c.realm.caravans.find((q) => q.id === (n.ev ).id); if (!v || v.raid === null) return; const far0 = Math.round(span(p.c.x, p.c.y, v.x, v.y)), can = !v.sea || p.c.realm.ship !== null; sfx('horn');
hud.card(g('van.helpTitle'), g('van.helpBody', { w: g(v.sea ? 'met.pirates' : 'met.raiders'), s: nameIn(lang, SITES[v.to] .name), n: n.ev.n, m: far0, t: g(!can ? 'van.noShip' : far0 < v.raid * p.trek.speed() * 0.85 ? 'van.inTime' : 'van.late'), p: Math.round(standAlone(p.c, v) * 100) }), [...(map && can ? [[g('van.ride'), () => { p.trek.to({ x: v.x, y: v.y, site: null, band: null }); }] ] : []), [g('van.trust'), () => p.trek.resume()]], scene([[v.sea ? ship('barge', 'right', 0, '#ff9a2e', false) : vehicle('truck', 'right', 0, false, false), 20], ...men('raiders', 3, 'machete').map((u, i) => [person(u, 'right', 'strike1'), -16 - i * 13] )], 150, 44)); return;
}
if (n.k === 'defend') { if (p.mode === 'roam') defend(n.site); return; }
if (n.k === 'stage') { stageNote(n.n); return; }
if (n.k === 'nag') { hud.note(g('say.nag'), 'good'); return; }
if (n.k === 'meet') { const id = n.id , b = (i ) => [g(`meet.${id}.${i}`), () => { if (!canChoose(p.c, id, i)) { hud.note(g('road.poor'), 'bad'); return; } const { bad, got } = p.answer(id, i); sfx(bad ? 'hit' : 'coin'); hud.note(`${g(bad ? 'meet.bad' : 'meet.good')} ${gotText(got, p, lang)}`, bad ? 'bad' : 'good'); wantSave = true; }]; hud.card(g(`meet.${id}`), `${g(`meet.${id}.body`)}\n${g('meet.purse', { c: p.c.hero.chits })}`, [b(1), b(0)]); return; }
if (n.k === 'sea' && (n.what === 'pirates' || n.what === 'patrol')) sfx('horn'); if (n.k === 'duel') wantSave = true;
if (n.k === 'ward') { hud.note(g(n.kind === 'truck' ? 'say.truckLost' : 'say.captiveLost'), 'bad'); return; }
if (n.k === 'sacked') { sfx('coin'); hud.note(g('say.sacked', { s: nameIn(lang, SITES[n.site] .name), n: n.chits }), 'good'); wantSave = true; return; }
if (n.k === 'trader') { const buy = (w ) => [g(`road.${w}`, { n: ROAD[w] }), () => { const ok = p.dealOnRoad(w); sfx(ok ? 'coin' : 'tap'); hud.note(g(ok ? 'road.done' : 'road.poor'), ok ? 'good' : 'bad'); say(n); }]; hud.card(g('road.title'), g('road.body', { c: p.c.hero.chits }), [[g('road.go'), () => {}], buy('medkit'), buy('bomb'), ...(p.w.horses.some((h) => h.kind) ? [buy('fuel')] : []), [g('road.rob'), () => hud.card(g('road.robQ'), g('road.robBody'), [[g('sea.leave'), () => {}], [g('road.robOk'), () => { p.dealOnRoad('rob'); hud.note(g('road.robbed'), 'bad'); { const b = p.trek.bands.find((q) => q.kind === 'trader' && Math.hypot(q.x - p.c.x, q.y - p.c.y) < 60); if (b) p.trek.gone(b); } }]])]], scene([[vehicle('truck', 'right', 0, false, false), 18], [person({ side: 'townsfolk', cls: 'rookie', weapon: null, variant: 2, mine: false }, 'front', 'walk1'), -34]], 130, 46)); return; }
if (n.k === 'plight') { hud.card(g('plight.title'), g('plight.body', { n: 3 + Math.floor(p.c.band.length / 8) }), [[g('plight.go'), () => { toField(true, false); p.rescue(); sfx('gong'); }], ...(map ? [[g('met.auto'), () => autoBattle(() => p.rescue())] ] : []), [g('plight.no'), () => {}]], faces(men('townsfolk', 2, 'machete'), men('raiders', 3, 'machete'))); return; }
if (n.k === 'patrol' && map && n.how !== 'pass') toField(true, false);
if (n.k === 'patrol') { const v = { p: nameIn(lang, FACTIONS[n.power] .name), n: n.n }; hud.note(g(`road.${n.how}`, v), n.how === 'pass' ? undefined : 'bad'); return; }
if (n.k === 'trouble') { hud.note(g('road.trouble')); return; } if (n.k === 'thanks') { hud.note(g('road.thanks', { n: n.n }), 'good'); return; } if (n.k === 'fear') { hud.note(g('road.fear'), 'good'); return; }
if (n.k === 'favour') { hud.note(g('road.favour', { p: nameIn(lang, COMPANIONS[n.who] .name) }), 'good'); return; }
if (n.k === 'gaveUp') { sfx('taken'); hud.card(g('gave.title'), g('gave.body', { s: nameIn(lang, SITES[n.site] .name) }), [[g('card.ok'), () => {}]]); wantSave = true; return; }
if (n.k === 'camp' && distant(n.ev)) return;
if (n.k === 'camp' && n.ev.k === 'ask') { const t = noteText(n, p, lang); if (t?.card && p.c.realm.ask) { sfx('horn'); hud.card(t.card.title, t.card.body, [[g('ask.yes'), () => { const r = answer(p.c, true); if (r.ok) { sfx('level'); for (const ev of r.evs) say({ k: 'camp', ev }); wantSave = true; } }], [g('ask.no'), () => { answer(p.c, false); }]]); } return; }
if (n.k === 'camp' && n.ev.k === 'errand') { const j = p.c.offer; if (!j || p.inFight) return; const kind = j.kind , v = { s: nameIn(lang, SITES[j.to] .name), n: j.count }; sfx('horn'); hud.card(g('err.title', { p: nameIn(lang, FACTIONS[liege(p.c) ?? 0] .name) }), `${g(`job.${kind}`, v)}\n${g(`err.${kind}`, v)}\n${g('err.pay', { c: j.pay, d: ERRAND.days })}`, [[g('err.yes'), () => { if (answerErrand(p.c, true).ok) { sfx('level'); waypoint = null; wantSave = true; } }], [g('err.no'), () => { answerErrand(p.c, false); }]]); return; }
if (n.k === 'fiefOffer') { const v = { p: nameIn(lang, FACTIONS[n.power] .name), s: nameIn(lang, SITES[n.site] .name) }; sfx('horn'); hud.card(g('fief.title', v), g('fief.body', v), [[g('fief.yes'), () => { const at = p.acceptFief(n.power); if (at !== null) { sfx('level'); hud.note(g('offer.done', v), 'good'); wantSave = true; } else hud.note(g('fief.late'), 'bad'); }], [g('offer.no'), () => {}]]); return; }
if (n.k === 'offer') { const v = { p: nameIn(lang, FACTIONS[n.power] .name), n: ROAD.welcome }; hud.card(g('offer.title', v), g('offer.body', v), [[g('offer.yes'), () => { if (p.acceptOffer(n.power)) { sfx('level'); hud.note(g('offer.done', v), 'good'); wantSave = true; } }], [g('offer.no'), () => {}]]); return; }
if (n.k === 'ambush') { hud.note(g('say.ambush', { n: n.n }), 'bad'); return; }
if (n.k === 'askBattle') { const b = p.c.battle; if (!b) return; const na = nameIn(lang, FACTIONS[b.a] .name), nb = nameIn(lang, FACTIONS[b.b] .name); hud.card(nameIn(lang, b.name), g('battle.ask', { a: na, m: b.menA, b: nb, n: b.menB }), [...([0, 1] ).filter((i) => { const foe1 = i ? b.a : b.b; return liege(p.c) !== foe1 && !p.c.sworn[foe1]; }).map((i) => [g('battle.side', { p: i ? nb : na }), () => join(i)]), [g('battle.watch'), () => { p.watchBattle(); }], [g('battle.pass'), () => { if (map) p.trek.resume(); }]], faces(men(FACTIONS[b.a] .id, 4, 'scrap-rifle'), men(FACTIONS[b.b] .id, 4, 'scrap-rifle'))); return; }
if (foe && n.k === 'sea' && (n.what === 'sank' || n.what === 'boarded')) { p.trek.gone(foe); foe = null; }
if (n.k === 'spoils') { back = true; fled = !n.won; } if (n.k === 'horseDead') { hud.note(g('say.horseDead'), 'bad'); return; }
if (foe && (n.k === 'spoils' || n.k === 'carried' || n.k === 'captured')) { if (n.k === 'spoils' && n.won) p.trek.gone(foe); else p.trek.leave(foe, 240); foe = null; }
if (n.k === 'spoils' || n.k === 'taken' || n.k === 'captured') { sfx(n.k === 'taken' ? 'taken' : n.k === 'captured' ? 'down' : 'coin'); wantSave = true; }
if (n.k === 'camp' && (n.ev.k === 'level' || n.ev.k === 'renown' || n.ev.k === 'title')) sfx('level'); if (n.k === 'arrive') wantSave = true;
if (n.k === 'spoils' && n.more) { hud.note(g('say.wave', { n: n.more }), 'good'); return; }
const t = noteText(n, p, lang); if (!t) return;
if (n.k === 'captured' && t.card) { const odds = p.escapeOdds() ?? 0; hud.card(t.card.title, `${t.card.body}\n${g('cell.body')}`, [[g('cell.wait'), () => {}], [g('cell.try', { p: Math.round(odds * 100) }), () => { const r = p.breakOut(); sfx(r.ok ? 'taken' : 'down'); hud.card(g(r.ok ? 'cell.out' : 'cell.caught'), g(r.ok ? 'cell.outBody' : 'cell.caughtBody', { c: r.chits, m: r.men }), [[g('card.ok'), () => {}]]); wantSave = true; }]]); return; }
if (t.card) hud.card(t.card.title, t.card.body, [[g('card.ok'), () => {}], ...(n.k === 'spoils' && n.won && n.s.prisoners.length && p.c.hero.renownLevel > 0 && p.c.band.length < bandLimit(p.c) ? [[g('card.take', { n: n.s.prisoners.length }), () => { const k = p.takeIn(n.s); hud.note(g(k ? 'say.took' : 'say.noroom', { n: k }), k ? 'good' : 'bad'); }] ] : []), ...(n.k === 'spoils' && n.won && p.c.band.length ? [[g('card.army'), () => open('army')] ] : [])]); else hud.note(t.text, t.tone);
};
const join = (side ) => { if (map) { askHow(nameIn(lang, p.c.battle .name), g('met.how'), () => p.joinBattle(side), null); return; } p.joinBattle(side); drawnUp(); };
let fought = false, petrolT = 0;
const lesson = (on ) => {
if (on === fought) return; fought = on; if (!on || p.w.siege || p.sea.aboard || (p.c.flags['opening'] ?? 9) < 4) return;
if (p.c.band.length && !hud.knows('orders')) hud.teach('orders', 'hint.orders', 9); else if (!hud.knows('heavy')) hud.teach('heavy', 'hint.heavy'); else hud.teach('pick', 'hint.pick');
};
const stageNote = (n ) => { if (n === 1) hud.teach('ride', 'hint.ride'); if (n === 2) hud.teach('attack', 'hint.attack', 8); if (n === 3) hud.note(g('say.pump'), 'bad'); if (n === 4) hud.card(g('open.title'), g('open.body'), [[g('open.go'), () => { toMap(); if (siteHere() !== LASTWELL) go({ x: SITES[LASTWELL] .x, y: SITES[LASTWELL] .y, site: LASTWELL, band: null }); }]]); };
const gx = () => p.w.units[0] ;
const goalNow = () => {
const c = p.c, me = map ? { ...p.w.units[0] , x: c.x, y: c.y } : p.w.units[0] , st = c.flags['opening'] ?? 9, home = SITES[LASTWELL] , foe = p.w.units.filter((u) => u.side === 1 && alive(u) && u.mind !== 'flee').sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0];
if (map && p.trek.ferry) return { text: g('goal.ferry'), at: waypoint }; if (st === 0) return { text: g('goal.mount'), at: p.w.horses[0] ?? null }; if (st === 1) return { text: g('goal.ride'), at: { x: home.x, y: home.y + START.gate.y } }; if (st === 2) return { text: g('goal.raiders'), at: foe ?? null }; if (st === 3) return { text: g('goal.pump'), at: { x: home.x + START.pump.x, y: home.y + START.pump.y } };
if (p.mode === 'siege' && p.wall.on && p.w.siege) { const s = p.w.siege, up = s.gates.length > 0 && s.gates.every((q) => q.hp > 0); return { text: g(up ? 'goal.keepGate' : 'goal.keepCore'), at: up ? null : s.core }; }
if (p.mode === 'siege' && p.w.siege) { const s = p.w.siege, gate = s.gates.filter((q) => q.hp > 0).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; return s.gates.length && s.gates.every((q) => q.hp > 0) ? { text: g('goal.gate'), at: gate ?? null } : s.cut ? { text: g('goal.flag'), at: p.w.units.filter((u) => u.side === 1 && alive(u) && !u.wall && u.mind !== 'flee' && Math.hypot(u.x - s.core.x, u.y - s.core.y) <= s.r).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0] ?? s.flag } : { text: g('goal.core'), at: s.core }; }
if (p.mode === 'down') { const t = p.downLeft(); return { text: p.outcome === 'captured' ? g('goal.dark') : t === null ? g('goal.over') : t > 10 ? g('goal.fell') : g('goal.down', { t: Math.ceil(t) }), at: null }; }
if (p.sea.aboard && p.mode === 'roam') { const b = p.sea.boats.filter((q) => q.foe).sort((x, y) => Math.hypot(x.x - me.x, x.y - me.y) - Math.hypot(y.x - me.x, y.y - me.y))[0]; if (b) return { text: g('goal.boat', { d: Math.round(Math.hypot(b.x - me.x, b.y - me.y)), h: Math.max(0, Math.round(c.realm.ship .hp)) }), at: b }; if (!waypoint && c.job?.kind === 'pirates' && c.job.step === 0) return { text: g('goal.pirates', { n: c.job.count }), at: { x: c.job.x, y: c.job.y } }; if (!waypoint) return { text: g('goal.sea', { h: Math.max(0, Math.round(c.realm.ship .hp)) }), at: null }; }
if (p.mode === 'battle' && me.side === 2) return { text: g('goal.watch'), at: null };
if (p.inFight) return { text: g('goal.fight'), at: null };
if (waypoint) { if (Math.hypot(waypoint.x - me.x, waypoint.y - me.y) < 12) waypoint = null; else { const q = SITES.find((s) => s.x === waypoint .x && s.y === waypoint .y), d = Math.round(Math.hypot(waypoint.x - me.x, waypoint.y - me.y)); return { text: q ? g('goal.to', { s: nameIn(lang, q.name), d }) : g('goal.way', { d }), at: waypoint }; } }
if (c.job) { const j = c.job, back = j.step === 1, to = back ? SITES[j.kind === 'convoy' ? j.to : j.from] : { x: j.x, y: j.y }; return { text: g(back && j.kind !== 'convoy' ? 'goal.back' : `job.${j.kind}`, { s: nameIn(lang, SITES[back && j.kind !== 'convoy' ? j.from : j.to] .name), n: j.count }), at: { x: to.x, y: to.y } }; }
if (c.battle && c.band.length >= 6 && Math.hypot(c.battle.x - me.x, c.battle.y - me.y) / 11 < c.battle.startsIn + 20) return { text: g('goal.battle', { s: Math.max(0, Math.round(c.battle.startsIn)), d: Math.round(Math.hypot(c.battle.x - me.x, c.battle.y - me.y)) }), at: { x: c.battle.x, y: c.battle.y } };
return { text: g(c.hero.points > 0 ? 'goal.skill' : c.band.length < 8 ? 'goal.recruit' : c.hero.renownLevel < 1 ? 'goal.work' : !c.sites.some((s) => s.owner === YOU) && c.pledged === null ? 'goal.land' : 'goal.rule'), at: null };
};
const ear = () => p.heart() ?? p.watched() ?? p.w.units[0] ;
const stands = (side ) => p.w.units.reduce((k, u) => k + (u.side === side && alive(u) && u.mind !== 'flee' ? 1 : 0), 0);
const throats = () => { const n = stands(0); return n < 3 ? 0 : Math.min(1, 0.4 + n / 50); };
let most = 0, ridersT = 0;
const mood = () => {
const w = p.w, u = w.units[0] , o = ear(), fights = p.inFight || p.mode === 'battle' || p.mode === 'siege', [ra, rb] = p.waiting(), ours = stands(0) + ra, foes = stands(1) + rb;
if (!fights) { most = 0; return 0; } most = Math.max(most, ours); return p.looking ? 0.35 : heat({ hp: Math.max(0, u.hp / u.maxHp), ours, foes, most });
};
const triumph = (ns ) => { if (ns.some((n) => n.k === 'spoils' && n.won)) { dipMusic(1.5); sfx('win', throats()); } };
const hear = (evs ) => {
const me = p.w.units[0] , o = ear(), at = (e ) => ({ at: [e.x - o.x, e.y - o.y] }), own = (e ) => ({ at: [(e.x - o.x) * 0.3, (e.y - o.y) * 0.3] , mine: true });
const who = (id ) => p.w.units.find((u) => u.id === id), gun = (u ) => (u && u.arms.length ? Math.min(1, (held(u).damage * held(u).pellets) / 75) : 0.6);
for (const e of evs) switch (e.k) {
case 'swing': { if (e.id === me.id) sfx('swing', 1, { mine: true }); else { const u = who(e.id); if (u) sfx('swing', 0.6, at(u)); } break; } case 'hit': { const mine = e.by === me.id || e.id === me.id; sfx(e.charge || e.crit ? 'big' : 'hit', mine ? 1 : 0.6, mine ? own(e) : at(e)); break; }
case 'block': sfx('block', e.id === me.id ? 1 : 0.8, e.id === me.id ? own(e) : at(e)); break; case 'parry': sfx('parry', 1, e.id === me.id ? own(e) : at(e)); break; case 'shot': { const body = gun(who(e.id)); if (e.id === me.id) sfx('shot', 1, { mine: true, body }); else sfx(Math.hypot(e.x - o.x, e.y - o.y) < 14 ? 'shot' : 'far', 1, { ...at(e), body }); break; }
case 'far': if (e.id === me.id && performance.now() > farT) { farT = performance.now() + 2500; sfx('tap'); hud.note(p.sea.aboard ? g('say.seaFar') : g(e.wall ? 'say.wall' : 'say.far', { d: Math.round(carries(p.w, me).far) }), 'bad'); } break; case 'dry': hud.note(g('say.dry'), 'bad'); break; case 'empty': if (e.id === me.id) sfx('tap'); break; case 'reload': if (e.id === me.id) sfx('reload', 1, { mine: true }); break; case 'horn': sfx('horn'); break; case 'bomb': sfx('bomb'); if (e.id === me.id) hud.bomb = false; break; case 'gate': sfx('gate', 1, e.id === me.id ? own(e) : at(e)); break; case 'broke': if (e.group >= 20 && !p.looking) sfx('cheer', throats()); break; case 'gateDown': sfx('gateDown'); break; case 'down': if (e.id === me.id) sfx('down'); break; default:
}
};
const feel = (evs ) => { for (const b of blows(evs, p.w.units[0] .id)) { const t = TIERS[b.tier]; ren.burst(p.w, b); if (stopped.hit(t.stop)) thawed = true; buzz(t.buzz); if (b.fell || b.tier === 'smash') sfx('big', 1, { mine: true }); } };
const freeIn = (cd ) => { const u = p.w.units[0] ; return (u.act === 'idle' || u.act === 'block') && u.cd <= cd; };
const onHide = () => { hidden = document.hidden; if (hidden) { if (p.canSave()) writeSave('auto', p.c); sleep(); if (!sheet && !hud.hasCard) open('menu'); } else wake(); };
const onKey = (e ) => {
wake(); const k = e.code, sheets = { KeyM: 'map', KeyB: 'army', KeyI: 'bag', KeyL: 'realm', Escape: 'menu', KeyP: 'menu' }, ord = { F1: 'follow', F2: 'hold', F3: 'charge', F4: 'back' };
if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
if (deputy) return; if (sheets[k]) { if (hud.choosing !== null) { hud.closeOrders(); return; } if (!(sheet && k === 'Escape')) open(sheets[k] ); } if (sheet || hud.hasCard) return;
if (ord[k]) { e.preventDefault(); hud.order(hud.choosing ?? 0, ord[k] ); hud.closeOrders(); } if (k === 'KeyH') con.push({ k: 'horn' }); if (k === 'KeyV' || k === 'Digit5') hud.takeBomb(); if (k === 'KeyG' || k === 'KeyT') use(); if (k === 'KeyZ') { if (map) toField(false); else if (p.canLeave()) toMap(); } if (/^Digit[1-4]$/.test(k)) { if (e.shiftKey) hud.openOrders(Number(k[5])); else hud.draw(Number(k[5]) - 1); }
};
document.addEventListener('visibilitychange', onHide); window.addEventListener('keydown', onKey); window.addEventListener('pointerdown', wake);
if (how === 'new' && !writeSave('auto', p.c)) hud.note(g('save.failed'), 'bad');
const start = () => { p.byMap = true; back = true; if ((p.c.flags['opening'] ?? 9) > 3) toMap(); };
start();
const perf = q.has('perf') ? [] : null, late = [];
const lost = (n ) => n.k === 'captured' || n.k === 'carried';
const frame = (now ) => {
if (dead) return; raf = requestAnimationFrame(frame);
const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)), t0 = performance.now(); last = now; const me = p.w.units[0] , stop = sheet !== null || hud.hasCard || hidden;
if (map && !deputy && (p.mode !== 'roam' || p.inFight)) toField(true, false);
if (!map && !deputy && !stop && p.mode === 'siege' && p.w.siege && !p.wall.on && p.c.flags['stormed'] === undefined) { p.c.flags['stormed'] = 1; con.drop(); const inf = p.w.siege.reserves < 0; hud.card(g('siege.title'), g(p.w.siege.gates.length ? 'siege.body' : 'siege.bodyOpen') + (inf ? `\n${g('siege.endless')}` : ''), [[g('siege.ok'), () => {}]], p.w.siege.gates.length ? scene([[prop('wall-h'), -48], [prop('gate-open-h'), 0], [prop('wall-h'), 48]], 150, 72) : null); }
if (deputy) { if (!hidden) autoFrame(dt); map?.draw(); } else if (map) mapFrame(dt, stop); else if (!stop) {
const run = stopped.tick(dt); held0 += dt - run; acc += run * (hud.slow ? 0.3 : 1); con.gun = !hud.bomb && me.arms.length > 0 && isGun(held(me));
if (con.wheel && now > wheelT) { hud.bomb = false; con.push({ k: 'weapon', i: (me.w + con.wheel + me.arms.length) % me.arms.length }); wheelT = now + 180; } con.wheel = 0;
while (acc >= DT && !stopped.on) { acc -= DT; ren.remember(p.w); const r = p.step(p.mode === 'down' ? (con.drop(), presses.clear(), NO_INPUT) : aimed(presses.pass(con.take(), thawed, freeIn(0), freeIn(0.3), DT))); thawed = false; ren.feed(p.w, r.ev); feel(r.ev); hud.feed(r.ev); hear(r.ev); triumph(r.notes); late.push(...r.notes); if (r.notes.some((n) => n.k === 'captured' || n.k === 'carried')) { bind(); acc = 0; break; } }
const calm = !p.inFight && p.mode === 'roam', next = () => late.some(lost) ? late.findIndex(lost) : late.findIndex((n) => calm || n.k !== 'camp' || n.ev.k === 'storm');
for (let i = next(); i >= 0 && !hud.hasCard; i = next()) say(late.splice(i, 1)[0] );
if ((saveT += dt) > 300 || (wantSave && saveT > 8)) if (p.canSave() && (p.c.flags['opening'] ?? 9) > 3) { writeSave('auto', p.c); saveT = 0; wantSave = false; }
if (p.w.tick === 20 && (p.c.flags['opening'] ?? 9) === 0) hud.teach('move', 'hint.move', 8);
const u = p.w.units[0] , v = Math.hypot(u.vx, u.vy); if (!spears && u.horse !== null && p.w.tick % 6 === 0 && p.w.units.some((q) => q.side === 1 && q.cls === 'spearman' && alive(q) && Math.hypot(q.x - u.x, q.y - u.y) < 40)) { spears = true; hud.teach('spears', 'hint.spears', 7); } const car = p.w.horses.find((h) => h.id === u.horse)?.kind; if (car && !p.sea.aboard && (hoofT -= dt) <= 0) { sfx('engine', Math.min(1, 0.35 + v / 22), { mine: true, body: Math.min(1, 0.35 + v / 22) }); hoofT = 0.09; } else if (!car && u.horse !== null && v > 3 && (hoofT -= dt) <= 0) { sfx('hoof', v > 8 ? 1 : 0.6, { mine: true }); hoofT = v > 8 ? 0.13 : 0.24; }
if ((ridersT -= dt) <= 0) { ridersT = 0.07 + Math.random() * 0.06; const o = ear(), near = p.w.units.filter((q) => q !== u && q.horse !== null && Math.hypot(q.vx, q.vy) > 4 && Math.hypot(q.x - o.x, q.y - o.y) < 40), r = near[Math.floor(Math.random() * near.length)]; if (r) sfx('hoof', 0.9, { at: [r.x - o.x, r.y - o.y] }); }
} else con.drop();
{ const calm = !p.inFight && p.mode === 'roam', next = () => late.findIndex((n) => calm || n.k !== 'camp' || n.ev.k === 'storm'); if (map && !stop && !deputy) for (let i = next(); i >= 0 && !hud.hasCard; i = next()) say(late.splice(i, 1)[0] ); }
if (map && !stop && (saveT += dt) > 60 && p.canSave()) { writeSave('auto', p.c); saveT = 0; wantSave = false; }
if (!map && !stop && back && p.canLeave() && (fled || !p.jobAhead()) && !late.length) { if ((quiet += dt) > 1.6) toMap(); } else quiet = 0;
if (!stop && performance.now() > petrolT) { petrolT = performance.now() + 500; petrol(); }
if (map || !stop) lesson(!map && !p.looking && p.mode !== 'arena' && (p.inFight || p.mode === 'battle'));
const gl = goalNow(); ren.watch = p.watched(); ren.heart = p.heart(); ren.latin = lang === 'en'; ren.yours = COLORS[p.c.hero.banner.a] ?? '#ff9a2e'; ren.deck = p.mode === 'deck' || (p.mode === 'down' && p.sp.deck) ? p.sp.deck : null; const own = p.c.realm.ship; ren.boats = [...(ren.deck ? [] : p.sea.boats.map((b) => ({ x: b.x, y: b.y, dir: b.dir, kind: b.kind, col: b.power === 18 ? '#2a1d14' : FACTION_COLOR[FACTIONS[b.power] .id] ?? '#888888', hp: b.hp / b.max, v: b.v }))), ...(own && !own.aboard && !ren.deck ? [{ x: own.x, y: own.y, dir: 0, kind: own.kind, col: ren.yours, hp: 1, v: 0 }] : [])]; ren.dress = p.c.hero.look; con.full = p.w.full; ren.job = p.c.job?.kind === 'pump' ? p.c.job : null; ren.goal = gl.at; if (p.w.tick % 12 === 0) { const me = p.w.units[0] ; ren.way = gl.at ? p.sp.heading(me.x, me.y, gl.at.x, gl.at.y, 0.7) : null; } ren.air.hour = 8 + (p.c.t / 480) * 24; ren.air.storm = p.storm(); ren.down = p.mode === 'down';
{ const u = p.w.units[0] , t = p.looking || map || p.mode === 'down' ? null : target(now), gun = isGun(held(u)) && !hud.bomb && !p.sea.aboard, how = t && gun ? canShoot(p.w, p.sp, u, t) : 'ok', { sure, far } = hud.bomb ? { sure: BOMB, far: 0 } : gun ? carries(p.w, u) : { sure: 0, far: 0 }, d = t ? Math.hypot(t.x - u.x, t.y - u.y) : 0;
ren.aim = t ? { u: t, lock: lock === t.id, ok: hud.bomb ? d <= BOMB : how === 'ok', sure, far } : null; if (t && gun && far > 20) scopeT = now + 2500; const S = p.site !== null ? SITES[p.site] : null, door = p.wall.on && S && p.w.siege ? p.w.siege.gates.filter((q) => q.hp > 0 && Math.hypot(q.x - u.x, q.y - u.y) < 34).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0] : undefined, k = door && S ? 1 + 11 / Math.max(1, Math.hypot(door.x - S.x, door.y - S.y)) : 1;
ren.post = door && S ? { x: S.x + (door.x - S.x) * k, y: S.y + (door.y - S.y) * k } : null; ren.scoped = now < scopeT || !!door;
ren.reload = u.reload > 0 ? 1 - u.reload / Math.max(0.1, (held(u).reload ?? 1) * p.w.youReload) : 0; ren.miss = g('say.miss');
const at = t && (gun || hud.bomb) ? ren.cam.toPage(ren.seen(t)[0], ren.seen(t)[1] - (t.horse !== null ? 4.6 : 3.4)) : null, m = Math.round(d); hud.tag(at, !t ? '' : hud.bomb ? g(d <= BOMB ? 'aim.m' : 'aim.far', { d: m }) : how === 'ok' ? g('aim.ok', { d: m, p: Math.round(chanceOn(p.w, u, t) * 100) }) : g(how === 'far' ? 'aim.far' : 'aim.wall', { d: m }), how === 'ok' && (!hud.bomb || d <= BOMB)); }
if (!map) ren.draw(p.w, stop ? 1 : Math.min(1, acc / DT), stop || stopped.on ? 0 : dt, now - held0 * 1000, stop ? 0 : dt);
const still = !(map && p.trek.moving), s = still && !map ? p.spot() : null, here = siteHere(), tg = ((t) => (map && t !== null && p.canAttack(t) === 'peace' ? null : t))(p.sea.aboard || !still ? null : p.target()), spotNow = (p.downLeft() ?? 999) < p.downMost() - 5 ? g('act.carry') : !still ? null : p.looking ? g('act.leave') : map && p.trek.afloat ? null : p.sea.aboard ? (p.sea.prize() ? g('act.board') : p.sea.wreck() !== null ? g('act.dive') : null) : p.canSave() && portNear(map ? p.c.x : gx().x, map ? p.c.y : gx().y) ? g('act.port') : p.sea.near() ? g('act.aboard') : p.canSave() && atBase(p.c) ? g('act.base') : null;
if (!map && p.inFight && !p.sea.aboard && isGun(held(gx()))) hud.teach('gun', 'hint.gun', 9);
if (p.sea.aboard && p.mode === 'roam') hud.teach(map ? 'sailMap' : 'sail', map ? 'hint.sailMap' : 'hint.sail', 10);
hud.update(gl.text, spotNow ?? (p.sea.aboard ? null : s ? g(`spot.${s.k}` ) : here !== null && (p.c.flags['opening'] ?? 9) > 3 ? nameIn(lang, SITES[here] .name) : still && p.tired() ? g('act.camp') : null), tg !== null && (p.c.flags['opening'] ?? 9) > 3 ? (p.c.realm.camp?.site === tg ? g('act.camp.open') : g('act.raidAt', { s: nameIn(lang, SITES[tg] .name) })) : null, con.heavy());
hud.places({ go: map ? (p.trek.goal ? 'stop' : waypoint || gl.at ? 'start' : null) : null, wait: map ? (p.trek.waiting ? 'stop' : 'start') : null, walk: map ? (p.trek.moving || p.trek.ferry ? null : 'walk') : p.canLeave() ? 'map' : null });
if ((radarT += dt) > 0.12) { radarT = 0; if (!map) hud.drawRadar(gl.at); const bad = mood(); music(sheet || stop ? 'rest' : p.mode === 'siege' ? 'siege' : p.inFight ? 'fight' : map ? 'road' : 'rest', bad); }
if (perf) perf.push(performance.now() - t0);
};
if (isTestHost(location.hostname)) (window ).__op = { load, met, say, raid, get w() { return p.w; }, get p() { return p; }, get map() { return map; }, toMap: () => toMap(), toField: (b = false) => toField(b), perf, ren, hud, open, COMPANIONS };
raf = requestAnimationFrame(frame);
return () => { dead = true; victory(0); map?.destroy(); if (p.canSave() && (p.c.flags['opening'] ?? 9) > 3) writeSave('auto', p.c); cancelAnimationFrame(raf); con.destroy(); sleep(); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', wake); hud.destroy(); };
}
