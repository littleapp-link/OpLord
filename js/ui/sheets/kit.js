/*! OpLord (c) 2026 littleapp.link */
import { YOU } from '../../core/campaign/types.js';
import { eliteName } from '../../core/campaign/band.js';
import { armsOf } from '../../core/fight/muster.js';
import { person } from '../../art/index.js';
import { FACTION_COLOR, K, WHITE } from '../../art/palette.js';
import { CLASSES, FACTIONS, GEAR, WEAPONS } from '../../data/tables.js';
import { h } from '../../dom.js';
import { lettersOf, nameIn } from '../../i18n/game.js';
import { s, sIf, } from '../../i18n/sheets.js';
export class Sheet {
root ; ctx ; play ; lang ; tab ;
stack ; box ; msg ; askBox = null; timer = 0; back ; evText ;
constructor(host , ctx , draw , tab , evText ) {
this.ctx = ctx; this.play = ctx.play; this.lang = ctx.lang; this.tab = tab; this.evText = evText; this.back = document.activeElement;
this.box = h('div', { class: 's-sheet', role: 'dialog', 'aria-modal': 'true', tabindex: '-1' });
this.msg = h('p', { class: 's-msg', 'aria-live': 'polite' });
this.root = h('div', { class: 's-wrap', onclick: (e) => { if (e.target === this.root) this.ctx.close(); } }, this.box);
this.stack = [{ draw: draw(this), top: 0 }];
window.addEventListener('keydown', this.onKey, true); host.append(this.root);
}
get c() { return this.play.c; }
destroy() { clearTimeout(this.timer); window.removeEventListener('keydown', this.onKey, true); this.root.remove(); if (this.back instanceof HTMLElement && this.back.isConnected) this.back.focus({ preventScroll: true }); }
onKey = (e ) => { if (document.querySelector('.g-film')) return;
e.stopPropagation();
if (e.key === 'Escape') { e.preventDefault(); if (this.askBox) this.unask(); else if (this.stack.length > 1) this.pop(); else this.ctx.close(); return; }
if (e.key !== 'Tab') return;
const all = [...(this.askBox ?? this.box).querySelectorAll ('button, input, textarea, [tabindex="0"]')].filter((q) => q.offsetParent !== null), first = all[0], last = all[all.length - 1], now = document.activeElement;
if (!first || !last) return;
if (!all.includes(now ) || (e.shiftKey ? now === first : now === last)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
};
hush() { clearTimeout(this.timer); this.msg.className = 's-msg'; }
push(draw ) { this.hush(); this.keep(); this.stack.push({ draw, top: 0 }); this.render(true); }
pop() { this.hush(); this.stack.pop(); this.render(true); }
goTab(id ) { this.hush(); this.tab = id; this.stack = [{ draw: this.stack[0] .draw, top: 0 }]; this.render(); }
keep() { const at = this.stack[this.stack.length - 1] ; at.top = this.box.querySelector('.s-body')?.scrollTop ?? 0; }
render(moved = false) {
const old = [...this.box.querySelectorAll('button, input')], at = old.indexOf(document.activeElement );
if (!moved && this.box.firstChild) this.keep();
let v = this.stack[this.stack.length - 1] .draw();
while (!v && this.stack.length > 1) { this.stack.pop(); v = this.stack[this.stack.length - 1] .draw(); }
if (!v) { this.ctx.close(); return; }
const deep = this.stack.length > 1, title = h('h2', { id: 's-title' }, v.title);
const body = h('div', { class: v.full ? 's-body full' : 's-body' }, ...v.body);
this.box.setAttribute('aria-labelledby', 's-title'); this.box.classList.toggle('wide', !!v.wide);
this.box.replaceChildren(
h('header', { class: 's-head' }, deep && h('button', { class: 's-ico', type: 'button', 'aria-label': s('back'), onclick: () => this.pop() }, '‹'), title,
h('span', { class: 's-purse' }, s('chits', { n: num(this.c.hero.chits) })), h('button', { class: 's-ico', type: 'button', 'aria-label': s('close'), onclick: () => this.ctx.close() }, '✕')),
...(v.tabs && !deep ? [h('div', { class: 's-tabs', role: 'tablist' }, ...v.tabs.map(([id, label]) => h('button', { type: 'button', role: 'tab', 'aria-selected': id === this.tab ? 'true' : 'false', onclick: () => this.goTab(id) }, label)))] : []),
body, ...(v.foot ? [h('footer', { class: 's-foot' }, ...v.foot)] : []), this.msg);
body.scrollTop = this.stack[this.stack.length - 1] .top;
const now = [...this.box.querySelectorAll ('button, input')];
if (moved || at < 0 || !now[at]) this.box.focus({ preventScroll: true }); else now[at] .focus({ preventScroll: true });
}
say(text , tone = 'plain') {
this.msg.textContent = text; this.msg.className = `s-msg on ${tone}`; clearTimeout(this.timer);
this.timer = window.setTimeout(() => { this.msg.className = 's-msg'; }, 2500 + text.length * 40);
}
why(code ) { this.say(whyText(code), 'bad'); }
did (d , text , touch = null) {
if (!d.ok) { this.why(d.why); this.render(); return false; }
if (touch === 'gear') this.play.refit();
if (touch) this.play.muster();
if ('evs' in d) for (const e of d.evs ) if (e.k === 'won' || e.k === 'ending') this.ctx.ending(e);
const told = 'evs' in d ? (d.evs ).filter((e) => e.k !== 'won' && e.k !== 'ending').map(this.evText).filter((q) => q !== null) : [], own = text === undefined ? [] : [typeof text === 'string' ? text : text(d)];
const evs = told.length > 3 ? told.filter((q) => q.tone !== 'plain').slice(0, 3) : told, lines = [...own, ...evs.map((q) => q.text)];
this.render();
if (lines.length) this.say(lines.join('\n'), evs.some((q) => q.tone === 'bad') ? 'bad' : 'good');
return true;
}
ask(title , body , ok , then , calm = false) {
this.unask();
const no = h('button', { class: 's-btn', type: 'button', onclick: () => this.unask() }, s('cancel'));
this.askBox = h('div', { class: 's-askwrap', onclick: (e) => { if (e.target === this.askBox) this.unask(); } }, h('div', { class: 's-ask', role: 'alertdialog', 'aria-label': title }, h('h3', {}, title), h('p', {}, body),
h('div', { class: 's-pair' }, no, h('button', { class: calm ? 's-btn primary' : 's-btn danger', type: 'button', onclick: () => { this.unask(); then(); } }, ok))));
this.box.append(this.askBox); no.focus();
}
unask() { if (this.askBox) { this.askBox.remove(); this.askBox = null; this.box.focus({ preventScroll: true }); } }
dry (f ) { return f(structuredClone(this.c)); }
name = (n ) => nameIn(this.lang, n);
powerName = (p ) => (p === YOU ? this.c.hero.power || s('yourPower') : this.name(FACTIONS[p] .name));
}
export const num = (n ) => Math.round(n).toLocaleString('en').replace('-', '−');
export const signed = (n ) => (n < 0 ? `−${num(-n)}` : `+${num(n)}`);
export const pct = (n ) => `${Math.round(n * 100)}%`;
export const whyText = (code ) => sIf(`why.${code}`) ?? s('why.none');
export const classOf = (id ) => CLASSES.find((k) => k.id === id);
export const className = (lang , id ) => { const k = classOf(id); return k ? nameIn(lang, k.name) : s('rookie'); };
export const manName = (lang , m ) => { const e = eliteName(m); return e ? nameIn(lang, e) : className(lang, m.cls); };
export const fromName = (lang , from ) => (from < 0 ? s('militia') : nameIn(lang, FACTIONS[from] .name));
export const rankName = (rank ) => s((['rank.0', 'rank.1', 'rank.2', 'rank.3'] )[rank] ?? 'rank.0');
export const itemName = (lang , id ) => { const w = WEAPONS.find((q) => q.id === id) ?? GEAR.find((q) => q.id === id); return w ? nameIn(lang, w.name) : sIf(`good.${id}`) ?? id; };
export const clockText = (secs ) => `${Math.floor(Math.max(0, secs) / 60)}:${String(Math.floor(Math.max(0, secs) % 60)).padStart(2, '0')}`;
export function btn(sh , text , on , o = {}) {
return h('button', { class: `s-btn ${o.kind ?? ''}`, type: 'button', 'aria-disabled': o.off ? 'true' : undefined, 'aria-label': o.label, onclick: () => (o.off ? sh.say(o.off, 'bad') : on()) }, text);
}
export function row(o ) {
const kids = [o.icon && h('span', { class: 's-pic' }, o.icon), h('span', { class: 's-main' }, h('b', {}, o.title), o.sub != null && o.sub !== '' && h('span', { class: 's-sub' }, o.sub), o.more), o.end != null && h('span', { class: 's-end' }, o.end), o.on && o.press === undefined && h('i', { class: 's-go', 'aria-hidden': 'true' }, '›')];
return o.on ? h('button', { class: `s-row ${o.cls ?? ''}`, type: 'button', 'aria-pressed': o.press === undefined ? undefined : String(o.press), onclick: o.on }, ...kids) : h('div', { class: `s-row ${o.cls ?? ''}` }, ...kids);
}
export const head = (text , end ) => h('h3', { class: 's-h' }, text, end != null && h('span', {}, end));
export const note = (text , tone = '') => h('p', { class: `s-note ${tone}` }, text);
export const bar = (share , cls = '') => h('span', { class: `s-bar ${cls}`, 'aria-hidden': 'true' }, h('i', { style: `transform:scaleX(${Math.max(0, Math.min(1, share)).toFixed(3)})` }));
export const dots = (rank ) => h('span', { class: 's-dots', role: 'img', 'aria-label': rankName(rank) }, '●'.repeat(rank) + '○'.repeat(3 - rank));
export const mark = (text , tone = '') => h('span', { class: `s-mark ${tone}` }, text);
export const facts = (...list ) => h('dl', { class: 's-facts' }, ...list.filter((q) => !!q).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b))));
export function change(label , a , b , show = num, lowGood = false) {
if (show(a) === show(b)) return null;
const good = b > a !== lowGood;
return h('span', { class: `s-chg ${good ? 'good' : 'bad'}` }, `${label} `, h('b', {}, `${show(a)} → ${show(b)}`), good ? ' ▲' : ' ▼');
}
export const pick = (list ) =>
h('div', { class: 's-pick', role: 'group' }, ...list.map((q) => h('button', { type: 'button', 'aria-pressed': q.sel ? 'true' : 'false', onclick: q.on }, q.label, q.sub && h('small', {}, q.sub))));
export function pic(sp , scale = 2) {
const cv = h('canvas', { width: sp.cv.width, height: sp.cv.height, 'aria-hidden': 'true', style: `width:${sp.cv.width * scale}px;height:${sp.cv.height * scale}px` });
cv.getContext('2d') .drawImage(sp.cv, 0, 0); return cv;
}
export const figure = (m , officer = false, scale = 2) =>
pic(person({ side: m.from >= 0 ? FACTIONS[m.from] .id : 'militia', cls: officer ? 'officer' : m.cls, weapon: armsOf(m.cls, m.rank)[0] ?? null, variant: (m.variant ?? 0) & 7, mine: true, rank: Math.min(3, m.rank) }, 'front', 'walk0'), scale);
export const colorOf = (p ) => FACTION_COLOR[p === YOU ? 'you' : FACTIONS[p] .id] ?? K;
export const inkOn = (hex ) => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 120 ? K : WHITE; };
export const signOf = (lang , p ) => (lang === 'en' ? lettersOf(FACTIONS[p] ) : FACTIONS[p] .badge);
export function plate(sh , p ) { const col = colorOf(p), ch = p === YOU ? sh.c.hero.banner.mark || (sh.lang === 'en' ? '★' : '我') : signOf(sh.lang, p); return h('span', { class: 's-plate', lang: sh.lang, 'aria-hidden': 'true', style: `background:${col};color:${inkOn(col)}` }, ch); }
export function groups(men , byPower = false) {
const m = new Map ();
for (const q of men) { const from = byPower ? q.from : -1, k = `${q.cls}|${q.rank}|${from}`, g = m.get(k); if (g) g.men.push(q); else m.set(k, { cls: q.cls, rank: q.rank, from: q.from, men: [q] }); }
return [...m.values()].sort((a, b) => b.rank - a.rank || CLASSES.findIndex((k) => k.id === a.cls) - CLASSES.findIndex((k) => k.id === b.cls));
}
export const spare = (men , not ) => [...men].filter((m) => m.cls !== not.cls || m.rank !== not.rank).sort((a, b) => a.rank - b.rank || a.xp - b.xp || a.id - b.id)[0];
export function moveRows(sh , men , room , verb , sign , move , swap ) {
return groups(men).map((g) => {
const best = [...g.men].sort((a, b) => b.xp - a.xp), few = Math.min(best.length, Math.max(1, room)), name = className(sh.lang, g.cls), off = room < 1 ? whyText('full') : null;
const go = (n ) => btn(sh, sign + n, () => move(best.slice(0, n).map((q) => q.id)), { kind: 'small', off, label: s(verb, { n, name }) });
const other = off && swap ? spare(swap.with, best[0] ) : undefined; if (other) { const them = className(sh.lang, other.cls); return row({ icon: figure(g), title: `${name} ×${g.men.length}`, sub: h('span', {}, dots(g.rank), ` ${s('swap.for', { name: them })} `, dots(other.rank)), end: btn(sh, s('swap.go'), () => sh.did(swap .go(best[0] .id, other.id), s('swap.done', { a: name, b: them }), 'men'), { kind: 'small', label: `${s('swap.go')}: ${name}, ${them}` }) }); }
return row({ icon: figure(g), title: `${name} ×${g.men.length}`, sub: dots(g.rank), end: h('span', { class: 's-pair' }, go(1), few > 1 && go(few)) });
});
}
