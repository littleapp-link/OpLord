/*! OpLord (c) 2026 littleapp.link */
import { levelIs, setLevel } from '../../core/campaign/level.js';
import { h } from '../../dom.js';
import { s } from '../../i18n/sheets.js';
import { itemPic } from './pics.js';
import { btn, head, note, row, } from './kit.js';
const text = (sh ) => {
let typed = '';
return () => {
const out = h('textarea', { readonly: true, rows: 4, 'aria-label': s('menu.export') }), into = h('textarea', { rows: 4, 'aria-label': s('menu.import'), oninput: () => { typed = into.value; } });
out.value = sh.ctx.save.exportText(); into.value = typed;
const copy = async () => { try { await navigator.clipboard.writeText(out.value); sh.say(s('menu.copied'), 'good'); } catch { out.focus(); out.select(); sh.say(s('menu.copyHand')); } };
return { title: s('menu.move'), body: [head(s('menu.export')), note(s('menu.exportHow')), out, btn(sh, s('menu.copy'), () => void copy()), head(s('menu.import')), note(s('menu.importHow')), into,
btn(sh, s('menu.open'), () => (typed.trim() ? sh.ask(s('menu.loadQ'), s('menu.loadBody'), s('menu.open'), () => { if (!sh.ctx.save.importText(typed.trim())) sh.say(s('menu.badText'), 'bad'); }) : sh.say(s('menu.noText'), 'bad')))] };
};
};
const how = () => {
const touch = matchMedia('(pointer: coarse)').matches, list = touch ? (['how.move', 'how.fight', 'how.charge', 'how.lead'] ) : (['how.move.pc', 'how.fight.pc', 'how.charge', 'how.lead.pc'] );
return { title: s('menu.how'), body: [note(s('how.map')), ...list.map((k) => note(s(k))), head(s('how.head')), ...(['how.full', 'how.money', 'how.army', 'how.sites', 'how.down', 'how.win'] ).map((k) => note(s(k)))] };
};
export const menu = (sh ) => () => {
const save = sh.ctx.save, can = sh.play.canSave(), on = sh.ctx.mute.on();
const feel = sh.ctx.feel, flip = (pic , title , on1 , turn , sub = '') => h('button', { class: 's-row', type: 'button', role: 'switch', 'aria-checked': on1 ? 'true' : 'false', onclick: () => { turn(); sh.render(); } }, h('span', { class: 's-pic' }, itemPic(pic)), h('span', { class: 's-main' }, h('b', {}, title), sub && h('span', { class: 's-sub' }, sub)), h('span', { class: 's-end' }, s(on1 ? 'menu.on' : 'menu.off')));
const slide = (which , name , off ) => {
const v = sh.ctx.mute.volumes()[which], num = h('b', { 'aria-hidden': 'true' }, `${v}%`), el = h('input', { type: 'range', min: 0, max: 100, step: 5, value: v, disabled: off, 'aria-label': name, 'aria-valuetext': `${v}%` }), set = (done ) => { num.textContent = `${el.value}%`; el.setAttribute('aria-valuetext', `${el.value}%`); sh.ctx.mute.setVolume(which, Number(el.value), done); };
el.addEventListener('input', () => set(false)); el.addEventListener('change', () => set(true)); return h('div', { class: `s-vol${off ? ' dim' : ''}` }, h('span', { 'aria-hidden': 'true' }, name), num, el);
};
const write = (id ) => { const ok = save.write(id); sh.render(); sh.say(s(ok ? 'menu.saved' : 'menu.saveFail'), ok ? 'good' : 'bad'); };
return { title: s('menu.title'), body: [
btn(sh, s('menu.continue'), () => sh.ctx.close(), { kind: 'primary' }), head(s('level.title')), h('div', { class: 's-pair', role: 'group', 'aria-label': s('level.title') }, ...(['easy', 'normal', 'hard'] ).map((l) => btn(sh, s(`level.${l}`), () => { setLevel(sh.c, l); sh.render(); }, { kind: levelIs(sh.c) === l ? 'primary' : 'small' }))), note(s(`level.${levelIs(sh.c)}.do`)),
head(s('menu.saves')), !can && note(s('menu.cannot'), 'bad'),
...save.slots().map((q) => { const auto = q.id === 'auto', name = auto ? s('menu.auto') : s('menu.slot', { id: q.id });
return row({ icon: itemPic('book'), title: name, sub: q.empty ? s('menu.empty') : q.label, end: h('span', { class: 's-pair' },
!auto && btn(sh, s('menu.save'), () => (q.empty ? write(q.id) : sh.ask(s('menu.overQ', { name }), q.label, s('menu.over'), () => write(q.id))), { kind: 'small', off: can ? null : s('menu.cannot'), label: `${s('menu.save')} ${name}` }),
!q.empty && btn(sh, s('menu.load'), () => sh.ask(s('menu.loadQ'), s('menu.loadBody'), s('menu.load'), () => save.load(q.id)), { kind: 'small', label: `${s('menu.load')} ${name}` })) }); }),
row({ icon: itemPic('letter'), title: s('menu.move'), sub: s('menu.moveSub'), on: () => sh.push(text(sh)) }), row({ icon: itemPic('poster'), title: s('menu.how'), on: () => sh.push(how) }),
h('div', { class: 's-block' }, flip('speaker', s('menu.sound'), !on, () => sh.ctx.mute.set(!on), s('menu.soundSub')), slide('sound', s('menu.soundVol'), on)),
h('div', { class: 's-block' }, flip('horn', s('menu.music'), sh.ctx.mute.music(), () => sh.ctx.mute.setMusic(!sh.ctx.mute.music())), slide('music', s('menu.musicVol'), on || !sh.ctx.mute.music())),
h('button', { class: 's-row', type: 'button', role: 'switch', 'aria-checked': sh.c.flags['fullBlock'] === 1 ? 'true' : 'false', onclick: () => { sh.c.flags['fullBlock'] = sh.c.flags['fullBlock'] === 1 ? 0 : 1; sh.render(); } }, h('span', { class: 's-pic' }, itemPic('shield')), h('span', { class: 's-main' }, h('b', {}, s('menu.full')), h('span', { class: 's-sub' }, s('menu.fullSub'))), h('span', { class: 's-end' }, s(sh.c.flags['fullBlock'] === 1 ? 'menu.on' : 'menu.off'))),
head(s('feel.shake')), h('div', { class: 's-pair', role: 'group', 'aria-label': s('feel.shake') }, ...(['off', 'weak', 'full'] ).map((l) => btn(sh, s(`feel.shake.${l}`), () => { feel.setShake(l); sh.render(); }, { kind: feel.shake() === l ? 'primary' : 'small', off: feel.still() && l !== 'off' ? s('feel.still') : null }))), feel.still() && note(s('feel.still')),
flip('goggles', s('feel.calm'), feel.calm(), () => feel.setCalm(!feel.calm()), s('feel.calmSub')), feel.canBuzz() && flip('swords', s('feel.buzz'), feel.buzz(), () => feel.setBuzz(!feel.buzz()), s('feel.buzzSub')),
btn(sh, s('menu.leave'), () => (can ? sh.ctx.leave() : sh.ask(s('menu.leaveQ'), s('menu.leaveBody'), s('menu.leave'), () => sh.ctx.leave()))),
] };
};
