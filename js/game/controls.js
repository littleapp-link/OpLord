/*! OpLord (c) 2026 littleapp.link */
import { NO_INPUT, } from '../core/fight/types.js';
const HOLD = 0.45, DRAG = 22;
export class Controls {
keys = new Set (); cmds = []; off = new AbortController();
stick = null; sx = 0; sy = 0;
atk = null;
blockHeld = false; blockTap = false; mouse = null;
gun = false;
full = false; guard = 1; hold = null; moved = [0, 0]; movedT = 0;
pick = () => false; tap = null;
button ; nub ; aimFrom ;
constructor(field , attack , block , base , nub , aimFrom ) {
this.button = attack; this.nub = nub; this.aimFrom = aimFrom;
const sig = { signal: this.off.signal }, touch = (e ) => e.pointerType !== 'mouse';
field.addEventListener('pointerdown', (e) => {
if (touch(e)) {
this.tap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
if (this.stick || e.clientX > innerWidth * 0.55) return;
this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; base.style.left = `${e.clientX}px`; base.style.top = `${e.clientY}px`; base.classList.add('on'); field.setPointerCapture(e.pointerId); return;
}
if (e.button === 2) this.blockHeld = this.blockTap = true;
if (e.button === 0) this.pick(e.clientX, e.clientY, false);
if (e.button === 0) this.press(e.pointerId, e.clientX, e.clientY, true);
}, sig);
attack.addEventListener('pointerdown', (e) => { e.preventDefault(); attack.setPointerCapture(e.pointerId); this.press(e.pointerId, e.clientX, e.clientY, false); attack.classList.add('on'); }, sig);
block.addEventListener('pointerdown', (e) => { e.preventDefault(); block.setPointerCapture(e.pointerId); this.blockHeld = this.blockTap = true; this.hold = { id: e.pointerId, x: e.clientX, y: e.clientY }; block.classList.add('on'); }, sig);
window.addEventListener('pointermove', (e) => {
if (this.stick?.id === e.pointerId) { const dx = e.clientX - this.stick.x, dy = e.clientY - this.stick.y, d = Math.hypot(dx, dy), k = Math.min(1, d / 48) / (d || 1); this.sx = dx * k; this.sy = dy * k; nub.style.transform = `translate(${this.sx * 34}px, ${this.sy * 34}px)`; }
if (this.atk?.id === e.pointerId) { this.atk.dx = e.clientX - this.atk.x; this.atk.dy = e.clientY - this.atk.y; }
if (this.hold?.id === e.pointerId && Math.hypot(e.clientX - this.hold.x, e.clientY - this.hold.y) > 14) this.guard = side(e.clientX - this.hold.x, e.clientY - this.hold.y);
if (!touch(e)) { if (this.mouse) { const now = performance.now(), keep = now - this.movedT > 160 ? 0 : 0.8; this.moved = [this.moved[0] * keep + e.clientX - this.mouse[0], this.moved[1] * keep + e.clientY - this.mouse[1]]; this.movedT = now; if (this.blockHeld && Math.hypot(...this.moved) > 12) this.guard = side(...this.moved); } this.mouse = [e.clientX, e.clientY]; }
}, sig);
const up = (e ) => {
if (this.tap?.id === e.pointerId) { const q = this.tap; this.tap = null; if (e.type === 'pointerup' && performance.now() - q.t < 280 && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 14 && this.pick(q.x, q.y, true)) this.cmds.push({ k: 'attack', move: 'slash', a: null }); }
if (this.stick?.id === e.pointerId) { this.stick = null; this.sx = this.sy = 0; nub.style.transform = ''; base.classList.remove('on'); }
if (this.atk?.id === e.pointerId) { if (e.type === 'pointerup') this.release(); this.atk = null; attack.classList.remove('on'); }
if (!touch(e) ? e.button === 2 : e.target === block) { this.blockHeld = false; this.hold = null; block.classList.remove('on'); }
};
window.addEventListener('pointerup', up, sig); window.addEventListener('pointercancel', up, sig);
field.addEventListener('contextmenu', (e) => e.preventDefault(), sig);
window.addEventListener('blur', () => { this.keys.clear(); this.blockHeld = false; this.atk = null; attack.classList.remove('on'); }, sig);
window.addEventListener('keydown', (e) => { if (e.repeat && e.code === 'Space' && !onCard(e)) e.preventDefault(); if (e.repeat || e.ctrlKey || e.metaKey) return; this.keys.add(e.code); if (e.code === 'KeyX') this.blockTap = true; if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return; const c = KEY[e.code]; if (e.code === 'KeyQ') { this.wheel = 1; return; } if (c) { this.cmds.push(c); e.preventDefault(); } if (e.code === 'Space' && !onCard(e)) { if (!this.atk) { this.press(KEYS, 0, 0, false); attack.classList.add('on'); } e.preventDefault(); } if (e.code.startsWith('Arrow')) e.preventDefault(); }, sig);
window.addEventListener('keyup', (e) => { this.keys.delete(e.code); if (e.code !== 'Space') return; if (!onCard(e)) e.preventDefault(); if (this.atk?.id === KEYS) { this.release(); this.atk = null; attack.classList.remove('on'); } }, sig);
field.addEventListener('wheel', (e) => { this.wheel = Math.sign(e.deltaY); }, { ...sig, passive: true });
}
wheel = 0;
pointAngle() { return this.mouse ? this.aimFrom(this.mouse[0], this.mouse[1]) : null; }
press(id , x , y , world ) { this.atk = { id, x, y, t: performance.now(), dx: 0, dy: 0, world, n: 0 }; if (this.gun && (world || id === KEYS)) this.fire(); }
get dragged() { return !!this.atk && !this.atk.world && Math.hypot(this.atk.dx, this.atk.dy) > DRAG; }
fire() {
const a = this.atk , d = this.dragged; a.n++;
this.cmds.push({ k: 'attack', move: 'slash', a: a.world ? this.pointAngle() : d ? Math.atan2(a.dy, a.dx) : null, ...(d ? { on: -1 } : {}) });
}
strike(heavy ) {
const a = this.atk , d = this.dragged, angle = a.world ? this.pointAngle() : d ? Math.atan2(a.dy, a.dx) : null; a.n++;
if (this.full) { const way = a.world ? (performance.now() - this.movedT < 220 && Math.hypot(...this.moved) > 6 ? side(...this.moved) : 1 + (this.alt = !this.alt ? 1 : 0)) : d ? side(a.dx, a.dy) : 1 + (this.alt = !this.alt ? 1 : 0); this.cmds.push({ k: 'attack', move: heavy ? 'heavy' : way === 3 ? 'thrust' : 'slash', a: a.world ? angle : null, way: heavy ? 0 : way }); return; }
this.cmds.push({ k: 'attack', move: d || this.keys.has('ShiftLeft') ? 'thrust' : heavy ? 'heavy' : 'slash', a: angle, ...(d ? { on: -1 } : {}) });
}
release() { if (this.atk .n) return; if (this.gun) this.fire(); else this.strike(performance.now() - this.atk .t > HOLD * 1000); }
alt = 0;
push(c ) { this.cmds.push(c); }
heavy() { return this.atk && !this.gun ? Math.min(1, (performance.now() - this.atk.t) / (HOLD * 1000)) : 0; }
take() {
const k = (a , b ) => (this.keys.has(a) || this.keys.has(b) ? 1 : 0);
let mx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), my = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp');
const n = Math.hypot(mx, my), walk = this.keys.has('KeyC') ? 0.6 : 1; if (n) { mx = (mx / n) * walk; my = (my / n) * walk; } else { mx = this.sx; my = this.sy; }
if (this.atk) { const t = performance.now() - this.atk.t; if (this.gun) { if (t > 250) this.fire(); } else if (t > HOLD * 1000) { this.strike(true); this.atk.t = performance.now(); } }
const cmds = this.cmds, tapped = this.blockTap; this.cmds = []; this.blockTap = false;
return { mx, my, block: tapped || this.blockHeld || this.keys.has('KeyX'), cmds, ...(this.full ? { guard: this.guard } : {}) };
}
drop() { this.cmds = []; this.blockTap = false; if (this.atk) { this.atk = null; this.button.classList.remove('on'); } return NO_INPUT; }
destroy() { this.off.abort(); this.nub.style.transform = ''; }
}
const KEYS = -7;
const onCard = (e ) => e.target instanceof HTMLElement && !!e.target.closest('.g-card button, .g-orders, .g-chip');
const side = (dx , dy ) => (Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 0 : 3) : dx < 0 ? 1 : 2);
const KEY = { KeyF: { k: 'mount' }, KeyE: { k: 'heal' }, KeyR: { k: 'reload' } };
