'use strict';
/* ============================================================
 * ドット絵エンジン：外部画像を使わず、すべてコードで描く
 * ============================================================ */
const hx = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const _sh = {};
/* f>0 明るく / f<0 暗く（暗部は青紫、明部は黄に寄せる） */
function sh(c, f) {
  const k = c + f; if (_sh[k]) return _sh[k]; const a = hx(c), t = f > 0 ? [255, 246, 214] : [28, 18, 46], m = Math.abs(f);
  return _sh[k] = toHex(a.map((v, i) => v + (t[i] - v) * m));
}
const mixc = (a, b, f) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * f)); };
const hash = (x, y, n = 0) => { let h = (x * 374761393 + y * 668265263 + n * 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ---------- ピクセルバッファ（アンチエイリアスなし） ---------- */
class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); this.on = null; this.tx = 0; this.ty = 0; }
  p(x, y, c) { x = Math.floor(x) + this.tx; y = Math.floor(y) + this.ty; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; if (this.on && !this.on.has(this.d[i])) return; this.d[i] = c; }
  g(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x]; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  /* 指定した色の上にだけ描く */
  only(cs, fn) { const o = this.on; this.on = new Set(cs); fn(); this.on = o; return this; }
  poly(pt, c, e) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pt) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 = Math.max(-this.tx, Math.floor(x0)); y0 = Math.max(-this.ty, Math.floor(y0)); x1 = Math.min(this.w - 1 - this.tx, Math.ceil(x1)); y1 = Math.min(this.h - 1 - this.ty, Math.ceil(y1));
    const n = pt.length, rows = [];
    for (let y = y0; y <= y1; y++) {
      const cy = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) { const a = pt[i], b = pt[j]; if ((a[1] > cy) !== (b[1] > cy)) xs.push(a[0] + (cy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b); const row = new Set();
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(x0, Math.ceil(xs[i] - 0.5)); x <= Math.min(x1, Math.floor(xs[i + 1] - 0.5)); x++) row.add(x);
      rows.push(row);
    }
    rows.forEach((row, j) => { for (const x of row) { let col = c; if (e) { const up = rows[j - 1], dn = rows[j + 1]; if (!row.has(x - 1) || !row.has(x + 1) || !up || !up.has(x) || !dn || !dn.has(x)) col = e; } this.p(x, y0 + j, col); } });
    return this;
  }
  /* なめらかな閉曲線 */
  sp(pt, c, e) { return this.poly(spline(pt), c, e); }
  el(cx, cy, rx, ry, c, e) { const pt = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; pt.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return this.poly(pt, c, e); }
  ln(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (w === 1) this.p(Math.round(x), Math.round(y), c); else this.r(Math.round(x - w / 2), Math.round(y - w / 2), w, w, c); } return this;
  }
  /* 太さの変わる棒（腕・脚） */
  limb(x0, y0, x1, y1, a, b, c, e) { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; this.el(x0, y0, a, a, c, e); this.el(x1, y1, b, b, c, e); this.poly([[x0 + nx * a, y0 + ny * a], [x1 + nx * b, y1 + ny * b], [x1 - nx * b, y1 - ny * b], [x0 - nx * a, y0 - ny * a]], c); if (e) { this.ln(x0 + nx * a, y0 + ny * a, x1 + nx * b, y1 + ny * b, e); this.ln(x0 - nx * a, y0 - ny * a, x1 - nx * b, y1 - ny * b, e); } return this; }
  outline(c) { const o = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.d[y * this.w + x] && (this.g(x - 1, y) || this.g(x + 1, y) || this.g(x, y - 1) || this.g(x, y + 1))) o.push(y * this.w + x); for (const i of o) this.d[i] = c; return this; }
  cv() {
    const c = mk(this.w, this.h), x = c.getContext('2d'), im = x.createImageData(this.w, this.h);
    this.d.forEach((v, i) => { if (!v) return; const a = Pix.cc[v] || (Pix.cc[v] = hx(v)); im.data[i * 4] = a[0]; im.data[i * 4 + 1] = a[1]; im.data[i * 4 + 2] = a[2]; im.data[i * 4 + 3] = 255; });
    x.putImageData(im, 0, 0); return c;
  }
}
Pix.cc = {};
function spline(p, open) {
  const o = [], n = p.length; for (let i = 0; i < (open ? n - 1 : n); i++) {
    const a = p[open ? Math.max(0, i - 1) : (i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], d = p[open ? Math.min(n - 1, i + 2) : (i + 2) % n];
    for (let t = 0; t < 1; t += 0.125) { const t2 = t * t, t3 = t2 * t; o.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); }
  } return o;
}
const OUT = '#1d1626';
const SKIN = [['#f3cfa8', '#d99f7c', '#fbe6c8'], ['#e6b98f', '#bf8763', '#f3d3ac'], ['#cf9a6c', '#a26c48', '#e2b88a'], ['#d8d0cc', '#a498a4', '#ece6e2']];
const SIDEC = { p: '#3b6cb8', e: '#b53a34', n: '#4f9a4a' };

