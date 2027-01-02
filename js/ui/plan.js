/*! OpLord (c) 2026 littleapp.link */
import { person, rider } from '../art/index.js';
import { GROUND, K, RAID, SCARF, WHITE } from '../art/palette.js';
import { alive } from '../core/fight/combat.js';
import { PLAN, PLANS, keepIn, planOf } from '../core/fight/plan.js';
import { h } from '../dom.js';
import { g, nameIn } from '../i18n/game.js';
const FORMS = ['line', 'wall', 'wedge', 'loose'], ORDERS = ['hold', 'charge', 'follow', 'left', 'right'];
const LOW = -30, HIGH = 62;
export function openPlan(layer , play , lang , go ) {
const c = play.c, groups = play.groupsHere(); let spots = planOf(c.plan), pick = groups[0] ?? 1;
const cv = h('canvas', { class: 'p-board', tabindex: '0', 'aria-label': g('plan.board') }), presets = h('div', { class: 'p-row p-sets' }), side = h('div', { class: 'p-side' });
const box = h('div', { class: 'g-card g-plan', role: 'dialog', tabindex: '-1', 'aria-label': g('plan.title') }, h('h2', {}, g('plan.title')), h('p', {}, g('plan.help')), presets, cv, side, h('button', { class: 'btn btn-primary p-go', type: 'button', onclick: () => { box.remove(); go(); } }, g('plan.go')));
const name = (n ) => { const o = n >= 5 ? play.wings()[n - 5] : undefined; return o ? g('plan.wing', { n: nameIn(lang, o.name) }) : g(`grp.${Math.min(4, n)}` ); };
const spot = (n ) => spots.find((q) => q.g === n) ;
const change = (n , q ) => { spots = spots.map((o) => (o.g === n ? keepIn({ ...o, ...q }) : o)); c.plan = { pick: PLANS.length, own: spots.map((o) => ({ ...o })) }; play.lineUp(spots); };
const btn = (label , on , f ) => h('button', { class: `g-btn${on ? ' on' : ''}`, type: 'button', 'aria-pressed': String(on), onclick: f }, h('span', {}, label));
const draw = () => {
const cw = cv.clientWidth, ch = cv.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (!cw) return; cv.width = cw * r; cv.height = ch * r; const x = cv.getContext('2d') ; x.scale(r, r); x.imageSmoothingEnabled = false;
const k = ch / (HIGH - LOW), me = play.w.units[0] , dir = play.facingDir(), cos = Math.cos(dir), sin = Math.sin(dir), px = (y ) => cw / 2 + y * k, py = (f ) => (HIGH - f) * k;
x.fillStyle = GROUND[2] ; x.fillRect(0, 0, cw, ch); x.globalAlpha = 0.16; x.fillStyle = SCARF; x.fillRect(px(-PLAN.wide), py(PLAN.front), PLAN.wide * 2 * k, (PLAN.front - PLAN.back) * k); x.fillStyle = RAID[0] ; x.fillRect(px(-PLAN.wide), 0, PLAN.wide * 2 * k, py(34)); x.globalAlpha = 1;
const shown = [];
for (const u of play.w.units) { if (!alive(u) || u.side === 2) continue; const dx = u.x - me.x, dy = u.y - me.y, f = dx * cos + dy * sin; if (f > LOW && f < HIGH) shown.push({ u, X: px(-dx * sin + dy * cos), Y: py(f) }); }
for (const n of groups) {
const o = spot(n), us = shown.filter((q) => q.u.mine && q.u.group === n && q.u !== me), xs = us.map((q) => q.X), ys = us.map((q) => q.Y), l = Math.min(...xs) - 10, r2 = Math.max(...xs) + 10, t = Math.min(...ys) - 24, m = (l + r2) / 2; if (!us.length) continue;
if (n === pick) { x.fillStyle = 'rgba(255,255,255,.45)'; x.fillRect(l, t, r2 - l, Math.max(...ys) + 6 - t); x.strokeStyle = SCARF; x.lineWidth = 2; x.strokeRect(l, t, r2 - l, Math.max(...ys) + 6 - t); }
x.strokeStyle = n === pick ? SCARF : K; x.lineWidth = n === pick ? 3 : 2; x.globalAlpha = n === pick ? 1 : 0.6; x.beginPath();
if (o.order === 'charge') { x.moveTo(m, t - 4); x.lineTo(m, t - 40); x.moveTo(m - 7, t - 31); x.lineTo(m, t - 41); x.lineTo(m + 7, t - 31); }
if (o.order === 'left' || o.order === 'right') { const d = o.order === 'right' ? 1 : -1, ex = px(d * 8), ey = py(57), wx = px(d * 40); x.moveTo(d > 0 ? r2 : l, t + 8); x.bezierCurveTo(wx, t - 20, wx, ey + 10, ex, ey); x.moveTo(ex + d * 10, ey - 6); x.lineTo(ex, ey); x.lineTo(ex + d * 8, ey + 8); }
x.stroke(); x.globalAlpha = 1;
}
for (const { u, X, Y } of shown.sort((q, z) => q.Y - z.Y)) { const look = { side: u.look, cls: u.kind === 'officer' ? 'officer' : u.cls, weapon: u.arms[0] ?? null, variant: u.variant, mine: u.mine }, view = u.side === 1 ? 'front' : 'back', p = u.horse !== null ? rider(look, view, 'stand') : person(look, view, 'walk1'); x.drawImage(p.cv, Math.round(X - p.ax * 0.8), Math.round(Y - p.ay * 0.8), Math.round(p.cv.width * 0.8), Math.round(p.cv.height * 0.8)); }
x.font = 'bold 12px system-ui, sans-serif'; x.textAlign = 'left'; x.lineWidth = 3;
for (const n of groups) { const us = shown.filter((q) => q.u.mine && q.u.group === n && q.u !== me); if (!us.length) continue; const X = Math.max(...us.map((q) => q.X)) + 13, Y = us.reduce((a, q) => a + q.Y, 0) / us.length - 4, t = `${name(n)} ${us.length}`; x.strokeStyle = WHITE; x.strokeText(t, X, Y); x.fillStyle = K; x.fillText(t, X, Y); }
x.fillStyle = K; x.font = 'bold 13px system-ui, sans-serif'; x.textAlign = 'left'; { const way = Math.abs(cos) > Math.abs(sin) ? (cos > 0 ? 'right' : 'left') : sin > 0 ? 'down' : 'up'; x.fillText(`${g('plan.them')} · ${g(`plan.at.${way}`)}`, 8, 18); } x.fillText(g('plan.us'), 8, ch - 8);
};
const paint = () => {
const at0 = [...box.querySelectorAll('button')].indexOf(document.activeElement );
presets.replaceChildren(...[0, 1, 2, 3, 4].map((i) => btn(g(`plan.${i}` ), c.plan.pick === i, () => { c.plan = { ...c.plan, pick: i, own: i === PLANS.length && !c.plan.own.length ? spots.map((o) => ({ ...o })) : c.plan.own }; spots = planOf(c.plan); play.lineUp(spots); paint(); })));
const o = spot(pick); side.replaceChildren(h('div', { class: 'p-row' }, ...groups.map((n) => btn(name(n), n === pick, () => { pick = n; paint(); }))),
h('div', { class: 'p-row p-ord' }, h('b', {}, g('plan.order')), ...ORDERS.map((k) => btn(g(`ord.${k}`), o.order === k, () => { change(pick, { order: k }); paint(); }))),
h('div', { class: 'p-row p-ord' }, h('b', {}, g('plan.form')), ...FORMS.map((k) => btn(g(`form.${k}`), o.form === k, () => { change(pick, { form: k }); paint(); })))); draw(); if (at0 >= 0) box.querySelectorAll('button')[at0]?.focus({ preventScroll: true });
};
let hold = null; const where = (e ) => { const r = cv.getBoundingClientRect(), k = r.height / (HIGH - LOW); return { x: HIGH - (e.clientY - r.top) / k, y: (e.clientX - r.left - r.width / 2) / k, k }; };
cv.addEventListener('pointerdown', (e) => { const q = where(e), near = groups.map((n) => ({ n, d: Math.hypot(spot(n).x - q.x, spot(n).y - q.y) * q.k })).sort((a, b) => a.d - b.d)[0]; if (!near || near.d > 30) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); pick = near.n; hold = { n: pick, dx: spot(pick).x - q.x, dy: spot(pick).y - q.y }; paint(); });
cv.addEventListener('pointermove', (e) => { if (!hold) return; const q = where(e), x = Math.round(q.x + hold.dx), y = Math.round(q.y + hold.dy), o = spot(hold.n); if (x === o.x && y === o.y) return; change(hold.n, { x, y }); draw(); });
const drop = () => { if (hold) { hold = null; paint(); } }; cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
cv.addEventListener('keydown', (e) => { const m = ({ ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] } )[e.key]; if (!m) return; e.preventDefault(); const o = spot(pick); change(pick, { x: o.x + m[0], y: o.y + m[1] }); paint(); });
play.lineUp(spots); layer.append(box); paint(); box.focus({ preventScroll: true }); const see = new ResizeObserver(() => (box.isConnected ? draw() : see.disconnect())); see.observe(cv);
}
