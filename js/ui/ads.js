/*! OpLord (c) 2026 littleapp.link */
import { h } from '../dom.js';
import { t } from '../i18n/index.js';
import { ADSENSE, ADSENSE_SRC, isTestHost, } from '../core/ads.js';
import { href } from '../core/route.js';
const KEY = 'OpLord.ads';
export function readConsent() {
try { return localStorage.getItem(KEY) === 'yes' ? 'yes' : null; } catch { return null; }
}
export function writeConsent(v ) {
try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch { }
}
export function loadAdSense() {
if (document.querySelector(`script[src="${ADSENSE_SRC}"]`)) return;
const s = document.createElement('script');
s.async = true;
s.src = ADSENSE_SRC;
s.crossOrigin = 'anonymous';
document.head.append(s);
}
export function consentGate(onAllow ) {
return h('main', { class: 'page gate' },
h('h1', {}, t('gate.title')),
h('p', { class: 'lead' }, t('gate.body')),
h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { writeConsent('yes'); loadAdSense(); onAllow(); } }, t('gate.allow')),
h('p', {}, h('a', { href: href('privacy') }, t('gate.privacy'))));
}
export function adSlot(place ) {
const ins = h('ins', {
class: 'adsbygoogle', 'data-ad-client': ADSENSE.client, 'data-ad-slot': ADSENSE.slot,
'data-ad-format': 'auto', 'data-full-width-responsive': 'true', 'data-adtest': isTestHost(location.hostname) ? 'on' : undefined,
});
const box = h('aside', { class: 'ad-slot', 'aria-label': t('ads.label'), 'data-place': place }, h('p', { class: 'ad-label muted' }, t('ads.label')), ins);
queueMicrotask(() => {
try { const w = window ; (w.adsbygoogle ??= []).push({}); } catch { }
});
return box;
}