/* ============================================================ 地形 */
const TL = 32;
const PAL = {
  field: { g: '#7f9c50', d: '#6d8a45', l: '#93b05f', road: '#cbb07c', roadD: '#a98d5c', tree: '#4a7440', tr2: '#5c8a48', mt: '#a38a66', wat: '#4a86a8', watL: '#79b2c4', watD: '#39708f' },
  forest: { g: '#5d8250', d: '#4e7146', l: '#6d9159', road: '#a89a72', roadD: '#867a58', tree: '#355c42', tr2: '#456f4c', mt: '#84786a', wat: '#3f7288', watL: '#6a9aa6', watD: '#305c72' },
  wheat: { g: '#b3a052', d: '#9c8a45', l: '#cbb868', road: '#d3bb8a', roadD: '#ac9266', tree: '#5f7a3e', tr2: '#789048', mt: '#a08562', wat: '#4f8aa6', watL: '#86b8c4', watD: '#3c728c' },
  canal: { g: '#a39c8c', d: '#878072', l: '#b1aa99', road: '#8c8577', roadD: '#5b554c', tree: '#4e5c3c', tr2: '#5f6e46', mt: '#7f7468', wat: '#3d6678', watL: '#6f98a2', watD: '#2f5264' },
  ash: { g: '#7d7a5e', d: '#6b6850', l: '#8d8a6a', road: '#b3a588', roadD: '#8e8168', tree: '#4e5c3c', tr2: '#5f6e46', mt: '#7f7468', wat: '#46657c', watL: '#7694a0', watD: '#375366' },
};
const STONE = { f: '#a39c8c', fl: '#b1aa99', fd: '#878072', w: '#8c8577', wl: '#aaa392', wd: '#5b554c', top: '#4a4550', topl: '#5d5764' };
function blit(x, pix, px, py) { x.drawImage(pix.cv(), px, py); }
function drawMap(map, pal) {
  const H = map.length, Wd = map[0].length, c = mk(Wd * TL, H * TL), g = c.getContext('2d'), P = PAL[pal || 'field'];
  const at = (x, y) => y < 0 || x < 0 || y >= H || x >= Wd ? null : map[y][x];
  const isIn = ch => ch && '#_+PDCoTsWB'.includes(ch);
  const inside = (x, y) => { const ch = at(x, y); if (isIn(ch)) return true; if (ch === 'E') return DIRS.some(([a, b]) => isIn(at(x + a, y + b)) && at(x + a, y + b) !== '#') || DIRS.every(([a, b]) => { const q = at(x + a, y + b); return !q || isIn(q); }); return false; };
  const p = new Pix(Wd * TL, H * TL);
  // 下地
  for (let y = 0; y < H; y++) for (let x = 0; x < Wd; x++) inside(x, y) || pal === 'canal' ? floorTile(p, x, y) : grassTile(p, x, y, P);
  const water = (x, y) => { const q = at(x, y); return q === null || 'r~=w'.includes(q); };
  for (let y = 0; y < H; y++) for (let x = 0; x < Wd; x++) if ('r~=w'.includes(map[y][x])) { waterTile(p, x, y, P, water); if (map[y][x] === 'w') fordTile(p, x * TL, y * TL); }
  const RD = ',=VvHSGFEw'; const road = (x, y) => { const q = at(x, y); return q !== null && RD.includes(q); };
  for (let y = 0; y < H; y++) for (let x = 0; x < Wd; x++) if (map[y][x] === ',') roadTile(p, x, y, P, road);
  for (let y = 0; y < H; y++) for (let x = 0; x < Wd; x++) {
    const ch = map[y][x], X = x * TL, Y = y * TL;
    if (ch === '=') bridgeTile(p, X, Y, 'r~'.includes(at(x - 1, y) || '.') && 'r~'.includes(at(x + 1, y) || '.'));
    else if (ch === 'h') hillTile(p, X, Y, x, y, P);
    else if (ch === '+') carpetTile(p, X, Y, (a, b) => '+T'.includes(at(x + a, y + b) || '#'));
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < Wd; x++) {
    const ch = map[y][x], X = x * TL, Y = y * TL;
    if (ch === 'm' || ch === 'c') mountTile(p, X, Y, x, y, P, (a, b) => 'mc'.includes(at(x + a, y + b) || 'm'));
    else if (ch === 'q') trailTile(p, X, Y, P);
    else if (ch === 'f') treeTile(p, X, Y, x, y, P);
    else if (ch === 'V') house(p, X, Y, '#b8573a', 1); else if (ch === 'v') house(p, X, Y, '#7d6258', 1, 1);
    else if (ch === 'H') house(p, X, Y, '#c09a4e', 0); else if (ch === 'S') house(p, X, Y, '#4f7f86', 2);
    else if (ch === 'x') ruin(p, X, Y, x, y);
    else if (ch === 'F') fort(p, X, Y); else if (ch === 'G') gate(p, X, Y);
    else if (ch === '#' || ch === 'W') wallTile(p, X, Y, x, y, (a, b) => { const q = at(x + a, y + b); return q === null || q === '#' || q === 'W'; });
    else if (ch === 'B') portcullis(p, X, Y); else if (ch === 'P') pillar(p, X, Y); else if (ch === 'D') door(p, X, Y, at(x, y - 1) === '#' && at(x, y + 1) === '#');
    else if (ch === 'C' || ch === 'o') chest(p, X, Y, ch === 'o'); else if (ch === 'T') throne(p, X, Y); else if (ch === 's') stairs(p, X, Y); else if (ch === 'E') exitTile(p, X, Y);
  }
  g.drawImage(p.cv(), 0, 0); return c;
}
/* 獣道：岩のあいだを登る踏み跡。歩きの者だけが通れる */
function trailTile(p, X, Y, P) {
  for (const [a, b, r] of [[2, 6, 4], [30, 9, 4], [1, 19, 5], [31, 23, 5], [3, 30, 3]]) { p.el(X + a, Y + b, r, r - 1, sh(P.mt, -0.35)); p.el(X + a, Y + b - 1, r - 1, r - 2, P.mt); }
  for (let i = 0; i < 6; i++) { const x = X + 9 + [0, 2, 3, 2, 0, -1][i], y = Y + 1 + i * 5; p.r(x, y, 13, 4, P.roadD); p.r(x, y, 13, 3, P.road); p.r(x, y, 13, 1, sh(P.road, 0.2)); }
}
/* 浅瀬：水面から出た踏み石 */
function fordTile(p, X, Y) {
  for (let j = 7; j < 26; j++) for (let i = 0; i < TL; i++) if ((i * 7 + j * 5) % 11 < 4) p.p(X + i, Y + j, '#8fb9bd');
  for (const [a, b, w, h] of [[1, 12, 7, 6], [10, 9, 7, 6], [12, 19, 7, 5], [20, 13, 7, 6], [28, 17, 4, 5]]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue; p.p(X + a + i, Y + b + j, j === h - 1 ? '#5c5a50' : j < 2 ? '#cfc8b0' : '#a39c86'); }
}
function vnoise(x, y, s) { const X = Math.floor(x / s), Y = Math.floor(y / s), fx = x / s - X, fy = y / s - Y, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = hash(X, Y, 9), b = hash(X + 1, Y, 9), c = hash(X, Y + 1, 9), d = hash(X + 1, Y + 1, 9); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; }
function grassTile(p, x, y, P) {
  const X = x * TL, Y = y * TL;
  for (let j = 0; j < TL; j++) for (let i = 0; i < TL; i++) { const n = vnoise(X + i, Y + j, 22) + (hash(X + i, Y + j) - 0.5) * 0.14; p.d[(Y + j) * p.w + X + i] = n > 0.66 ? P.l : n < 0.34 ? P.d : P.g; }
  for (let k = 0; k < 5; k++) { const a = X + 3 + (hash(x, y, k) * 25 | 0), b = Y + 4 + (hash(x, y, k + 20) * 24 | 0), c = sh(P.d, -0.16); p.p(a, b, c); p.p(a + 1, b + 1, c); p.p(a + 2, b, c); p.p(a + 1, b - 1, sh(P.l, 0.15)); }
  if (hash(x, y, 77) > 0.86) { const a = X + 8 + (hash(x, y, 78) * 14 | 0), b = Y + 8 + (hash(x, y, 79) * 14 | 0), c = ['#f0e6c0', '#e0a0a0', '#d8c04a'][hash(x, y, 80) * 3 | 0]; p.p(a, b, c); p.p(a + 5, b + 3, c); p.p(a + 2, b + 5, c); }
}
function floorTile(p, x, y) {
  const X = x * TL, Y = y * TL; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const n = hash(x * 2 + i, y * 2 + j, 5), c = n > 0.75 ? STONE.fl : n < 0.2 ? mixc(STONE.f, STONE.fd, 0.35) : STONE.f, a = X + i * 16, b = Y + j * 16;
    p.r(a, b, 16, 16, c); p.r(a, b, 16, 1, STONE.fl); p.r(a, b, 1, 16, STONE.fl); p.r(a, b + 15, 16, 1, STONE.fd); p.r(a + 15, b, 1, 16, STONE.fd);
    if (n > 0.9) { p.ln(a + 4, b + 3, a + 8, b + 8, STONE.fd); p.ln(a + 8, b + 8, a + 7, b + 12, STONE.fd); }
  }
}
function waterTile(p, x, y, P, wt) {
  const X = x * TL, Y = y * TL, s = DIRS.map(([a, b]) => wt(x + a, y + b));
  const cor = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => wt(x + a, y + b));
  for (let j = 0; j < TL; j++) for (let i = 0; i < TL; i++) {
    const w = 5 + vnoise(X + i, Y + j, 7) * 4; let d = 99;
    if (!s[0]) d = Math.min(d, j); if (!s[1]) d = Math.min(d, 31 - i); if (!s[2]) d = Math.min(d, 31 - j); if (!s[3]) d = Math.min(d, i);
    if (!s[0] && !s[3]) d = Math.min(d, (i + j) * 0.62 - 2); if (!s[0] && !s[1]) d = Math.min(d, (31 - i + j) * 0.62 - 2); if (!s[2] && !s[1]) d = Math.min(d, (62 - i - j) * 0.62 - 2); if (!s[2] && !s[3]) d = Math.min(d, (31 - j + i) * 0.62 - 2);
    if (s[0] && s[3] && !cor[0]) d = Math.min(d, Math.hypot(i, j)); if (s[0] && s[1] && !cor[1]) d = Math.min(d, Math.hypot(31 - i, j)); if (s[2] && s[1] && !cor[2]) d = Math.min(d, Math.hypot(31 - i, 31 - j)); if (s[2] && s[3] && !cor[3]) d = Math.min(d, Math.hypot(i, 31 - j));
    if (d < w - 2) continue; const k = (Y + j) * p.w + X + i;
    if (d < w) { p.d[k] = P.roadD; continue; } if (d < w + 1.6) { p.d[k] = P.watL; continue; }
    const r = Math.sin((X + i) * 0.22 + Math.sin((Y + j) * 0.5) * 1.6 + hash(0, Y + j) * 1.2);
    p.d[k] = (j % 6 === 2 && r > 0.55) ? P.watL : vnoise(X + i, Y + j, 15) > 0.6 ? P.watD : P.wat;
  }
}
function roadTile(p, x, y, P, rd) {
  const X = x * TL, Y = y * TL, s = DIRS.map(([a, b]) => rd(x + a, y + b)), n = s.filter(Boolean).length;
  for (let j = 0; j < TL; j++) for (let i = 0; i < TL; i++) {
    const u = i - 15.5, v = j - 15.5; let d = Math.hypot(u, v);
    if (s[0] && v < 0) d = Math.min(d, Math.abs(u)); if (s[2] && v > 0) d = Math.min(d, Math.abs(u)); if (s[1] && u > 0) d = Math.min(d, Math.abs(v)); if (s[3] && u < 0) d = Math.min(d, Math.abs(v));
    const [a, b, c, e] = s; if (a && b && rd(x + 1, y - 1) && u > 0 && v < 0) d = 0; if (b && c && rd(x + 1, y + 1) && u > 0 && v > 0) d = 0; if (c && e && rd(x - 1, y + 1) && u < 0 && v > 0) d = 0; if (e && a && rd(x - 1, y - 1) && u < 0 && v < 0) d = 0;
    const w = 9.5 + vnoise(X + i, Y + j, 6) * 3; const k = (Y + j) * p.w + X + i;
    if (d < w) p.d[k] = d > w - 1.6 ? P.roadD : hash(X + i, Y + j, 3) > 0.965 ? P.roadD : vnoise(X + i, Y + j, 9) > 0.62 ? sh(P.road, 0.18) : P.road;
  }
}
function bridgeTile(p, X, Y, vert) {
  const a = '#a67c4e', d = '#7a5636', l = '#c49a66';
  if (vert) { p.r(X + 5, Y, 22, 32, a); for (let i = 0; i < 8; i++) { p.r(X + 5, Y + i * 4 + 3, 22, 1, d); p.r(X + 5, Y + i * 4, 22, 1, l); } for (const q of [3, 26]) { p.r(X + q, Y, 3, 32, d); p.r(X + q, Y, 1, 32, l); for (const j of [2, 18]) p.r(X + q - 1, Y + j, 5, 5, a), p.r(X + q - 1, Y + j, 5, 1, l); } }
  else { p.r(X, Y + 6, 32, 20, a); for (let i = 0; i < 8; i++) { p.r(X + i * 4 + 3, Y + 6, 1, 20, d); p.r(X + i * 4, Y + 6, 1, 20, l); } p.r(X, Y + 26, 32, 3, '#4a3426'); for (const q of [3, 24]) { p.r(X, Y + q, 32, 3, d); p.r(X, Y + q, 32, 1, l); for (const j of [2, 18]) p.r(X + j, Y + q - 3, 4, 7, a), p.r(X + j, Y + q - 3, 4, 1, l), p.r(X + j + 3, Y + q - 3, 1, 7, d); } }
}
function carpetTile(p, X, Y, c) {
  const r = '#9c3436', g = '#d2a955'; p.r(X, Y, 32, 32, r); for (let k = 0; k < 4; k++) p.p(X + 7 + (k % 2) * 16, Y + 7 + (k >> 1) * 16, '#b9514a'), p.p(X + 8 + (k % 2) * 16, Y + 8 + (k >> 1) * 16, '#7f2730');
  if (!c(-1, 0)) { p.r(X, Y, 1, 32, '#5e1d28'); p.r(X + 2, Y, 2, 32, g); } if (!c(1, 0)) { p.r(X + 31, Y, 1, 32, '#5e1d28'); p.r(X + 28, Y, 2, 32, g); } if (!c(0, -1)) p.r(X, Y + 2, 32, 2, g); if (!c(0, 1)) p.r(X, Y + 28, 32, 2, g);
}
function hillTile(p, X, Y, x, y, P) {
  for (const [a, b, r] of [[11, 17, 10], [22, 24, 9]]) { const c = sh(P.g, 0.12); p.sp([[X + a - r, Y + b + 5], [X + a - r * 0.6, Y + b - 4], [X + a, Y + b - 8], [X + a + r * 0.7, Y + b - 3], [X + a + r, Y + b + 5]], c); p.only([c], () => { p.sp([[X + a + 1, Y + b - 9], [X + a + r + 1, Y + b - 4], [X + a + r + 2, Y + b + 7], [X + a + 2, Y + b + 6], [X + a + 4, Y + b]], sh(P.d, -0.14)); }); for (let i = 0; i < 4; i++) p.p(X + a - 4 + i * 2, Y + b - 2 + (i % 2) * 3, sh(P.l, 0.25)); p.ln(X + a - r + 1, Y + b + 6, X + a + r - 1, Y + b + 6, sh(P.d, -0.28)); }
}
function treeTile(p, X, Y, x, y, P) {
  const L = [[8, 9, 7], [22, 8, 7], [15, 15, 8], [6, 21, 7], [24, 21, 8], [15, 25, 6]]; L.sort((a, b) => a[1] - b[1]);
  for (let i = 0; i < L.length; i++) {
    let [a, b, r] = L[i]; a += (hash(x, y, i) - 0.5) * 4; b += (hash(x, y, i + 9) - 0.5) * 3; const c = hash(x, y, i + 3) > 0.5 ? P.tree : P.tr2, D = sh(c, -0.34);
    p.r(X + a - 1, Y + b + r - 2, 3, 4, '#5a4230'); p.el(X + a, Y + b, r, r - 0.5, c, D);
    p.only([c], () => { p.el(X + a + 2, Y + b + 3, r, r - 1, sh(c, -0.18)); p.el(X + a - 1.5, Y + b - 1.5, r * 0.62, r * 0.55, sh(c, 0.13)); });
    for (let k = 0; k < 4; k++) p.p(X + a - 4 + hash(x + k, y, i) * 6, Y + b - 5 + hash(x, y + k, i) * 5, sh(c, 0.34));
  }
}
function mountTile(p, X, Y, x, y, P, nb) {
  const peaks = [[16 + (hash(x, y) - 0.5) * 8, 1 + hash(x, y, 1) * 5, 17]]; if (hash(x, y, 2) > 0.35) peaks.unshift([hash(x, y, 3) > 0.5 ? 5 : 27, 8, 11]);
  for (const [a, t, w] of peaks) {
    const c = P.mt, d = sh(c, -0.36), l = sh(c, 0.26), b = 31; const L = [[X + a, Y + t], [X + a - w * 0.35, Y + t + 9], [X + a - w * 0.55, Y + t + 15], [X + a - w, Y + b]], R = [[X + a + w * 0.3, Y + t + 8], [X + a + w * 0.65, Y + t + 17], [X + a + w, Y + b]];
    p.poly([...L.slice().reverse(), ...R], c); p.poly([[X + a, Y + t], ...R, [X + a + 3, Y + b], [X + a - 2, Y + t + 19], [X + a + 3, Y + t + 11]], d);
    p.poly([[X + a, Y + t], [X + a - w * 0.35, Y + t + 9], [X + a - w * 0.5, Y + t + 17], [X + a - 4, Y + t + 14]], l);
    p.ln(X + a - 7, Y + t + 20, X + a - 11, Y + b - 2, d); p.ln(X + a + 6, Y + t + 14, X + a + 8, Y + t + 21, sh(d, 0.14));
    p.ln(X + a, Y + t, X + a - w * 0.55, Y + t + 15, sh(c, -0.55)); p.ln(X + a, Y + t, X + a + w * 0.65, Y + t + 17, sh(c, -0.6));
    if (t < 4) { p.poly([[X + a, Y + t], [X + a - 5, Y + t + 7], [X + a - 1, Y + t + 5], [X + a + 1, Y + t + 9], [X + a + 4, Y + t + 7]], '#ece6da'); }
  }
  if (!nb(0, 1)) for (let i = 0; i < 6; i++) p.p(X + 2 + hash(x, y, i) * 28, Y + 30, sh(P.d, -0.3));
}
function roofHouse(p, x, y, w, h, roof) { // x,y は左上、壁＋屋根
  const wl = '#e3d3ae', wd = '#b39a70', D = sh(roof, -0.32), rh = Math.round(h * 0.52);
  p.r(x + 2, y + rh, w - 4, h - rh, wl); p.r(x + w - 5, y + rh, 3, h - rh, wd); p.r(x + 2, y + rh, w - 4, 2, wd); p.ln(x + 2, y + h, x + w - 3, y + h, '#4a3a30');
  p.poly([[x + 4, y], [x + w - 4, y], [x + w + 1, y + rh + 1], [x - 1, y + rh + 1]], roof, D); for (let i = 1; i < rh - 1; i += 3) p.only([roof], () => p.r(x, y + i, w, 1, sh(roof, -0.14))); p.r(x + 4, y + 1, w - 8, 1, sh(roof, 0.35));
}
function house(p, X, Y, roof, kind, shut) {
  p.el(X + 16, Y + 27, 14, 4, '#5e6a3e');
  if (kind === 1) { roofHouse(p, X + 1, Y + 3, 13, 14, sh(roof, -0.08)); roofHouse(p, X + 18, Y + 2, 13, 15, roof); roofHouse(p, X + 6, Y + 10, 21, 19, roof); }
  else if (kind === 2) { roofHouse(p, X + 4, Y + 5, 24, 23, roof); for (let i = 0; i < 6; i++) p.r(X + 4 + i * 4, Y + 17, 4, 4, i % 2 ? '#efe6cc' : '#b8573a'); p.r(X + 21, Y + 1, 8, 6, '#7a5636'); p.el(X + 25, Y + 4, 2, 2, '#e8c95a'); }
  else { roofHouse(p, X + 5, Y + 7, 22, 21, roof); p.r(X + 21, Y + 4, 3, 6, '#8c7a6a'); }
  const dx = X + 14, dy = Y + (kind === 1 ? 22 : 21); p.r(dx, dy, 5, 7, shut ? '#57483e' : '#6b4630'); p.r(dx + 3, dy + 3, 1, 1, '#e0c060'); if (shut) { p.ln(dx - 1, dy + 1, dx + 5, dy + 5, '#8a6a4a'); p.ln(dx + 5, dy + 1, dx - 1, dy + 5, '#8a6a4a'); } else { p.r(X + 21, dy + 1, 3, 3, '#f2d98a'); p.r(X + 9, dy + 1, 3, 3, '#f2d98a'); }
}
function ruin(p, X, Y, x, y) { p.el(X + 16, Y + 24, 14, 6, '#57504a'); p.poly([[X + 4, Y + 26], [X + 4, Y + 12], [X + 8, Y + 9], [X + 10, Y + 15], [X + 14, Y + 13], [X + 14, Y + 26]], '#847868', '#3f3833'); p.poly([[X + 19, Y + 27], [X + 20, Y + 16], [X + 24, Y + 18], [X + 27, Y + 10], [X + 28, Y + 27]], '#746858', '#3f3833'); p.ln(X + 7, Y + 27, X + 24, Y + 18, '#3a2a24', 2); p.r(X + 11, Y + 25, 4, 3, '#9a8c78'); p.r(X + 16, Y + 28, 3, 2, '#9a8c78'); }
function cren(p, x, y, w, c, l, d) { for (let i = 0; i < w; i += 4) { p.r(x + i, y, 3, 3, c); p.r(x + i, y, 3, 1, l); } p.r(x, y + 3, w, 1, d); }
function fort(p, X, Y) { const c = '#a59c8c', l = '#c8c0ae', d = '#6d665c'; p.el(X + 16, Y + 28, 14, 4, '#4f5a3a'); p.r(X + 4, Y + 11, 24, 17, c); p.r(X + 21, Y + 11, 7, 17, sh(c, -0.16)); cren(p, X + 4, Y + 8, 24, c, l, d); p.r(X + 3, Y + 5, 7, 23, c); p.r(X + 8, Y + 5, 2, 23, d); cren(p, X + 3, Y + 3, 7, c, l, d); p.r(X + 22, Y + 5, 7, 23, sh(c, -0.1)); p.r(X + 27, Y + 5, 2, 23, d); cren(p, X + 22, Y + 3, 7, c, l, d); p.r(X + 13, Y + 18, 7, 10, '#4a3426'); p.r(X + 14, Y + 17, 5, 1, '#4a3426'); for (const [a, b] of [[12, 13], [18, 15], [15, 13], [5, 12], [24, 14], [5, 20], [24, 21]]) p.r(X + a, Y + b, 3, 1, d); p.r(X + 16, Y + 1, 1, 8, '#5a4230'); p.poly([[X + 17, Y + 1], [X + 23, Y + 3], [X + 17, Y + 5]], '#b8573a'); }
function gate(p, X, Y) { const c = '#b0a695', l = '#d6cdba', d = '#6d665c'; p.r(X, Y + 8, 32, 22, c); cren(p, X, Y + 5, 32, c, l, d); p.r(X, Y + 1, 9, 29, c); p.r(X + 7, Y + 1, 2, 29, d); cren(p, X, Y, 9, c, l, d); p.r(X + 23, Y + 1, 9, 29, sh(c, -0.08)); p.r(X + 30, Y + 1, 2, 29, d); cren(p, X + 23, Y, 9, c, l, d); p.sp([[X + 10, Y + 30], [X + 10, Y + 18], [X + 16, Y + 13], [X + 22, Y + 18], [X + 22, Y + 30]], '#5c3f2a', '#33231a'); p.r(X + 16, Y + 15, 1, 15, '#33231a'); p.r(X + 11, Y + 20, 11, 1, '#a08a5a'); p.r(X + 11, Y + 26, 11, 1, '#a08a5a'); for (const q of [2, 25]) { p.r(X + q, Y + 8, 4, 9, '#b8573a'); p.p(X + q + 1, Y + 11, '#e8c95a'); p.p(X + q + 2, Y + 12, '#e8c95a'); p.poly([[X + q, Y + 17], [X + q + 4, Y + 17], [X + q + 2, Y + 20]], '#b8573a'); } }
function wallTile(p, X, Y, x, y, w) {
  const S0 = STONE; p.r(X, Y, 32, 32, S0.top); const edge = '#77707c';
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (hash(x * 3 + i, y * 4 + j, 4) > 0.72) p.r(X + i * 11, Y + j * 8, 9, 6, S0.topl);
  if (!w(0, 1)) { // 正面の石積み
    p.r(X, Y + 12, 32, 20, S0.w); for (let j = 0; j < 3; j++) { p.r(X, Y + 12 + j * 7, 32, 1, S0.wl); p.r(X, Y + 18 + j * 7, 32, 1, S0.wd); for (let i = 0; i < 3; i++) p.r(X + (i * 12 + (j % 2) * 6) % 32, Y + 12 + j * 7, 1, 7, S0.wd); } p.r(X, Y + 10, 32, 2, S0.wl); p.r(X, Y + 9, 32, 1, edge); p.r(X, Y + 30, 32, 2, sh(S0.wd, -0.3));
    if (hash(x, y, 31) > 0.8) { p.r(X + 15, Y + 17, 2, 6, '#5a4230'); p.r(X + 14, Y + 14, 4, 4, '#f0a040'); p.r(X + 15, Y + 13, 2, 3, '#fbe08a'); }
  }
  if (!w(-1, 0)) p.r(X, Y, 2, w(0, 1) ? 32 : 10, edge); if (!w(1, 0)) p.r(X + 30, Y, 2, w(0, 1) ? 32 : 10, edge); if (!w(0, -1)) p.r(X, Y, 32, 2, edge);
}
function pillar(p, X, Y) { p.el(X + 17, Y + 27, 12, 4, STONE.fd); p.r(X + 8, Y + 23, 16, 6, STONE.wl); p.r(X + 8, Y + 27, 16, 2, STONE.wd); p.r(X + 10, Y + 2, 12, 22, STONE.w); p.r(X + 11, Y + 2, 3, 22, sh(STONE.wl, 0.2)); p.r(X + 19, Y + 2, 3, 22, STONE.wd); p.r(X + 15, Y + 4, 1, 19, STONE.wd); p.r(X + 7, Y - 2, 18, 5, STONE.wl); p.r(X + 7, Y + 2, 18, 2, STONE.wd); p.r(X + 7, Y - 2, 18, 1, '#cfc8b6'); }
function door(p, X, Y, side) { const c = '#7f5a38', d = '#553820', l = '#a47a4c'; if (side) { p.r(X + 9, Y - 4, 14, 36, STONE.top); p.r(X + 11, Y, 10, 32, c); for (const i of [3, 6]) p.r(X + 11 + i, Y, 1, 32, d); p.r(X + 11, Y, 1, 32, l); for (const j of [6, 22]) p.r(X + 11, Y + j, 10, 2, '#a59c8c'); p.r(X + 18, Y + 15, 2, 3, '#e8c95a'); } else { p.r(X, Y, 32, 32, STONE.wd); p.r(X, Y, 32, 6, STONE.top); p.r(X + 3, Y + 6, 26, 26, c); for (let i = 0; i < 6; i++) p.r(X + 3 + i * 4, Y + 6, 1, 26, i === 3 ? '#2e1d12' : d); p.r(X + 3, Y + 6, 26, 1, l); for (const j of [11, 25]) p.r(X + 3, Y + j, 26, 2, '#a59c8c'); p.r(X + 13, Y + 18, 2, 3, '#e8c95a'); p.r(X + 17, Y + 18, 2, 3, '#e8c95a'); } }
function portcullis(p, X, Y) { p.r(X, Y, 32, 32, '#2a2630'); p.r(X, Y, 32, 6, STONE.top); p.r(X, Y + 6, 32, 2, STONE.wd); for (let i = 0; i < 5; i++) { p.r(X + 3 + i * 6, Y + 8, 3, 21, '#6f7682'); p.r(X + 3 + i * 6, Y + 8, 1, 21, '#a4acb8'); p.r(X + 4 + i * 6, Y + 29, 1, 2, '#6f7682'); } for (const j of [13, 22]) { p.r(X, Y + j, 32, 2, '#565c68'); p.r(X, Y + j, 32, 1, '#8b93a0'); } }
/* 仕掛けの絵（32x40、足もとが下端） */
const PROPS = {};
function propSprite(k, done) {
  const id = k + (done ? 1 : 0); if (PROPS[id]) return PROPS[id]; const p = new Pix(32, 40), o = OUT, wd = '#7f5a38', wl = '#a47a4c', st = '#8f8b84', sl = '#bdb8ae', sd = '#5f5b58';
  if (k === 'lamp') { p.r(10, 33, 12, 4, sd); p.r(11, 32, 10, 3, st); p.r(14, 22, 4, 11, st); p.r(14, 22, 1, 11, sl); p.r(9, 11, 14, 12, o); p.r(10, 12, 12, 10, done ? '#ffb84a' : '#39404a'); if (done) { p.r(13, 13, 6, 8, '#ffe49a'); p.r(15, 15, 2, 5, '#fffbe0'); } p.r(15, 12, 1, 10, sd); p.poly([[6, 12], [16, 4], [26, 12]], st, sd); p.r(15, 3, 2, 3, sl); }
  else if (k === 'lever') { p.r(8, 29, 16, 8, o); p.r(9, 30, 14, 6, st); p.r(9, 30, 14, 1, sl); p.r(14, 31, 4, 3, o); if (done) { p.poly([[15, 32], [23, 19], [26, 21], [18, 33]], wl, o); p.el(25, 18, 3, 3, '#7ac07a'); } else { p.poly([[14, 33], [6, 21], [9, 19], [17, 32]], wl, o); p.el(7, 18, 3, 3, '#d0503c'); } }
  else if (k === 'altar') { p.r(6, 27, 20, 10, o); p.r(7, 28, 18, 8, '#4a4058'); p.r(7, 28, 18, 2, '#6d6080'); if (done) { p.r(8, 23, 5, 5, '#4a4058'); p.r(19, 25, 4, 3, '#4a4058'); p.r(14, 30, 1, 6, o); p.r(17, 28, 1, 5, o); } else { p.r(9, 24, 14, 4, '#5a4e6c'); p.poly([[16, 4], [21, 13], [16, 23], [11, 13]], '#8a3fc0', o); p.poly([[16, 7], [18, 13], [16, 19], [14, 13]], '#d79aff', '#a45be0'); } }
  else if (k === 'beacon') { for (const [a, b] of [[7, 30], [12, 32], [17, 30]]) { p.r(a, b, 9, 4, o); p.r(a + 1, b + 1, 7, 2, wl); } p.r(9, 27, 14, 4, o); p.r(10, 28, 12, 2, wd); if (done) { p.poly([[9, 27], [12, 14], [15, 19], [18, 7], [21, 18], [24, 27]], '#ff8a38', '#c44a20'); p.poly([[12, 27], [16, 15], [20, 27]], '#ffe08a', '#ffb84a'); } }
  else if (k === 'rocks') { if (!done) { for (const [a, b, r] of [[10, 29, 7], [21, 30, 7], [16, 20, 7]]) { p.el(a, b, r, r - 1, o); p.el(a, b, r - 1, r - 2, st); p.el(a - 2, b - 2, 2, 2, sl); } p.r(3, 35, 26, 2, wd); } else { p.el(10, 34, 3, 2, st); p.el(20, 35, 2, 1, st); } }
  else if (k === 'axe') { if (!done) { p.r(13, 22, 3, 14, o); p.r(14, 22, 1, 14, sl); p.r(7, 30, 20, 3, wl); p.r(7, 32, 20, 1, wd); p.poly([[17, 8], [26, 12], [25, 21], [17, 17]], '#c9d0d8', o); p.poly([[14, 6], [17, 6], [17, 28], [14, 28]], wl, o); } else p.r(12, 33, 8, 3, wd); }
  else if (k === 'cage') { p.r(5, 12, 22, 25, o); p.r(6, 13, 20, 23, done ? '#39404a' : '#2a2630'); if (!done) for (let i = 0; i < 5; i++) p.r(7 + i * 4, 13, 2, 23, '#8b93a0'); p.r(6, 13, 20, 2, '#6f7682'); }
  else if (k === 'cart') { p.el(16, 14, 11, 7, o); p.el(16, 14, 10, 6, '#d9b758'); p.el(12, 11, 4, 3, '#f0d88a'); p.el(20, 13, 4, 3, '#c79f42'); p.r(3, 17, 26, 11, o); p.r(4, 18, 24, 9, wd); p.r(4, 18, 24, 2, wl); for (const x of [10, 16, 22]) p.r(x, 20, 1, 7, o); for (const x of [9, 23]) { p.el(x, 31, 6, 6, o); p.el(x, 31, 5, 5, wl); p.el(x, 31, 3, 3, wd); p.r(x - 4, 31, 9, 1, o); p.r(x, 27, 1, 9, o); } }
  return PROPS[id] = p.cv();
}
function chest(p, X, Y, open) { p.el(X + 16, Y + 26, 12, 3, STONE.fd); const c = '#a3683a', d = '#6b3f22', g = '#e2bd5a'; p.r(X + 6, Y + 15, 20, 11, c); p.r(X + 6, Y + 24, 20, 2, d); if (open) { p.r(X + 6, Y + 7, 20, 5, d); p.r(X + 7, Y + 12, 18, 4, '#2a1a14'); p.r(X + 6, Y + 6, 20, 1, g); } else { p.sp([[X + 6, Y + 16], [X + 7, Y + 9], [X + 16, Y + 7], [X + 25, Y + 9], [X + 26, Y + 16]], sh(c, 0.12), d); p.r(X + 6, Y + 15, 20, 2, g); p.r(X + 14, Y + 14, 4, 5, g); p.r(X + 15, Y + 16, 2, 2, d); } p.r(X + 8, Y + 15, 2, 11, g); p.r(X + 22, Y + 15, 2, 11, g); }
function throne(p, X, Y) { p.r(X, Y, 32, 32, '#9c3436'); p.r(X + 1, Y + 24, 30, 7, STONE.wl); p.r(X + 1, Y + 29, 30, 2, STONE.wd); const g = '#d9b04e', d = '#93702a', r = '#8c2a34'; p.poly([[X + 7, Y + 26], [X + 7, Y + 4], [X + 11, Y + 1], [X + 16, Y - 3], [X + 21, Y + 1], [X + 25, Y + 4], [X + 25, Y + 26]], g, d); p.r(X + 10, Y + 5, 12, 14, r); p.r(X + 9, Y + 18, 14, 5, sh(r, 0.15)); p.r(X + 4, Y + 14, 4, 12, g); p.r(X + 24, Y + 14, 4, 12, g); p.r(X + 7, Y + 14, 1, 12, d); p.r(X + 27, Y + 14, 1, 12, d); p.r(X + 15, Y, 2, 2, '#d8504a'); }
function stairs(p, X, Y) { p.r(X + 2, Y + 2, 28, 28, '#2a2630'); for (let i = 0; i < 6; i++) { p.r(X + 4, Y + 25 - i * 4, 24 - i * 2, 4, mixc(STONE.fl, '#2a2630', i / 7)); p.r(X + 4, Y + 28 - i * 4, 24 - i * 2, 1, STONE.wd); } }
function exitTile(p, X, Y) { const c = '#e8d48a'; p.r(X + 2, Y + 2, 28, 1, c); p.r(X + 2, Y + 29, 28, 1, c); p.r(X + 2, Y + 2, 1, 28, c); p.r(X + 29, Y + 2, 1, 28, c); p.poly([[X + 7, Y + 13], [X + 16, Y + 13], [X + 16, Y + 7], [X + 26, Y + 16], [X + 16, Y + 25], [X + 16, Y + 19], [X + 7, Y + 19]], c, '#8a6a30'); }

