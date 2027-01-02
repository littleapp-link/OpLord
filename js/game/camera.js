/*! OpLord (c) 2026 littleapp.link */
import { Quake, shakeBy } from './feel.js';
export const PX = 8;
export class Camera {
x = 0; y = 0; scale = 4; w = 1; h = 1;
cssW() { return this.cv.clientWidth; }
want = 4; t = 0; quake = new Quake();
cv ;
constructor(cv ) { this.cv = cv; }
fit(fast , dt ) {
const dpr = window.devicePixelRatio || 1, short = Math.min(this.cv.clientWidth, this.cv.clientHeight) * dpr;
const base = Math.max(1, Math.round(short / (short / dpr > 600 ? 300 : 185)));
this.want = fast ? Math.max(1, base - (base > 2 ? Math.max(1, Math.round(base * 0.25)) : 0)) : base;
if ((this.t += dt) > 0.12 || this.scale === 0) { this.t = 0; this.scale += Math.sign(this.want - this.scale); }
if (Math.abs(this.scale - base) > base) this.scale = base;
const w = Math.ceil((this.cv.clientWidth * dpr) / this.scale), h = Math.ceil((this.cv.clientHeight * dpr) / this.scale);
if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
this.w = w; this.h = h;
}
lx = 0; ly = 0;
follow(x , y , vx , vy , dt , snap = false, lean = null) {
const room = (d , half , keep ) => { const most = Math.max(0, half / PX - keep), want = Math.abs(d) - most; return want <= 0 ? 0 : Math.sign(d) * Math.min(want, most); }, q = 1 - Math.exp(-dt * 3);
this.lx += ((lean ? room(lean.x - x, this.w / 2, 4) : 0) - this.lx) * q; this.ly += ((lean ? room(lean.y - y, this.h / 2, 9) : 0) - this.ly) * q;
const k = snap ? 1 : 1 - Math.exp(-dt * 6), tx = x + vx * 0.45 + this.lx, ty = y + vy * 0.45 + 1.5 + this.ly;
this.x += (tx - this.x) * k; this.y += (ty - this.y) * k;
}
shake(n , a ) { this.quake.add(n * shakeBy(), a); }
sway(dt ) { this.quake.tick(dt); }
corner() {
return [Math.round(this.x * PX - this.w / 2) + this.quake.x, Math.round(this.y * PX - this.h / 2) + this.quake.y];
}
toPage(x , y ) { const [cx, cy] = this.corner(); return [((x * PX - cx) / this.w) * this.cv.clientWidth, ((y * PX - cy) / this.h) * this.cv.clientHeight]; }
toWorld(clientX , clientY ) {
const r = this.cv.getBoundingClientRect(), [cx, cy] = this.corner();
return [(cx + ((clientX - r.left) / r.width) * this.w) / PX, (cy + ((clientY - r.top) / r.height) * this.h) / PX];
}
}
