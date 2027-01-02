/*! OpLord (c) 2026 littleapp.link */
import { guardStage, siegeStage, } from '../core/fight/siege.js';
import { SITES } from '../data/map.js';
import { WEAPONS } from '../data/tables.js';
import { bandLimit } from '../core/campaign/band.js';
import { dayOf, hourOf } from '../core/campaign/clock.js';
import { stars } from '../core/campaign/politics.js';
import { weaponIcon } from '../art/index.js';
import { alive, held, isGun } from '../core/fight/combat.js';
import { tankLeft, tankMost } from '../core/campaign/trade.js';
import { MOUNT_REACH } from '../core/fight/step.js';
import { h } from '../dom.js';
import { g, hasKey, nameIn } from '../i18n/game.js';
const GROUPS = [{ id: 1, key: 'grp.1' }, { id: 2, key: 'grp.2' }, { id: 3, key: 'grp.3' }, { id: 4, key: 'grp.4' }];
const ORDERS = ['follow', 'hold', 'charge', 'back'], ROUND = ['left', 'right'], FORMS = ['line', 'wall', 'wedge', 'loose'];
export class Hud {
root ; canvas ; attack ; block ; stick ; nub ; layer ;
slow = false; near = false;
q = {}; lang ; last = ''; lastFoes = ''; hints = new Set (); css ; send = () => {}; toWorld = () => [0, 0]; pick = null; touch = matchMedia('(pointer: coarse)').matches; play = null; radar ; hintT = 0;
constructor(host , lang , act ) {
this.lang = lang;
this.css = document.querySelector ('link[href="css/game.css"]') ?? h('link', { rel: 'stylesheet', href: 'css/game.css' }); document.head.append(this.css);
const q = this.q, el = (k , tag , cls , ...kids ) => (q[k] = h(tag, { class: cls }, ...kids)), btn = (k , cls , label , f , ...kids ) => { const b = h('button', { class: `g-btn ${cls}`, type: 'button', 'aria-label': g(label) }, ...(kids.length ? kids : [h('span', {}, g(label))])); if (f) b.addEventListener('click', () => { if (!this.settling) f(); }); q[k] = b; return b; };
this.canvas = h('canvas', { class: 'g-world', 'aria-label': g('hud.world') }); this.radar = h('canvas', { class: 'g-radar', width: 76, height: 76, 'aria-hidden': 'true' });
this.attack = btn('attack', 'g-attack', 'act.attack', null, h('i', { class: 'g-ring' }), h('span', {}, g('act.attack'))); this.block = btn('block', 'g-block', 'act.block', null);
this.nub = h('i', { class: 'g-nub' }); this.stick = h('div', { class: 'g-stick', 'aria-hidden': 'true' }, this.nub);
const chips = h('div', { class: 'g-chips' }, ...GROUPS.map((o) => this.chip(o.id, o.key)), btn('horn', 'g-horn', 'act.horn', () => this.send({ k: 'horn' })));
this.arms = h('div', { class: 'g-arms' }, h('div', { class: 'g-slots' }), btn('bomb', 'g-bomb', 'act.bomb', () => this.takeBomb()));
this.layer = h('div', { class: 'g-layer' });
this.root = h('div', { class: 'g-root', 'data-theme': 'dark' }, this.canvas,
h('div', { class: 'g-top' },
h('div', { class: 'g-bars' }, h('div', { class: 'g-bar' }, el('hp', 'i', 'g-fill hp'), el('hpText', 'span', 'g-num')), h('div', { class: 'g-bar thin' }, el('st', 'i', 'g-fill st')), el('info', 'p', 'g-info'), el('goal', 'p', 'g-goal')),
h('div', { class: 'g-right' }, h('div', { class: 'g-tabs' }, btn('tmap', '', 'tab.map', () => act.sheet('map')), btn('tarmy', '', 'tab.army', () => act.sheet('army')), btn('tbag', '', 'tab.bag', () => act.sheet('bag')), btn('trealm', '', 'tab.realm', () => act.sheet('realm')), btn('tmenu', 'g-more', 'tab.menu', () => { if (this.q['tmap'] .offsetParent) act.sheet('menu'); else this.unfold(); }, h('span', {}, '≡'))), this.radar)),
el('tag', 'p', 'g-tag'), el('war', 'div', 'g-war'), el('said', 'p', 'g-said'), el('feed', 'div', 'g-feed'), el('hint', 'p', 'g-hint'), this.stick,
h('div', { class: 'g-mid' }, btn('use', 'g-use', 'act.use', () => act.use()), btn('raid', 'g-raid', 'act.raid', () => act.attack()), btn('go', 'g-go', 'trip.start', () => act.go()), btn('wait', 'g-wait', 'trip.wait', () => act.wait()), btn('walk', 'g-walk', 'trip.walk', () => act.walk())), chips, el('orders', 'div', 'g-orders'),
h('div', { class: 'g-pad' }, btn('horse', 'g-horse', 'act.mount', () => this.send({ k: 'mount' })), btn('med', 'g-med', 'act.heal', () => this.send({ k: 'heal' })), this.arms, this.block, this.attack), this.layer);
for (const k of ['feed', 'said', 'hint']) q[k] .setAttribute('aria-live', 'polite'); q['orders'] .hidden = true; q['war'] .hidden = true;
for (const [k, key] of Object.entries({'use': 'T', 'horse': 'F', 'med': 'E', 'horn': 'H', 'tmap': 'M', 'tarmy': 'B', 'tbag': 'I', 'trealm': 'L', 'bomb': '5', 'attack': g('key.space'), 'walk': 'Z', 'wait': g('key.space')})) q[k] .dataset['key'] = key;
host.replaceChildren(this.root); document.body.classList.add('playing');
}
bind(play , send , toWorld ) { this.play = play; this.send = send; this.toWorld = toWorld; this.last = ''; }
chip(id , key ) {
const b = h('button', { class: 'g-btn g-chip', type: 'button', 'aria-label': g(key) }, h('span', {}, g(key)), h('b', {}, '0'), h('i', { class: 'g-mor' })); this.q[`chip${id}`] = b;
let from = null, moved = false, tapped = 0; const ghost = h('i', { class: 'g-ghost' });
b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY]; moved = false; });
b.addEventListener('pointermove', (e) => { if (!from) return; if (!moved && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 24) { moved = true; this.slow = true; this.closeOrders(); this.root.append(ghost); } if (moved) { ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`; } });
const up = (e ) => {
if (!from) return; from = null;
if (moved) { this.slow = false; ghost.remove(); if (e.type === 'pointerup') { const [x, y] = this.toWorld(e.clientX, e.clientY); this.order(id, 'hold', x, y); } return; }
if (e.type !== 'pointerup') return;
if (performance.now() - tapped < 330) { tapped = 0; this.closeOrders(); this.order(id, 'charge'); } else { tapped = performance.now(); if (this.pick === id) this.closeOrders(); else this.openOrders(id); }
};
b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.openOrders(id); } });
return b;
}
groupsFor(id ) { return id === 0 ? [1, 2, 3, 4, 5, 6, 7] : id === 4 ? [4, 5, 6, 7] : [id]; }
order(id , k , x , y ) {
if (this.play .looking) return; const p = this.play , me = p.w.units[0] , at = { x: x ?? me.x, y: y ?? me.y }, foe = p.w.units.filter((u) => u.side === 1 && alive(u)).sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))[0], dir = foe ? Math.atan2(foe.y - at.y, foe.x - at.x) : me.dir;
this.send({ k: 'order', groups: this.groupsFor(id), order: k, x: at.x, y: at.y, dir }); this.note(g(`said.${k}`, { g: g(`grp.${id}` ) }), 'plain');
}
openOrders(id ) {
if (this.play .looking) return; this.openedAt = performance.now(); this.pick = id; this.slow = true; const box = this.q['orders'] , o = this.play .w.orders[this.groupsFor(id)[0] ], b = (label , on , f ) => { const e = h('button', { class: `g-btn${on ? ' on' : ''}`, type: 'button' }, h('span', {}, g(label))); e.addEventListener('click', () => { f(); this.closeOrders(); }); return e; };
box.replaceChildren(h('strong', {}, g(`grp.${id}` )), h('div', { class: 'g-row' }, ...ORDERS.map((k) => b(`ord.${k}`, o?.k === k, () => this.order(id, k)))),
h('div', { class: 'g-row' }, ...ROUND.map((k) => b(`ord.${k}`, o?.k === k, () => this.order(id, k)))),
h('div', { class: 'g-row' }, ...FORMS.map((f) => b(`form.${f}`, o?.form === f, () => this.send({ k: 'order', groups: this.groupsFor(id), form: f })))),
((led) => (led.length ? h('div', { class: 'g-row' }, b('ord.free', led.every((k) => !this.play .w.orders[k]?.told), () => { this.send({ k: 'order', groups: led, free: true }); this.note(g('said.free', { g: g(`grp.${id}` ) }), 'plain'); })) : ''))(this.groupsFor(id).filter((k) => this.play .w.led?.includes(k))),
id === 2 || id === 3 ? h('div', { class: 'g-row' }, b(o?.fire === false ? 'ord.fire' : 'ord.cease', false, () => this.send({ k: 'order', groups: this.groupsFor(id), fire: o?.fire === false }))) : '');
box.hidden = false;
}
openedAt = 0;
closeOrders() { this.pick = null; this.slow = false; this.q['orders'] .hidden = true; }
get choosing() { return this.pick; }
note(text , tone = 'plain') {
const f = this.q['feed'] , p = h('p', { class: `t-${tone}` }, text); if (f.lastElementChild?.textContent === text) return; f.append(p); while (f.children.length > 4) f.firstElementChild .remove(); const end = () => { if (this.layer.querySelector('.s-wrap')) setTimeout(end, 2500); else p.remove(); }; setTimeout(end, 5200);
}
settled = 0;
get settling() { return performance.now() < this.settled; }
unfolded = 0;
unfold() { this.unfolded = performance.now() + 6000; this.root.classList.add('unfold'); }
unteach() { this.hintT = 0; this.q['hint'] .classList.remove('on'); }
knows(id ) { return this.hints.has(id); }
teach(id , key , secs = 7) { if (this.hints.has(id)) return; this.hints.add(id); this.q['hint'] .textContent = g(this.touch || !hasKey(`${key}.pc`) ? key : (`${key}.pc` )); this.q['hint'] .classList.add('on'); this.hintT = performance.now() + secs * 1000; }
feed(evs ) {
const w = this.play .w, me = w.units[0] ;
for (const e of evs) {
if (e.k === 'parry' && e.id === me.id) this.note(g('say.parry'), 'good');
if (e.k === 'charge' && e.id === me.id && this.play .inFight) this.teach('charge', 'hint.charge');
if (e.k === 'hit' && e.id === me.id && !e.mount) {
if (me.horse !== null && Math.hypot(me.vx, me.vy) < 4) this.teach('stop', 'hint.stop'); else if ((this.play .c.flags['opening'] ?? 9) > 3) this.teach('block', 'hint.block');
}
if (e.k === 'broke' && !this.play .looking && !(this.play .mode === 'down' && e.group < 20)) this.note(g(e.group >= 20 ? 'say.flee' : 'say.weflee'), e.group >= 20 ? 'good' : 'bad');
if (e.k === 'cut') this.note(g('say.cut'), 'good'); if (e.k === 'gateDown') this.note(g('say.gate'), 'good'); if (e.k === 'horn') this.note(g('say.horn'), 'good');
if (e.k === 'brace' && w.units.find((u) => u.id === e.id)?.side === 1) this.note(g('say.brace'), 'bad');
}
}
arms ; had = '';
bomb = false;
takeBomb() { const u = this.play .w.units[0] ; if (this.play .looking) return; this.bomb = !this.bomb && u.bombs > 0; this.last = ''; if (this.bomb) this.note(g('say.bombReady')); }
places(o ) {
for (const [k, v, label] of [['go', o.go, o.go === 'stop' ? 'trip.stop' : 'trip.start'], ['wait', o.wait, o.wait === 'stop' ? 'trip.enough' : 'trip.wait'], ['walk', o.walk, o.walk === 'map' ? 'trip.map' : 'trip.walk']] ) { const e = this.q[k] ; e.hidden = !v; e.classList.toggle('on', v === 'stop'); const t = g(label); if (v && e.firstElementChild .textContent !== t) e.firstElementChild .textContent = t; }
}
zoomer = null;
onMap(m ) {
this.root.querySelector('.s-mapbox.live')?.remove(); this.zoomer?.remove(); this.zoomer = null; this.root.classList.toggle('onmap', !!m); if (!m) return; this.settled = performance.now() + 400;
m.wrap.classList.add('live'); this.canvas.after(m.wrap); const b = (t , label , f ) => h('button', { class: 'g-btn', type: 'button', 'aria-label': g(label), onclick: f }, h('span', {}, t));
this.zoomer = h('div', { class: 'g-zoom' }, b('+', 'map.in', () => m.zoom(1.5)), b('−', 'map.out', () => m.zoom(1 / 1.5)), b('◎', 'map.me', () => m.home()), b('⚑', 'map.realms', () => m.realms())); this.root.insertBefore(this.zoomer, this.q['feed'] );
}
tag(at , text , ok ) { const e = this.q['tag'] , on = !!at && at[1] > 40; e.classList.toggle('on', on); if (!on) return; if (e.textContent !== text) e.textContent = text; e.classList.toggle('bad', !ok); const half = 12 + text.length * 5; e.style.transform = `translate(${Math.round(Math.max(half, Math.min(this.root.clientWidth - half, at [0])))}px, ${Math.round(at [1])}px) translate(-50%, -100%)`; }
draw(i ) { const u = this.play .w.units[0] ; if (this.play .looking || !u.arms[i]) return; if (this.bomb) { this.bomb = false; this.last = ''; if (i === u.w) return; } if (i === u.w) { if (isGun(held(u))) this.send({ k: 'reload' }); return; } this.send({ k: 'weapon', i }); }
slots(u , now ) {
const box = this.arms.firstElementChild , key = u.arms.join();
if (key !== this.had) { this.had = key; box.replaceChildren(...u.arms.map((id, i) => { const w = WEAPONS.find((q) => q.id === id) ?? WEAPONS[0] , src = weaponIcon(id).cv, cv = h('canvas', { width: src.width, height: src.height, 'aria-hidden': 'true' }); cv.getContext('2d') .drawImage(src, 0, 0); const b = h('button', { class: 'g-btn g-slot', type: 'button', title: nameIn(this.lang, w.name), 'aria-label': nameIn(this.lang, w.name) }, cv, h('span', {}, nameIn(this.lang, w.name)), h('b', {})); b.dataset['key'] = String(i + 1); b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.draw(i); }); return b; })); }
[...box.children].forEach((b, i) => { const w = WEAPONS.find((q) => q.id === u.arms[i]), gun = !!w && 'mag' in w && !!w.mag, on = i === u.w && !this.bomb; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.lastElementChild .textContent = !gun ? '' : on ? now : `${u.ammo[i] ?? 0}/${u.spare?.[i] ?? 0}`; });
}
update(goal , use , raid , heavy ) {
const p = this.play , w = p.w, c = p.c, u = w.units[0] , hs = u.horse === null ? undefined : w.horses.find((q) => q.id === u.horse), wp = WEAPONS.find((q) => q.id === u.arms[u.w]) ?? WEAPONS[0], set = (k , t ) => { const e = this.q[k] ; if (e.textContent !== t) e.textContent = t; };
this.q['hp'] .style.transform = `scaleX(${Math.max(0, u.hp / u.maxHp)})`; this.q['st'] .style.transform = `scaleX(${(hs ? hs.stamina : u.stamina) / 100})`; (this.attack.firstElementChild ).style.transform = `scale(${heavy})`;
if (this.hintT && performance.now() > this.hintT) { this.hintT = 0; this.q['hint'] .classList.remove('on'); }
const near = u.horse !== null || p.sea.near() || w.horses.some((q) => q.rider === null && q.hp > 0 && Math.hypot(q.x - u.x, q.y - u.y) < MOUNT_REACH), ammo = wp.mag === null ? '' : u.reload > 0 ? '…' : `${u.ammo[u.w]}/${u.spare?.[u.w] ?? 0}`, men = c.band.length, hr = Math.floor(hourOf(c)), st = stars(c), n = {};
if (p.inFight && p.mode !== 'down' && u.hp < u.maxHp * 0.4 && u.medkits > 0) this.teach('med', 'hint.med');
this.root.classList.toggle('fighting', p.inFight || p.mode !== 'roam'); if (this.unfolded && performance.now() > this.unfolded) { this.unfolded = 0; this.root.classList.remove('unfold'); }
this.root.classList.toggle('watching', p.looking || p.mode === 'down'); { const sea = p.sea.aboard && p.mode === 'roam', t = g(sea ? 'act.volley' : this.bomb ? 'act.throw' : wp.mag !== null ? 'act.shoot' : 'act.attack'), e = this.attack.children[1] ; this.root.classList.toggle('sailing', sea); if (e.textContent !== t) e.textContent = t; }
if (this.pick !== null && performance.now() - this.openedAt > 4500) this.closeOrders();
if (!p.looking) for (const q of w.units) if (q.side === 0 && alive(q) && q.kind !== 'you' && q.group !== 9 && q.group !== 10 && q.mind !== 'flee') { const k = q.group === 8 ? 1 : q.group >= 5 ? 4 : q.group; n[k] = (n[k] ?? 0) + 1; }
const most = tankMost(c), gas = most ? Math.ceil((tankLeft(c) / most) * 100) : null;
const key = [gas, p.sea.aboard, p.boardFirst(), Math.ceil(u.hp), wp.id, ammo, u.arms.join(), u.ammo.join(), u.spare?.join(), near, u.horse, u.medkits, u.bombs, hs && Math.ceil((20 * hs.hp) / hs.maxHp), goal, use, raid, men, hr, st, c.hero.chits, JSON.stringify(n), GROUPS.map((q) => Math.round((w.morale[q.id] ?? 60) / 5)), Math.ceil(w.hornCd), c.hero.points].join('|');
if (this.bomb && !u.bombs) this.bomb = false;
if (key !== this.last) {
this.last = key; set('hpText', String(Math.ceil(u.hp))); set('goal', goal); set('info', `${g('hud.info', { c: c.hero.chits, m: men, l: bandLimit(c), d: dayOf(c), h: hr })}${gas === null ? '' : ` · ${g('hud.tank', { p: gas })}`}${st ? ` ${'★'.repeat(st)}` : ''}`);
this.slots(u, ammo); this.q['med'] .replaceChildren(h('span', {}, g('act.heal')), h('b', {}, `×${u.medkits}`)); this.q['med'] .classList.toggle('dim', u.medkits === 0); this.q['bomb'] .hidden = !u.bombs; this.q['bomb'] .classList.toggle('on', this.bomb); this.q['bomb'] .replaceChildren(h('span', {}, g('act.bomb')), h('b', {}, `×${u.bombs}`));
this.near = near; this.q['horse'] .classList.toggle('dim', !near); this.q['horse'] .firstElementChild .textContent = g(p.sea.aboard && p.mode === 'roam' ? 'act.ashore' : p.boardFirst() ? 'act.aboard' : w.horses.some((q) => q.kind && (q.id === u.horse || (u.horse === null && Math.hypot(q.x - u.x, q.y - u.y) < MOUNT_REACH))) ? (u.horse !== null ? 'act.getout' : 'act.getin') : u.horse !== null ? 'act.dismount' : 'act.mount') + (hs && hs.hp < hs.maxHp && !(p.sea.aboard && p.mode === 'roam') ? ` ${Math.ceil((100 * hs.hp) / hs.maxHp)}%` : '');
for (const [k, t] of [['use', use], ['raid', raid]] ) { this.q[k] .hidden = !t; if (t) { this.q[k] .firstElementChild .textContent = t; this.q[k] .setAttribute('aria-label', t); } }
for (const { id } of GROUPS) { const e = this.q[`chip${id}`] , m = w.morale[id] ?? 60; e.hidden = !n[id]; e.children[1] .textContent = String(n[id] ?? 0); (e.children[2] ).style.width = `${m}%`; e.classList.toggle('bad', m < 25); }
const horn = this.q['horn'] ; horn.hidden = Object.keys(n).length === 0; horn.classList.toggle('dim', w.hornCd > 0); horn.firstElementChild .textContent = w.hornCd > 0 ? String(Math.ceil(w.hornCd)) : g('act.horn');
this.root.classList.toggle('low', u.hp < u.maxHp * 0.3); this.q['tbag'] .classList.toggle('new', c.hero.points > 0);
}
this.battle();
}
battle() {
const p = this.play , w = p.w; let a = 0, b = 0; for (const u of w.units) if (alive(u) && u.mind !== 'flee') { if (u.side === 0) a++; else if (u.side === 1 && (p.inFight || p.mode !== 'roam')) b++; }
const [ra, rb] = p.waiting(), s = w.siege, at = s && !s.taken ? (s.attacker === 1 ? guardStage(w) : siegeStage(w)) : null, key = b || p.mode !== 'roam' ? `${a + ra}|${b + rb}|${s?.cut}|${at ? `${at.step}${at.say}${Math.round(at.k * 50)},${at.secs},${at.n},${at.m}` : ''}` : '';
this.root.classList.toggle('storming', !!at); if (key === this.lastFoes) return; this.lastFoes = key; const box = this.q['war'] ; box.hidden = !key; if (!key) return;
const line = p.mode === 'battle' && p.c.battle ? nameIn(this.lang, p.c.battle.name) : '';
box.replaceChildren(h('b', { class: 'us' }, String(a + ra)), h('span', {}, line || g('war.against')), h('b', { class: 'them' }, s && s.reserves < 0 && !s.cut ? `${b}+∞` : String(b + rb)), ...(at ? [this.siege(at, s .gates.length > 0)] : []));
{ const t = at ? `${at.step}${at.say}` : ''; if (t !== this.told) { this.told = t; this.q['said'] .textContent = at ? g(`siege.say.${at.say}`, { n: at.n, m: at.m, t: at.secs, p: Math.ceil((at.say === 'keepGate' ? at.k : 1 - at.k) * 100) }) : ''; } }
if (at && !p.looking && p.mode === 'siege') { if (s .attacker === 1) this.teach(`guard${at.step}`, (['hint.guard0', 'hint.guard1', 'hint.guard2'] )[at.step], 9); else this.teach(`siege${at.step}`, (['hint.siege0', 'hint.siege1', 'hint.siege2'] )[at.step], 9); }
}
told = '';
siege(at , gates ) {
const steps = (['siege.gate', 'siege.core', 'siege.flag'] ).map((k, i) => ({ k, i })).filter((q) => gates || q.i > 0), bad = ['lose', 'fewCore', 'losing', 'cutOff', 'flagGoes'].includes(at.say), fill = h('i', {}); fill.style.transform = `scaleX(${Math.max(0, Math.min(1, at.k))})`;
return h('div', { class: `g-storm${bad ? ' bad' : ''}` }, h('ol', {}, ...steps.map((q, n) => h('li', { class: q.i < at.step ? 'done' : q.i === at.step ? 'on' : '' }, `${q.i < at.step ? '✓' : n + 1} ${g(q.k)}`))), h('p', {}, g(`siege.say.${at.say}`, { n: at.n, m: at.m, t: at.secs, p: Math.ceil((at.say === 'keepGate' ? at.k : 1 - at.k) * 100) })), h('div', { class: 'g-fill2' }, fill));
}
drawRadar(goal ) {
const w = this.play .w, me = w.units[0] , cx = this.radar.getContext('2d') , R = 38, k = R / 75, dot = (x , y , c , s , edge = false) => { let dx = (x - me.x) * k, dy = (y - me.y) * k; const d = Math.hypot(dx, dy); if (d > R - 3) { if (!edge) return; dx *= (R - 4) / d; dy *= (R - 4) / d; } cx.fillStyle = c; cx.fillRect(Math.round(R + dx - s / 2), Math.round(R + dy - s / 2), s, s); };
cx.clearRect(0, 0, 76, 76); cx.fillStyle = 'rgba(29,21,16,.72)'; cx.beginPath(); cx.arc(R, R, R, 0, 7); cx.fill();
for (const s of SITES) if (Math.abs(s.x - me.x) < 160 && Math.abs(s.y - me.y) < 160) { cx.strokeStyle = '#8f7a5c'; cx.strokeRect(R + (s.x - me.x - s.r) * k, R + (s.y - me.y - s.r) * k, s.r * 2 * k, s.r * 2 * k); }
cx.save(); cx.globalCompositeOperation = 'destination-in'; cx.beginPath(); cx.arc(R, R, R, 0, 7); cx.fill(); cx.restore();
for (const u of w.units) if (alive(u) && u !== me) dot(u.x, u.y, u.side === 0 ? '#ffa23c' : u.side === 1 ? '#ff5a44' : '#b9ab90', u.kind === 'officer' ? 4 : 2, u.side === 1);
for (const b of this.play .sea.boats) dot(b.x, b.y, b.foe ? '#ff5a44' : '#b9ab90', 5, true);
if (goal) dot(goal.x, goal.y, '#ffe08a', 5, true);
cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(R + Math.cos(me.dir) * 5, R + Math.sin(me.dir) * 5); cx.lineTo(R + Math.cos(me.dir + 2.5) * 4, R + Math.sin(me.dir + 2.5) * 4); cx.lineTo(R + Math.cos(me.dir - 2.5) * 4, R + Math.sin(me.dir - 2.5) * 4); cx.fill();
}
card(title , body , buttons , picture = null) {
const shown = performance.now(), box = h('div', { class: 'g-card', role: 'dialog', tabindex: '-1', 'aria-label': title, 'aria-describedby': 'g-cardtext', onkeydown: (e) => { if ((e ).key === 'Enter' && e.target === box && buttons.length === 1) box.querySelector('button') .click(); } }, picture && h('div', { class: 'g-pic' }, picture), h('h2', {}, title), h('p', { id: 'g-cardtext' }, body), ...buttons.map(([label, f], i) => h('button', { class: i ? 'btn' : 'btn btn-primary', type: 'button', onclick: (e) => { if ((e ).detail === 0 && performance.now() - shown < 900) return; if (performance.now() - shown < 250) return; box.remove(); f(); } }, label)));
this.layer.append(box); box.focus({ preventScroll: true });
}
autoBox = null; autoMost = [1, 1];
auto(take ) {
this.autoBox?.remove(); this.autoBox = null; if (!take) return; this.autoMost = [1, 1]; const side = (cls ) => h('div', { class: `g-side ${cls}` }, h('b', {}, '0'), h('i', {}));
this.autoBox = h('div', { class: 'g-card g-auto', role: 'dialog', 'aria-label': g('auto.title') }, h('h2', {}, g('auto.title')), side('us'), side('them'), h('p', {}, ''), h('button', { class: 'btn', type: 'button', onclick: take }, g('auto.take'))); this.layer.append(this.autoBox);
}
autoNow(us , them , secs ) { const b = this.autoBox; if (!b) return; [us, them].forEach((n, i) => { this.autoMost[i] = Math.max(this.autoMost[i] , n); const q = b.children[1 + i] ; q.firstElementChild .textContent = `${g(i ? 'plan.them' : 'plan.us')} ${n}`; (q.lastElementChild ).style.transform = `scaleX(${n / this.autoMost[i] })`; }); b.children[3] .textContent = g('auto.time', { s: Math.round(secs) }); }
get hasCard() { return this.layer.childElementCount > 0; }
destroy() { this.root.remove(); document.body.classList.remove('playing'); }
}