/* ============================================================ 兵種の見た目 */
const LOOK = {
  lord: { ar: 1, cape: 1, wp: 'sword' }, soldier: { ar: 1, helm: 1, wp: 'lance' }, fighter: { bare: 1, band: 1, wp: 'axe', big: 1 }, bandit: { bare: 1, fur: 1, wp: 'axe', big: 1 },
  merc: { ar: 1, wp: 'sword', shield: 1 }, myrm: { long: 1, wp: 'sword' }, thief: { scarf: 1, wp: 'sword', slim: 1 }, archer: { ar: 0, wp: 'bow', hood2: 1 }, armor: { ar: 3, helm: 2, wp: 'lance', big: 1, shield: 2 },
  cav: { ar: 2, mount: 'horse', wp: 'lance', cape: 1 }, gcav: { ar: 3, mount: 'horse', wp: 'lance', cape: 1, barding: 1 }, mage: { robe: 1, cape: 1, wp: 'tome' }, dark: { robe: 1, hood: 1, wp: 'tome' }, priest: { robe: 1, wp: 'staff' },
  dancer: { dance: 1, wp: 'sword', slim: 1 }, griffon: { ar: 2, mount: 'griffon', wp: 'lance' }, wyvern: { ar: 2, helm: 1, mount: 'wyvern', wp: 'lance' }, governor: { ar: 3, big: 1, cape: 1, wp: 'lance' }, civ: { wp: '' },
};
const lookOf = u => LOOK[D.classes[u.cls].look];
/* 色の決定 */
function colorsOf(u) {
  const f = u.id && D.chars[u.id] ? D.chars[u.id].face : null, side = SIDEC[u.side] || SIDEC.p, h = u.uid ? hash(u.uid, 3) : 0.4;
  return { side, main: f ? f.top : side, trim: f ? f.trim : '#c9b98a', hair: f ? f.hair : ['#5a4030', '#3a3034', '#8a6a3c', '#6a4a38'][h * 4 | 0], hs: f ? f.hs : 'short', skin: SKIN[f ? f.skin : u.cls === 'dark' ? 3 : h > 0.5 ? 1 : 2], fem: f && f.f, beard: f && f.beard, met: u.side === 'e' ? '#8d8a92' : '#b4bcc4' };
}
/* ---------- マップ用 32x32 ---------- */
const _spr = {}, SPW = 40, SPH = 44; // 32pxのマスに対し左4・上11の余白を持つ
function mapSprite(u, fr) {
  const C = colorsOf(u), mounted = !!(D.classes[u.cls].hs && u.mt), w = u.it && (eqw(u) || u.it.find(i => it(i).k === 's' && canUse(u, i))), wt = w ? it(w).t : '';
  const k = [u.cls, u.id || C.hair, C.side, mounted, wt, fr, D.classes[u.cls].adv].join(); if (_spr[k]) return _spr[k];
  const p = new Pix(SPW, SPH), L = lookOf(u), b = fr === 1 ? 1 : 0, st = fr === 2 ? 1 : fr === 3 ? -1 : 0; const M = C.side, D1 = sh(M, -0.3), L1 = sh(M, 0.22), MT = C.met, MD = sh(MT, -0.35), [sk, skd] = C.skin, H = C.hair, HD = sh(H, -0.32), HL = sh(H, 0.25);
  p.tx = 4; p.ty = 11; let ox = 0, oy = 0; const body = L.ar >= 2 ? MT : M, bodyD = L.ar >= 2 ? MD : D1;
  const R = (x, y, w1, h1, c) => p.r(ox + x, oy + y, w1, h1, c);
  if (mounted) {
    ox = -1; oy = -5 + b;
    const wing = (x, y, col) => { const up = fr % 2 ? 4 : 0; p.poly([[x - 2, y + 2], [x - 10, y - 17 + up * 2], [x - 18, y - 13 + up * 2.4], [x - 21, y - 5 + up * 1.6], [x - 18, y + 1 + up], [x - 13, y + 3], [x - 5, y + 5]], col, sh(col, -0.45)); for (let i = 0; i < 3; i++) p.ln(x - 18 + i * 3, y - 6 + up + i * 3, x - 7, y - 8 + up + i * 4, sh(col, -0.22)); };
    const hc = L.mount === 'horse' ? (C.hs && u.id ? (u.id === 'gareth' ? '#d8d2c4' : u.id === 'ragnar' ? '#3c3436' : '#9a6a40') : '#7a5236') : L.mount === 'griffon' ? '#c9a878' : (u.side === 'e' ? '#7c4a58' : '#4a7a72'), hd = sh(hc, -0.32), hl = sh(hc, 0.2);
    if (L.mount !== 'horse') wing(18, 16 + b, L.mount === 'griffon' ? '#e8e2d2' : sh(hc, 0.12));
    const g = L.mount === 'horse'; const yy = g ? 0 : -3 + b;
    if (g) { p.r(8 + st, 23, 2, 7, hd); p.r(20 - st, 23, 2, 7, hd); p.r(11 - st, 23, 3, 7, hc); p.r(23 + st, 22, 3, 8, hc); for (const q of [8 + st, 11 - st, 20 - st, 23 + st]) p.r(q, 29, 3, 2, '#2e2428'); p.ln(5, 18, 3, 26, H === '' ? hd : sh(hc, -0.5), 2); }
    else { p.r(11, 25 + yy, 3, 4, hd); p.r(21, 25 + yy, 3, 4, hd); p.ln(8, 22 + yy, 2, 27 + yy, hd, 2); }
    p.el(16, 20 + yy, 9, 4.6, hc); p.only([hc], () => { p.r(6, 22 + yy, 20, 4, hd); p.r(8, 16 + yy, 14, 1, hl); });
    if (L.barding) p.r(8, 19, 9, 6, M), p.r(8, 24, 9, 1, C.trim); else p.r(12, 18 + yy, 8, 5, M), p.r(12, 22 + yy, 8, 1, C.trim);
    p.poly([[20, 20 + yy], [23, 11 + yy], [27, 10 + yy], [27, 19 + yy], [25, 23 + yy]], hc); p.poly([[23, 9 + yy], [28, 9 + yy], [31, 14 + yy], [30, 16 + yy], [25, 14 + yy]], hc); p.r(26, 11 + yy, 1, 2, '#1c1420'); p.ln(22, 10 + yy, 20, 18 + yy, g ? sh(hc, -0.5) : hl, 2); if (L.mount === 'griffon') p.poly([[28, 11 + yy], [31, 12 + yy], [30, 16 + yy], [27, 14 + yy]], '#e0a83c'); if (L.mount === 'wyvern') p.ln(23, 9 + yy, 21, 6 + yy, '#d8cba0', 2); else p.r(24, 7 + yy, 2, 2, hc);
    if (L.cape) p.poly([[12, 11], [16, 12], [13, 21], [7, 20 + b]], D1); oy = -8 + b + (g ? 0 : -1);
    p.r(15, 19 + yy, 3, 6, bodyD); p.r(15, 24 + yy, 4, 2, '#3a2c2a');
  } else {
    const ly = 24; if (L.robe) { p.poly([[11, 19], [21, 19], [23 + st, 30], [9 + st, 30]], M, D1); p.r(15, 20, 1, 10, D1); p.r(10, 29, 13, 1, C.trim); }
    else { const lc = L.ar >= 2 ? MD : L.dance ? sk : '#5b4a44'; const a = L.big ? 1 : 0; p.r(11 - a, ly - Math.max(0, st), 4 + a, 6, lc); p.r(17, ly - Math.max(0, -st), 4 + a, 6, sh(lc, -0.15)); p.r(11 - a, 28 - Math.max(0, st), 4 + a, 2, '#33262a'); p.r(17, 28 - Math.max(0, -st), 4 + a, 2, '#33262a'); }
    if (L.cape) p.poly([[11, 16 + b], [21, 16 + b], [24, 27], [8, 27]], D1);
    if (L.long && !L.robe) p.poly([[11, 20], [21, 20], [22, 27], [10, 27]], M, D1);
  }
  // 胴
  const wd = L.big ? 13 : L.slim ? 9 : 11, x0 = 16 - (wd >> 1);
  oy += mounted ? 0 : b; const T = 15;
  if (L.bare) { R(x0, T, wd, 9, sk); R(x0, T, wd, 9, sk); R(x0 + 1, T + 4, wd - 2, 5, L.fur ? '#7a5a3c' : M); R(x0, T, 3, 5, L.fur ? '#a08058' : M); R(x0 + wd - 2, T + 2, 2, 6, skd); }
  else { R(x0, T, wd, mounted ? 7 : 9, body); R(x0 + wd - 3, T, 3, mounted ? 7 : 9, bodyD); R(x0 + 1, T, wd - 5, 1, sh(body, 0.25)); if (L.ar >= 2) R(14, T + 2, 5, mounted ? 5 : 7, M); if (L.dance) R(x0, T + 4, wd, 2, sk); if (!mounted) R(x0, T + 6, wd, 1, L.robe || L.long ? C.trim : '#6a4a34'); if (L.ar === 1) R(14, T + 1, 4, 4, MT); }
  if (L.ar >= 2) { R(x0 - 2, T - 1, 5, 4, MT); R(x0 + wd - 3, T - 1, 5, 4, MD); if (L.ar === 3) { R(x0 - 3, T - 1, 6, 5, MT); R(x0 - 3, T + 3, 6, 1, C.trim); R(x0 + wd - 3, T - 1, 6, 5, MD); } }
  // 武器と腕
  const hy = T + 6; const wx = x0 + wd + 1, W1 = '#e2e6ea', W2 = '#8d94a0', wood = '#7a5232', pr = (x, y, c) => p.p(ox + x, oy + y, c), pl = (a, b1, c, d, col, w1) => p.ln(ox + a, oy + b1, ox + c, oy + d, col, w1);
  if (wt === 'lance') { pl(wx, 30 - (mounted ? 4 : 0), wx, 3, wood, 2); p.poly([[ox + wx - 2, oy + 5], [ox + wx, oy - 1], [ox + wx + 2, oy + 5]], W1); }
  else if (wt === 'sword') { pl(wx, hy, wx + 4, hy - 10, W1, 2); pl(wx + 1, hy, wx + 5, hy - 10, W2); pl(wx - 2, hy - 1, wx + 2, hy + 1, C.trim); }
  else if (wt === 'axe') { pl(wx, hy + 4, wx, hy - 11, wood, 2); p.poly([[ox + wx, oy + hy - 12], [ox + wx + 6, oy + hy - 13], [ox + wx + 6, oy + hy - 5], [ox + wx, oy + hy - 7]], W1, W2); }
  else if (wt === 'bow') { const bp = spline([[ox + wx - 1, oy + hy - 9], [ox + wx + 3, oy + hy - 4], [ox + wx + 3, oy + hy + 3], [ox + wx - 1, oy + hy + 8]], true); for (let i = 1; i < bp.length; i++) p.ln(...bp[i - 1], ...bp[i], wood, 2); pl(wx - 1, hy - 9, wx - 1, hy + 8, '#e8e0cc'); }
  else if (wt === 'staff') { pl(wx, 30, wx, 6, '#b08a50', 2); p.el(ox + wx, oy + 5, 3, 3, C.trim, sh(C.trim, -0.4)); pr(wx, 4, '#8fe0d8'); }
  else if (D.MAGIC[wt]) { const mc = wt === 'fire' ? '#c0503a' : wt === 'light' ? '#e8d48a' : '#6a4a9a'; R(wx - 2, hy - 2, 6, 7, mc); R(wx - 1, hy - 1, 4, 5, sh(mc, 0.3)); }
  R(wx - 3, T + 2, 3, 5, L.bare ? sk : body); R(wx - 2, hy, 3, 2, sk); if (L.shield && !mounted) { const s = L.shield * 1.5 + 3; p.poly([[x0 - s, T + 2 + b], [x0 + 3, T + 2 + b], [x0 + 3, T + 8 + b], [x0 - s / 2 + 1, T + 11 + b], [x0 - s, T + 8 + b]], M, C.trim); } else R(x0 - 2, T + 2, 3, 6, L.bare ? sk : bodyD);
  if (L.scarf) { R(11, T - 1, 10, 3, C.trim); R(8, T + 1, 4, 2, sh(C.trim, -0.2)); }
  // 頭
  const hx0 = 16, hy0 = 9; const E = (x, y, a, c, col, e) => p.el(ox + x, oy + y, a, c, col, e);
  if (!L.helm && !L.hood) { if (['long', 'straight', 'twin', 'longpony', 'braid', 'pony'].includes(C.hs)) { if (C.hs === 'twin') { R(7, 8, 3, 9, HD); R(22, 8, 3, 9, HD); } else if (C.hs.includes('pony') || C.hs === 'braid') { p.poly([[ox + 9, oy + 5], [ox + 5, oy + 9], [ox + 5, oy + (C.hs === 'longpony' ? 21 : 16)], [ox + 8, oy + 14], [ox + 11, oy + 10]], HD); } else R(9, 8, 14, C.hs === 'straight' ? 13 : 11, HD); } }
  E(hx0, hy0, 6.6, 6.6, sk); p.only([sk], () => p.r(ox + 19, oy + 4, 4, 11, skd)); if (fr !== 9) { pr(14, 10, '#2a1c26'); pr(14, 11, '#2a1c26'); pr(19, 10, '#2a1c26'); pr(19, 11, '#2a1c26'); } if (L.fur || C.beard) R(12, 12, 9, 4, C.beard || L.fur ? H : sk);
  if (L.helm) { const hc = L.helm === 2 ? MT : mixc(MT, M, 0.35); E(16, 7, 7.4, 6, hc); R(9, 8, 3, 5, hc); R(21, 8, 3, 5, sh(hc, -0.3)); R(9, 8, 14, 2, sh(hc, -0.35)); R(12, 3, 4, 2, sh(hc, 0.35)); if (L.helm === 2) R(11, 10, 11, 5, sh(hc, -0.2)), R(12, 10, 9, 2, '#1c1420'), R(16, 9, 1, 6, hc); p.poly([[ox + 15, oy + 2], [ox + 18, oy - 1], [ox + 12, oy - 1], [ox + 8, oy + 2]], M); }
  else if (L.hood) { E(16, 8, 8, 7.6, D1); E(16, 10.5, 4.8, 5, '#2a1c2a'); pr(14, 10, '#f0d060'); pr(18, 10, '#f0d060'); R(10, 14, 13, 2, M); if (u.id) { E(16, 10.5, 4.8, 5, sk); R(12, 6, 9, 3, H); pr(14, 11, '#7a1c30'); pr(18, 11, '#7a1c30'); } }
  else if (C.hs !== 'bald') { E(16, 5.5, 7.2, 4.8, H); R(9, 5, 3, 7, H); R(21, 5, 2, 6, HD); R(12, 7, 3, 2, H); R(17, 7, 4, 2, H); R(12, 2, 4, 1, HL); R(11, 3, 2, 1, HL); if (['spiky', 'wild'].includes(C.hs)) { p.poly([[ox + 8, oy + 7], [ox + 6, oy + 1], [ox + 10, oy + 2], [ox + 11, oy - 2], [ox + 14, oy + 1], [ox + 17, oy - 3], [ox + 19, oy + 1], [ox + 23, oy - 1], [ox + 22, oy + 6]], H); } if (L.robe && L.wp === 'staff' && !u.id) R(9, 3, 14, 2, C.trim); if (L.band || (u.id === 'yuris')) R(9, 6, 14, 1, u.id === 'yuris' ? '#e2c275' : M); } else { R(9, 9, 2, 4, HD); }
  if (D.classes[u.cls].adv && !L.hood) { pr(15, 1 - 3, '#ffe08a'); }
  p.outline(OUT); return _spr[k] = p.cv();
}
/* 行動済み用の灰色版 */
const _gray = new WeakMap();
function grayOf(c) { if (_gray.has(c)) return _gray.get(c); const n = mk(c.width, c.height), x = n.getContext('2d'); x.drawImage(c, 0, 0); const im = x.getImageData(0, 0, c.width, c.height), a = im.data; for (let i = 0; i < a.length; i += 4) { const v = a[i] * 0.3 + a[i + 1] * 0.55 + a[i + 2] * 0.15; a[i] = v * 0.78 + a[i] * 0.06; a[i + 1] = v * 0.78 + a[i + 1] * 0.06; a[i + 2] = v * 0.8 + a[i + 2] * 0.08; } x.putImageData(im, 0, 0); _gray.set(c, n); return n; }
