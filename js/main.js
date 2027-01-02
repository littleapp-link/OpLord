/*! OpLord (c) 2026 littleapp.link. All rights reserved. Not open source: see LICENSE.txt */
import { h, mount } from './dom.js';
import { getLang, setLang, t } from './i18n/index.js';
import { savedLang, saveLang } from './prefs.js';
import { href, parseRoute, } from './core/route.js';
import { needsConsent, showsAd } from './core/ads.js';
import { COPYRIGHT, OWNER, isCopy } from './core/owner.js';
import { httpsTarget } from './core/https.js';
import { adSlot, consentGate, loadAdSense, readConsent, writeConsent } from './ui/ads.js';
const secure = httpsTarget(location);
if (secure) location.replace(secure);
const copied = isCopy(location.hostname, window.top !== window.self);
const app = document.getElementById('app') ;
function page(route ) {
switch (route.page) {
case 'home':
return titlePage();
case 'help':
return h('main', { class: 'page' }, h('h1', {}, t('help.title')), h('p', {}, t('help.body')), h('p', {}, t('help.lead')), h('p', {}, t('help.rise')), h('p', {}, t('help.siege')), h('p', {}, t('help.far')), h('p', {}, t('help.pc')), h('a', { class: 'btn btn-primary btn-play', href: href('play') }, t(hasSave() ? 'home.continue' : 'home.start')));
case 'play':
return h('main', { class: 'page' }, h('p', {}, t('play.loading')));
case 'privacy':
return h('main', { class: 'page' }, h('h1', {}, t('privacy.title')), h('p', {}, t('privacy.body')),
readConsent() === 'yes' && h('button', { class: 'btn', type: 'button', onclick: () => { writeConsent(null); location.reload(); } }, t('privacy.withdraw')),
h('h2', {}, t('legal.title')), h('p', {}, `${COPYRIGHT}. `, t('legal.body')), h('p', {}, h('a', { href: 'LICENSE.txt' }, t('legal.full'))));
case 'notFound':
return h('main', { class: 'page' }, h('h1', {}, t('notFound.title')), h('a', { href: href('home') }, t('notFound.back')));
}
}
const hasSave = () => { try { return ['auto', '1', '2', '3'].some((k) => localStorage.getItem(`OpLord.save.${k}`) !== null); } catch { return false; } };
const hasAuto = () => { try { return localStorage.getItem('OpLord.save.auto') !== null; } catch { return false; } };
let asking = false, sure = false;
function titlePage() {
const cv = h('canvas', { class: 'title-art', 'aria-hidden': 'true' }), saved = hasSave();
void import('./art/index.js').then(({ title }) => {
const grain = () => Math.max(2, Math.round(Math.min(cv.clientWidth, cv.clientHeight * 1.2) / 200));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fit = () => { const k = grain(); cv.width = Math.ceil(cv.clientWidth / k); cv.height = Math.ceil(cv.clientHeight / k); };
const draw = (now ) => { if (!cv.isConnected) return; if (cv.clientWidth && (Math.abs(cv.width * grain() - cv.clientWidth) > 8 || Math.abs(cv.height * grain() - cv.clientHeight) > 8)) fit(); title(cv, calm ? 1 : now / 1000); cv.classList.add('on'); if (!calm) requestAnimationFrame(draw); };
if (cv.isConnected) { fit(); requestAnimationFrame(draw); }
}).catch(() => {});
const yes = h('a', { class: 'btn btn-play', href: href('play', 'new'), onclick: () => { sure = true; } }, t('home.sureYes')), front = h('div', { class: 'title-front' },
h('h1', {}, t('app.name')), h('p', { class: 'lead' }, t('app.tagline')),
saved && h('a', { class: 'btn btn-primary btn-play', href: href('play') }, t('home.continue')),
h('a', { class: saved ? 'btn btn-play' : 'btn btn-primary btn-play', href: href('play', 'new') }, t('home.new')),
h('a', { class: 'btn btn-play title-help', href: href('help') }, t('home.help')));
const ask = () => { const no = h('button', { class: 'btn btn-primary btn-play', type: 'button', onclick: () => render() }, t('home.sureNo')); front.replaceChildren(h('h1', {}, t('app.name')), h('p', { class: 'lead', role: 'alert' }, t('home.sure')), no, yes); requestAnimationFrame(() => no.focus()); };
if (asking) { asking = false; ask(); }
return h('main', { class: 'title' }, cv, front);
}
let stop = null, asked = 0;
async function play() {
if (parseRoute(location.hash).params[0] === 'new' && hasAuto() && !sure) { asking = true; history.replaceState(null, '', href('home')); render(); return; }
const mine = ++asked, box = h('div', {});
mount(app, h('main', { class: 'page' }, h('p', {}, t('play.loading'))));
try {
const { startGame } = await import('./game/main.js');
if (mine !== asked) return;
app.append(box);
const how = parseRoute(location.hash).params[0] === 'new' ? 'new' : 'continue';
const end = await startGame(box, getLang(), () => { location.hash = href('home'); }, how);
if (how === 'new') { sure = false; history.replaceState(null, '', href('play')); }
if (mine !== asked) end(); else stop = end;
} catch (e) {
console.warn(e);
if (mine === asked) mount(app, h('main', { class: 'page' }, h('p', {}, t('play.failed')), h('button', { class: 'btn btn-primary', type: 'button', onclick: () => void play() }, t('play.retry')), h('p', {}, h('a', { href: href('home') }, t('notFound.back')))));
}
}
function main(route ) {
if (needsConsent(readConsent(), route.page)) return consentGate(render);
const el = page(route);
const out = route.page === 'home' ? h('div', { class: 'home' }, el) : el;
if (showsAd(route.page)) out.append(adSlot(route.page));
return out;
}
function render() {
stop?.(); stop = null; asked++; document.body.classList.remove('at-home');
if (!copied && parseRoute(location.hash).page === 'play' && !needsConsent(readConsent(), 'play')) { document.title = t('app.name'); void play(); return; }
if (copied) { mount(app, h('main', { class: 'page' }, h('h1', {}, t('copy.title')), h('p', {}, t('copy.body')), h('a', { class: 'btn btn-primary btn-play', href: OWNER.home, target: '_top', rel: 'noopener noreferrer' }, t('copy.go')), h('p', { class: 'muted' }, COPYRIGHT))); return; }
document.documentElement.lang = getLang() === 'zh-HK' ? 'zh-Hant-HK' : 'en';
document.title = t('app.name');
const toggle = h('button', {
class: 'btn btn-ghost', type: 'button', 'aria-label': t('lang.switchLabel'),
onclick: async () => { const next = getLang() === 'en' ? 'zh-HK' : 'en'; await setLang(next); saveLang(next); render(); },
}, t('lang.switch'));
mount(app,
h('header', { class: 'bar' }, h('a', { class: 'brand', href: href('home') }, t('app.name')), toggle),
main(parseRoute(location.hash)),
h('footer', { class: 'bar muted' },
h('a', { href: href('privacy') }, t('nav.privacy')),
h('a', { href: 'https://littleapp.link/', rel: 'noopener noreferrer' }, t('nav.more')), h('span', {}, COPYRIGHT), parseRoute(location.hash).page === 'home' && h('span', {}, t('home.fiction'))));
document.body.classList.toggle('at-home', !needsConsent(readConsent(), parseRoute(location.hash).page) && parseRoute(location.hash).page === 'home');
}
window.addEventListener('hashchange', render);
await setLang(savedLang()).catch(() => setLang('en'));
if (!copied && readConsent() === 'yes') loadAdSense();
render();
if (!copied) setTimeout(() => void import('./game/main.js').catch(() => {}), 700);
if (!copied && 'serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => { void navigator.serviceWorker.register('sw.js').catch(() => {}); });
