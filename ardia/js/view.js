'use strict';
/* ============================================================
 * マップ描画と入力
 * ============================================================ */
const $ = id => document.getElementById(id);
const OPT = { bgm: 5, se: 6, anim: 'full', spd: 1, zoom: 0, autoend: 0, art: 1 };
try { Object.assign(OPT, JSON.parse(localStorage.getItem('ardia.opt') || '{}')); } catch (e) { /* 保存領域なし */ }
const saveOpt = () => { try { localStorage.setItem('ardia.opt', JSON.stringify(OPT)); } catch (e) { /* 同上 */ } };
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* session が変わると、待機中の非同期処理はそのまま打ち切られる */
let session = 0, ffwd = false, SLOW = 1; // SLOW は、とどめの一瞬だけ時間を遅くする割合
const rate = () => ffwd ? 6 : OPT.spd * SLOW;
const sleep = ms => new Promise(r => { const s = session; setTimeout(() => { if (s === session) r(); }, ms / rate()); });
function tween(ms, fn) { const s = session; return new Promise(r => { let t0 = null, el = 0; const f = t => { if (s !== session) return; if (t0 !== null) el += (t - t0) * rate(); t0 = t; const k = Math.min(1, el / ms); fn(k); if (k < 1) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); }

const V = { on: false, k: 2, x: 0, y: 0, cur: { x: 0, y: 0 }, sel: null, move: null, atk: null, tgt: null, tiles: null, danger: null, path: null, off: new Map(), fx: [], ghosts: [], layer: [], shake: 0, map: null, mapv: -1, mapch: -1, W: 0, H: 0, dpr: 1, showCur: true };
const cv = $('map'), cx = cv.getContext('2d', { alpha: false });
const PALS = ['field', 'field', 'field', 'forest', 'field', 'field', 'wheat', 'ash', 'field', 'canal'];

function resize() {
  V.dpr = Math.min(3, window.devicePixelRatio || 1); const r = $('app').getBoundingClientRect(); V.W = cv.width = Math.max(1, Math.round(r.width * V.dpr)); V.H = cv.height = Math.max(1, Math.round(r.height * V.dpr));
  V.padB = 0; autoZoom(); clampCam(true);
}
function autoZoom() { const want = r => Math.max(1, Math.round(r * V.dpr / 32)); const w = V.W / V.dpr; const base = w < 560 ? 42 : w < 1000 ? 48 : 64; V.k = Math.max(1, want(base) + OPT.zoom); if (V.k * 32 / V.dpr < 26) V.k++; }
const ts = () => V.k * 32;
const mapW = () => S.map[0].length * ts(), mapH = () => S.map.length * ts();
/* 上の見出しと左下の情報窓が隠す高さ（実測）。t 上、b 自動で映すときの下、lb 指で動かせる下の端。
 * どの升も、必ず見出しと情報窓の間まで動かせるようにする */
function pads() {
  const a = $('app').getBoundingClientRect(), h = $('hud'), n = $('info'), tp = $('tip'); if (!h.hidden) V.padT = h.getBoundingClientRect().bottom - a.top + 8; if (!n.hidden) V.padB = Math.max(V.padB || 0, n.offsetHeight + 16);
  const t = Math.max(V.padT || 64, tp.hidden ? 0 : tp.getBoundingClientRect().bottom - a.top + 8), lb = Math.min(V.padB || 150, a.height * 0.5); return { t: t * V.dpr, b: (a.width < 1000 ? lb : 40) * V.dpr, lb: lb * V.dpr };
}
function clampCam(tight) {
  if (!S || !S.map) return; const p = pads(), padT = p.t, padB = tight ? p.b : p.lb, padX = 12 * V.dpr;
  V.x = mapW() + padX * 2 <= V.W ? (mapW() - V.W) / 2 : clamp(V.x, -padX, mapW() - V.W + padX);
  const y0 = -padT, y1 = mapH() - V.H + padB; V.y = tight && y1 <= y0 ? (y0 + y1) / 2 : clamp(V.y, Math.min(y0, y1), Math.max(y0, y1));
}
function centerOn(x, y) { V.x = x * ts() + ts() / 2 - V.W / 2; const p = pads(); V.y = y * ts() + ts() / 2 - (V.H + p.t - p.b) / 2; clampCam(true); }
async function panTo(x, y, force) {
  const m = ts() * 2.2, p = pads(), sx = x * ts() - V.x, sy = y * ts() - V.y, okx = !force && sx > m && sx < V.W - m - ts(), oky = !force && sy > Math.max(m + 30 * V.dpr, p.t) && sy < V.H - Math.max(m, p.b) - ts(); if (okx && oky) return;
  const x0 = V.x, y0 = V.y; centerOn(x, y); const x1 = okx ? x0 : V.x, y1 = oky ? y0 : V.y; // 見えている向きは動かさない V.x = x0; V.y = y0; if (Math.hypot(x1 - x0, y1 - y0) < 4) return;
  await tween(CALM ? 1 : 220, k => { const e = k * (2 - k); V.x = x0 + (x1 - x0) * e; V.y = y0 + (y1 - y0) * e; });
}
function buildIfNeeded() {
  if (V.mapch === S.ch && V.mapv === S.mapv) return;
  V.map = drawMap(S.map, PALS[S.ch]); V.mapch = S.ch; V.mapv = S.mapv; V.waters = []; S.map.forEach((r, y) => [...r].forEach((c, x) => { if ('r~'.includes(c)) V.waters.push([x, y]); }));
}
/* ---------- 描画 ---------- */
function draw(now) {
  requestAnimationFrame(draw); if (!V.on && V.nt) { V.nt = 0; Snd.near(0); } if (!V.on || !S || !S.map || B.on && ART.on) return; // 戦闘中は隠れているので描かない
  buildIfNeeded(); const T = ts(), t = now / 1000, k = V.k; cx.imageSmoothingEnabled = false; cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = S.indoor ? '#1d1a24' : '#12231f'; cx.fillRect(0, 0, V.W, V.H);
  const shx = V.shake ? Math.round((Math.random() - 0.5) * V.shake * k) : 0, X0 = Math.round(-V.x) + shx, Y0 = Math.round(-V.y) + (V.shake ? Math.round((Math.random() - 0.5) * V.shake * k) : 0);
  const mz0 = V.map.z || 1; cx.imageSmoothingEnabled = mz0 > 1; cx.drawImage(V.map, X0, Y0, V.map.width / mz0 * k, V.map.height / mz0 * k); cx.imageSmoothingEnabled = false; const px = x => X0 + x * T, py = y => Y0 + y * T; if (V.heaven) heaven(Y0, T, V.heaven);
  if (t - (V.nt || 0) > 0.5 || t < V.nt) { V.nt = t; let n = 0; for (const [x, y] of V.waters) { const X = px(x), Y = py(y); if (X > -T && X < V.W && Y > -T && Y < V.H) n++; } Snd.near(chap().amb === 'water' ? 0 : Math.min(1, n * T * T / (V.W * V.H) * 5) * 0.8); }
  // 水のきらめき
  if (!CALM) for (const [x, y] of V.waters) { const h = hash(x, y, 40), p = (t * 0.35 + h) % 1; if (p < 0.5) { cx.fillStyle = `rgba(225,240,240,${0.5 * Math.sin(p * 2 * Math.PI)})`; const wx = px(x) + (6 + h * 12) * k, wy = py(y) + (8 + hash(x, y, 41) * 16) * k; if (mz0 > 1) { cx.beginPath(); cx.ellipse(wx + 4 * k, wy, 4.4 * k, 0.55 * k, 0, 0, 7); cx.fill(); } else cx.fillRect(wx + 2 * k, wy, 6 * k, k); } }
  const paint = (set, col, edge) => { if (!set) return; for (const q of set) { const x = q % 64, y = q >> 6; cx.fillStyle = col; cx.fillRect(px(x) + k, py(y) + k, T - 2 * k, T - 2 * k); if (edge) { cx.fillStyle = edge; for (const [dx, dy, a, b, w, h] of [[0, -1, 0, 0, T, k * 2], [0, 1, 0, T - 2 * k, T, k * 2], [-1, 0, 0, 0, 2 * k, T], [1, 0, T - 2 * k, 0, 2 * k, T]]) if (!set.has(key(x + dx, y + dy)) || x + dx < 0) cx.fillRect(px(x) + a, py(y) + b, w, h); } } };
  const pu = 0.34 + 0.08 * Math.sin(t * 4);
  if (V.sight) { paint(V.sight.nx, 'rgba(250,214,110,.24)'); paint(V.sight.now, `rgba(246,196,60,${0.26 + 0.06 * Math.sin(t * 3)})`, 'rgba(255,224,130,.85)'); }
  if (chap().mark) { const mz = chap().mark(); if (mz) paint(new Set(mz.map(([x, y]) => key(x, y))), `rgba(236,120,40,${0.2 + 0.05 * Math.sin(t * 3)})`, 'rgba(255,170,90,.8)'); }
  if (V.danger) paint(V.danger, 'rgba(190,40,90,.24)', 'rgba(230,70,110,.8)');
  if (V.atk) paint(V.atk, `rgba(214,58,44,${pu})`); if (V.move) paint(V.move, `rgba(62,120,220,${pu + 0.06})`, 'rgba(180,215,255,.65)'); if (V.tiles) paint(V.tiles, `rgba(80,190,140,${pu + 0.1})`, 'rgba(200,255,220,.8)');
  if (V.path && V.path.length > 1) drawPath(V.path, px, py, k);
  if (S.wv && !S.hard && S.phase === 'p') for (const q of S.wv.pend) steps(px(q.x), py(q.y), k, t, !!unitAt(q.x, q.y));
  for (const a of chap().acts || []) { const d = actDone(a.id); const ps = propSprite(a.k, d); cx.imageSmoothingEnabled = ps.width > 32; cx.drawImage(ps, px(a.x), py(a.y) - 8 * k, 32 * k, 40 * k); cx.imageSmoothingEnabled = false; if (!d && actOn(a) && S.phase === 'p' && !unitAt(a.x, a.y)) { const o = Math.round(Math.sin(t * 4) * 1.5) * k; cx.fillStyle = '#1d1626'; cx.fillRect(px(a.x) + 13 * k, py(a.y) - 16 * k + o, 6 * k, 12 * k); cx.fillStyle = '#ffd25a'; cx.fillRect(px(a.x) + 15 * k, py(a.y) - 15 * k + o, 2 * k, 6 * k); cx.fillRect(px(a.x) + 15 * k, py(a.y) - 7 * k + o, 2 * k, 2 * k); } }
  // 駒
  const list = S.units.filter(u => u.on && !u.by && (seen(u) || V.off.has(u.uid))).concat(V.ghosts.map(g => g.u)); list.sort((a, b) => ((V.off.get(a.uid) || a).y - (V.off.get(b.uid) || b).y) || a.x - b.x);
  const beat = Math.floor(t * 2.2) % 2;
  for (const u of list) drawUnit(u, px, py, k, t, beat, T);
  for (const r of chap().rooms || []) { const v = V.veil && V.veil.find(q => q.r === r), q = v ? v.k : roomShut(r.a[0], r.a[1]) ? 1 : 0; if (q > 0) veil(r.a, q, px, py, k); }
  if (S.fog || V.mist) { cx.fillStyle = 'rgb(16,22,40)'; for (let y = 0; y < S.map.length; y++) for (let x = 0; x < S.map[0].length; x++) { const a = V.mist ? V.mist.a(x, y) : visible(x, y) ? 0 : 1; if (a) { cx.globalAlpha = 0.56 * a; cx.fillRect(px(x), py(y), T, T); } } cx.globalAlpha = 1; }
  const c = chap(); if (c.night) { cx.globalCompositeOperation = 'multiply'; cx.fillStyle = c.night === 1 ? '#8fa4c8' : skyCol(V.sky ?? altars()); cx.fillRect(0, 0, V.W, V.H); cx.globalCompositeOperation = 'source-over'; }
  if (!CALM) { cx.globalAlpha = 1; weather(c, t); }
  stageDraw(px, py, k, T, t);
  if (V.tgt) for (const o of V.tgt.all) { const on = o === V.tgt.cur; frame(px(o.x), py(o.y), T, k, on ? '#ffe08a' : '#ffffff88', on ? Math.sin(t * 8) * k : 0); }
  if (V.showCur && inMap(V.cur.x, V.cur.y)) frame(px(V.cur.x), py(V.cur.y), T, k, '#fff6dc', Math.sin(t * 5) * k);
  V.fx = V.fx.filter(f => { f.t0 = f.t0 ?? t; const a = (t - f.t0) * (ffwd ? 4 : OPT.spd) / f.d; if (a >= 1) return false; f.draw(a, px, py, k, T); return true; });
}
/* 扉が開くまで中の見えない部屋 */
function veil([x0, y0, x1, y1], a, px, py, k) {
  const x = px(x0), y = py(y0), w = px(x1 + 1) - x, h = py(y1 + 1) - y, X = x + w / 2, Y = y + h / 2; cx.save(); cx.globalAlpha = a; cx.fillStyle = '#17131f'; cx.fillRect(x, y, w, h);
  const g = cx.createRadialGradient(X, Y, 4 * k, X, Y, w * 0.55); g.addColorStop(0, 'rgba(92,80,116,.42)'); g.addColorStop(1, 'rgba(92,80,116,0)'); cx.fillStyle = g; cx.fillRect(x, y, w, h);
  cx.globalAlpha = a * 0.9; cx.fillStyle = '#d9cbb0'; cx.font = `${22 * k}px "Shippori Mincho B1",serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('？', X, Y); cx.restore();
}
/* 増援の前触れ：足音の印（味方が立っていれば青＝阻止） */
function steps(x, y, k, t, held) {
  const a = 0.62 + 0.3 * Math.sin(t * 5); cx.globalAlpha = a; cx.fillStyle = held ? '#2b63b0' : '#a02a1c'; cx.fillRect(x + 2 * k, y + 2 * k, 28 * k, 28 * k); cx.globalAlpha = 1; cx.fillStyle = held ? '#cfe6ff' : '#ffe2b0';
  for (const [i, dx, dy] of [[0, 8, 17], [1, 17, 7]]) { const o = (Math.floor(t * 3) % 2 === i) ? -1 : 0; for (const [a1, b1, w, h] of [[0, 0, 6, 5], [1, -1, 4, 1], [1, 6, 4, 3]]) cx.fillRect(x + (dx + a1) * k, y + (dy + b1 + o) * k, w * k, h * k); }
}
/* 霧の濃さ。灯籠が三つともれば消える */
const mistK = () => V.mist && S.lit === 3 ? V.mist.k : chap().fog && !S.fog ? 0 : 1;
function weather(c, t) {
  const w = c.scene === 'forest' ? 'mist' : c.scene === 'capital' ? 'ember' : c.scene === 'plain' ? 'wheat' : c.scene === 'village' ? 'leaf' : null; if (!w) return;
  if (w === 'mist') { cx.globalAlpha = mistK(); for (let i = 0; i < 6; i++) { const y = V.H * (0.08 + i * 0.17), x = ((t * (12 + i * 4) * V.dpr + i * 377) % (V.W * 1.6)) - V.W * 0.5, g = cx.createLinearGradient(x, 0, x + V.W * 0.7, 0); g.addColorStop(0, 'rgba(200,215,225,0)'); g.addColorStop(0.5, 'rgba(200,215,225,.11)'); g.addColorStop(1, 'rgba(200,215,225,0)'); cx.fillStyle = g; cx.fillRect(x, y, V.W * 0.7, V.H * 0.13); } cx.globalAlpha = 1; return; }
  for (let i = 0; i < 26; i++) { const s = V.k * (w === 'leaf' ? 2 : 1), h = hash(i, 51), u = hash(i, 52), v = (t * (0.03 + h * 0.04) + u) % 1; cx.fillStyle = w === 'ember' ? (i % 2 ? '#ff9a58' : '#ffc890') : w === 'leaf' ? '#cfe08a' : '#f4dc8c'; if (w === 'leaf' && i > 8) break; const x = ((h * 1.3 + v * (w === 'ember' ? 0.12 : 0.7) + Math.sin(t + i) * 0.015) % 1.1) * V.W, y = w === 'ember' ? (1 - v) * V.H : ((u + v * 0.5) % 1) * V.H; cx.globalAlpha = 0.75 * Math.sin(v * Math.PI); cx.fillRect(x | 0, y | 0, s * 2, s * (w === 'ember' ? 2 : 1)); } cx.globalAlpha = 1;
}
function frame(x, y, T, k, col, o) { const a = Math.round(-1 * k - o), b = T - a, l = 9 * k, w = 2 * k; for (const [c, d] of [['#1d1626', k], [col, 0]]) { cx.fillStyle = c; for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = x + (sx ? b - w : a), Y = y + (sy ? b - w : a); cx.fillRect((sx ? X - l + w : X) + d, Y + d, l, w); cx.fillRect(X + d, (sy ? Y - l + w : Y) + d, w, l); } } }
function drawPath(p, px, py, k) {
  const T = 32 * k, m = ([x, y]) => [px(x) + T / 2, py(y) + T / 2]; cx.lineJoin = 'round'; cx.lineCap = 'round';
  const a = m(p[p.length - 2]), b = m(p[p.length - 1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const [c, w] of [['#1d1626', 9], ['#ffe9b0', 5]]) { cx.strokeStyle = cx.fillStyle = c; cx.lineWidth = w * k; cx.beginPath(); p.forEach((q, i) => { const [x, y] = m(q); i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.stroke(); const r = (w === 9 ? 12 : 9) * k; cx.beginPath(); for (const d of [0, 2.3, -2.3]) cx.lineTo(b[0] + Math.cos(an + d) * r, b[1] + Math.sin(an + d) * r); cx.closePath(); cx.fill(); }
}
/* 武器の印。三すくみが地図だけで読めるよう、装備中の武器を丸の中に出す。c 丸の色 s 線 f 面 */
const WMARK = (() => {
  const book = { f: 'M3 6C7 4 10 5 12 7C14 5 17 4 21 6V18C17 16 14 17 12 19C10 17 7 16 3 18Z' };
  const G = { sword: { c: '#b2453b', f: 'M21.5 2.5L20.5 8L11.5 17L7 12.5L16 3.5ZM5.5 11.5L12.5 18.5L10.8 20.2L3.8 13.2ZM5.8 16L8 18.2L4.7 21.5L2.5 19.3Z' }, lance: { c: '#3d6da6', f: 'M23 1L21 9.5L13.5 13.5L10.5 10.5L14.5 3Z', s: 'M12 12L2.5 21.5', w: 2.9 }, axe: { c: '#4b8748', f: 'M10.5 4C16 -1 25 6 22 16C19.5 13.5 17 13 13.5 13.5L8.5 8.5Z', s: 'M14 8L4 21', w: 2.9 }, bow: { c: '#a8742c', s: 'M6 2.5C19 4 20 9 21.5 18L6 2.5M3.5 20.5L16.5 7.5', w: 2.4 }, staff: { c: '#5b8f88', s: 'M5 21.5L13.5 10M20.5 6.5A4 4 0 1 1 12.5 6.5A4 4 0 1 1 20.5 6.5', w: 2.9 }, fire: { ...book, c: '#b0602c' }, light: { ...book, c: '#b6973a' }, dark: { ...book, c: '#5d4380' } }, C = {};
  return (t, d) => { const g = G[t]; if (!g) return null; const id = t + d; if (C[id]) return C[id]; const c = cv2(d, d), x = c.getContext('2d'), z = d / 32; x.beginPath(); x.arc(d / 2, d / 2, d / 2 - z, 0, 7); x.fillStyle = '#2a1c18'; x.fill(); x.beginPath(); x.arc(d / 2, d / 2, d / 2 - 3 * z, 0, 7); x.fillStyle = g.c; x.fill(); x.translate(5.2 * z, 5.2 * z); x.scale(z * 0.9, z * 0.9); x.fillStyle = x.strokeStyle = '#fff8e6'; x.lineCap = 'round'; x.lineJoin = 'round'; if (g.f) x.fill(new Path2D(g.f)); if (g.s) { x.lineWidth = g.w; x.stroke(new Path2D(g.s)); } if (g.f === book.f) { x.strokeStyle = g.c; x.lineWidth = 1.8; x.stroke(new Path2D('M12 7V19')); } return C[id] = c; };
})();
const armOf = u => { const i = eqw(u) || stavesOf(u)[0]; return i ? it(i).t || (it(i).k === 's' ? 'staff' : null) : null; };
function drawUnit(u, px, py, k, t, beat, T) {
  const o = V.off.get(u.uid), x = o ? o.x : u.x, y = o ? o.y : u.y, mv = o && o.walk; const slow = u.stt && u.stt.k === 'sleep';
  let fr = mv ? [2, 0, 3, 1][Math.floor(t * 11) % 4] : slow || u.act || CALM ? 0 : (beat ^ (u.uid & 1)); let im = mapSprite(u, fr); if (u.act && u.side === 'p' && !mv) im = grayOf(im);
  const X = px(0) + Math.round(x * T), Y = py(0) + Math.round(y * T), a = o && o.alpha !== undefined ? o.alpha : 1, fly = isFly(u) ? 3 : 0;
  cx.globalAlpha = y < -0.6 ? 0 : 0.32 * a; cx.fillStyle = '#10141c'; cx.beginPath(); cx.ellipse(X + T / 2, Y + 29.5 * k, 11 * k, 3.4 * k, 0, 0, 7); cx.fill(); cx.globalAlpha = a;
  if (u.tag === 'cart') { const fl = o && o.face !== undefined ? o.face < 0 : false; const cs = propSprite('cart'); cx.imageSmoothingEnabled = cs.width > 32; cx.drawImage(cs, X + (fl ? 7 : -7) * k, Y - 11 * k, 32 * k, 40 * k); cx.imageSmoothingEnabled = false; }
  const flip = o && o.face !== undefined ? o.face < 0 : u.side === 'e' && u.tag !== 'cart', W = SPW * k, H = SPH * k, dx = X - 4 * k, dy = Y - (12 + fly) * k + (o && o.jump ? -o.jump * k : 0);
  cx.save(); if (o && o.flash) cx.filter = 'brightness(2.4)'; if (flip) { cx.translate(dx + W, dy); cx.scale(-1, 1); cx.drawImage(im, 0, 0, W, H); } else cx.drawImage(im, dx, dy, W, H); cx.restore();
  if (a < 1) { cx.globalAlpha = 1; return; }
  const hp = (o && o.hp !== undefined ? o.hp : u.hp) / u.st.hp; if (hp < 1) { const w = 24 * k; cx.fillStyle = '#10141c'; cx.fillRect(X + 4 * k - k, Y + 30 * k - k, w + 2 * k, 4 * k); cx.fillStyle = hp > 0.5 ? '#7fd070' : hp > 0.25 ? '#f0c050' : '#f06048'; cx.fillRect(X + 4 * k, Y + 30 * k, Math.max(k, Math.round(w * hp)), 2 * k); }
  const wm = u.tag !== 'cart' && WMARK(armOf(u), Math.round(12.5 * k)); if (wm) { if (u.act) cx.globalAlpha = 0.6; cx.drawImage(wm, Math.round(X - 2 * k), Math.round(Y + 17.5 * k)); cx.globalAlpha = 1; }
  const ic = (n, c1, pts) => { const bx = X + (n ? 24 : -1) * k, by = Y - 3 * k; cx.fillStyle = '#1d1626'; cx.fillRect(bx - k, by - k, 9 * k, 9 * k); cx.fillStyle = c1; for (const [a1, b1, c2, d] of pts) cx.fillRect(bx + a1 * k, by + b1 * k, c2 * k, d * k); };
  if (u.boss) ic(0, '#ffd25a', [[0, 1, 1, 5], [3, 0, 1, 6], [6, 1, 1, 5], [0, 4, 7, 3]]); else if (u.drop) ic(0, '#8fe0a0', [[1, 2, 5, 4], [2, 1, 3, 1], [3, 0, 1, 7]]);
  if (u.carry) ic(1, U(u.carry).side === 'e' ? '#f08070' : '#8fc0ff', [[2, 0, 3, 3], [1, 3, 5, 3], [2, 6, 1, 1], [4, 6, 1, 1]]); else if (u.stt) ic(1, u.stt.k === 'sleep' ? '#a0c0ff' : '#e0a0f0', [[1, 0, 5, 1], [4, 1, 1, 2], [3, 3, 1, 1], [1, 4, 2, 2], [1, 6, 5, 1]]); else if (u.psn) ic(1, '#c080e0', [[2, 0, 3, 2], [1, 2, 5, 4], [2, 6, 3, 1]]);
  if (u.side === 'p' && !u.act && S.phase === 'p' && !mv && chapTalk(u)) ic(1, '#fff0b0', [[0, 0, 7, 5], [1, 5, 2, 2]]); else if (u.side !== 'p' && !mv && joinTalkers(u)) talkMark(X, Y, k);
}
/* 話せば仲間になる相手の、頭の上の吹き出し */
function talkMark(X, Y, k) {
  const x = X + 19 * k, y = Y - 14 * k, w = 17 * k, h = 11 * k; cx.save(); cx.beginPath(); cx.roundRect(x, y, w, h, 3.5 * k); cx.moveTo(x + 3 * k, y + h - k); cx.lineTo(x + 1.5 * k, y + h + 4.5 * k); cx.lineTo(x + 8 * k, y + h - k); cx.lineJoin = 'round'; cx.lineWidth = 2.4 * k; cx.strokeStyle = '#2a1c18'; cx.stroke(); cx.fillStyle = '#fff6dc'; cx.fill();
  cx.fillStyle = '#2f6fa8'; for (let i = 0; i < 3; i++) { cx.beginPath(); cx.arc(x + (4.2 + i * 4.3) * k, y + h / 2, 1.4 * k, 0, 7); cx.fill(); } cx.restore();
}
const chapTalk = u => talkTargets(u).length > 0;
/* 数字やきらめきの演出 */
function popText(x, y, text, col, big) { V.fx.push({ d: 0.9, draw(a, px, py, k, T) { cx.font = `${(big ? 17 : 13) * k}px DotGothic16,sans-serif`; cx.textAlign = 'center'; cx.lineWidth = 4 * k; cx.strokeStyle = '#1d1626'; cx.fillStyle = col; const X = px(x) + T / 2, Y = py(y) + T * 0.3 - Math.sin(Math.min(1, a * 2.4) * Math.PI / 2) * 13 * k; cx.globalAlpha = a > 0.75 ? (1 - a) * 4 : 1; cx.strokeText(text, X, Y); cx.fillText(text, X, Y); cx.globalAlpha = 1; } }); }
function sparkle(x, y, col, n = 14) { V.fx.push({ d: 0.8, draw(a, px, py, k, T) { cx.fillStyle = col; for (let i = 0; i < n; i++) { const an = i / n * 6.283, r = (4 + a * 16 + hash(i, 3) * 6) * k; cx.globalAlpha = 1 - a; cx.fillRect(px(x) + T / 2 + Math.cos(an) * r, py(y) + T / 2 - a * 12 * k + Math.sin(an) * r * 0.8, 2 * k, 2 * k); } cx.globalAlpha = 1; } }); }
/* 歩く人をなめらかに追う。画面の端へ近づいた分だけ動かす。地図の端で、それ以上寄れない向きは何もしない */
function track(x, y, ms) {
  const T = ts(), p = pads(), mx = Math.min(T * 2.4, (V.W - T) / 2), my = Math.max(0, Math.min(T * 1.7, (V.H - p.t - p.b - T) / 2)), x0 = V.x, y0 = V.y, X = x * T, Y = y * T, e = 1 - Math.exp(-ms / 75);
  V.x = clamp(x0, X + T + mx - V.W, X - mx); const lo = Y + T + my + p.b - V.H, hi = Y - my - p.t; V.y = lo > hi ? (lo + hi) / 2 : clamp(y0, lo, hi); const wx = V.x !== x0, wy = V.y !== y0; clampCam(true);
  const dx = wx ? V.x - x0 : 0, dy = wy ? V.y - y0 : 0; V.x = x0 + dx * e; V.y = y0 + dy * e; return Math.hypot(dx, dy);
}
/* 歩行。道のり全体を一続きの動きにして、升ごとに足を止めない */
async function walk(u, path) {
  if (path.length < 2) { [u.x, u.y] = path[path.length - 1]; return; }
  const o = { x: u.x, y: u.y, walk: 1, face: u.side === 'e' ? -1 : 1 }, n = path.length - 1, snd = isFly(u) ? 'fly' : u.mt ? 'hoof' : 'step'; V.off.set(u.uid, o); let i = -1, last = 0;
  const cam = (x, y, el) => { const d = V.follow ? track(x, y, Math.min(60, el - last)) : 0; last = el; return d; };
  await tween(85 * n, k => { const f = Math.min(n - 1, Math.floor(k * n)), [a, b] = f ? path[f] : [u.x, u.y], [x, y] = path[f + 1], q = k * n - f; if (f !== i) { i = f; if (x !== a) o.face = x > a ? 1 : -1; o.up = y < b; if (f % 2 === 0) Snd.se(snd); } o.x = a + (x - a) * q; o.y = b + (y - b) * q; cam(o.x, o.y, k * n * 85); });
  [u.x, u.y] = path[n]; V.off.delete(u.uid); last = 0; if (V.follow && track(u.x, u.y, 0) > 2) await tween(180, k => cam(u.x, u.y, k * 180));
}

/* ============================================================ 入力 */
let waiter = null; const hover = { fn: null };
const waitInput = fn => { hover.fn = fn || null; return new Promise(r => { waiter = r; }); };
function emit(ev) { if (!waiter) return false; const w = waiter; waiter = null; hover.fn = null; w(ev); return true; }
const evTile = e => { const r = cv.getBoundingClientRect(); return { x: Math.floor(((e.clientX - r.left) * V.dpr + V.x) / ts()), y: Math.floor(((e.clientY - r.top) * V.dpr + V.y) / ts()) }; };
function setCur(x, y, quiet) { if (!inMap(x, y) || (V.cur.x === x && V.cur.y === y)) return; V.cur = { x, y }; if (!quiet) Snd.se('cur'); showInfo(); if (hover.fn) hover.fn(x, y); }
const ptr = new Map(); let drag = null, pinch = 0;
cv.addEventListener('pointerdown', e => { Snd.init(); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* 合成イベント */ } ptr.set(e.pointerId, e); if (ptr.size === 1) drag = { x: e.clientX, y: e.clientY, vx: V.x, vy: V.y, m: false, btn: e.button }; else { drag = null; pinch = gap(); } });
const gap = () => { const [a, b] = [...ptr.values()]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); };
cv.addEventListener('pointermove', e => {
  if (!S || !S.map) return; if (ptr.has(e.pointerId)) ptr.set(e.pointerId, e);
  if (ptr.size === 2) { const g = gap(); if (g / pinch > 1.35) { zoom(1); pinch = g; } else if (g / pinch < 0.74) { zoom(-1); pinch = g; } return; }
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.m && Math.hypot(dx, dy) > 9) { drag.m = true; $('info').classList.add('mv'); } if (drag.m) { V.x = drag.vx - dx * V.dpr; V.y = drag.vy - dy * V.dpr; clampCam(); } }
  else if (e.pointerType === 'mouse' && V.on) { const t = evTile(e); setCur(t.x, t.y, true); }
});
const pup = e => { ptr.delete(e.pointerId); if (!ptr.size) $('info').classList.remove('mv'); if (drag && !drag.m && e.type === 'pointerup' && V.on && S && S.map) { if (drag.btn === 2) emit({ t: 'cancel' }); else { const t = evTile(e); if (inMap(t.x, t.y)) { setCur(t.x, t.y, true); emit({ t: 'tap', x: t.x, y: t.y }); } else emit({ t: 'cancel' }); } } if (!ptr.size) drag = null; };
cv.addEventListener('pointerup', pup); cv.addEventListener('pointercancel', pup); addEventListener('contextmenu', e => { e.preventDefault(); if (!$('cmd').hidden || !$('fc').hidden) escape_(); });
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1 : -1, e); }, { passive: false });
let zt = 0; function zoom(d, e) { const n = performance.now(); if (n - zt < 120) return; zt = n; const cxp = e ? e.clientX * V.dpr : V.W / 2, cyp = e ? e.clientY * V.dpr : V.H / 2, tx = (V.x + cxp) / ts(), ty = (V.y + cyp) / ts(), k0 = V.k; V.k = clamp(V.k + d, Math.max(1, Math.ceil(22 * V.dpr / 32)), Math.ceil(5 * V.dpr)); if (V.k === k0) return; OPT.zoom += V.k - k0; saveOpt(); V.x = tx * ts() - cxp; V.y = ty * ts() - cyp; clampCam(); }
/* キーボード：窓が開いていれば窓の中を、なければマップカーソルを動かす */
function topLayer() { for (const id of ['modal', 'cmd', 'fc', 'page']) if (!$(id).hidden) return id === 'modal' ? $(id).lastElementChild : $(id); return null; }
function escape_() { const l = topLayer(); if (l) { const b = l.querySelector('[data-esc]'); if (b) { b.click(); return; } if (l.id === 'cmd' && l.oncancel_) { l.oncancel_(); return; } } emit({ t: 'cancel' }); }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; Snd.init(); const k = e.key; if (e.target.tagName === 'INPUT' && k !== 'Escape') return;
  const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k], ok = k === 'Enter' || k === ' ' || k === 'z' || k === 'Z', no = k === 'Escape' || k === 'x' || k === 'X' || k === 'Backspace';
  if (!$('talk').hidden) { if (ok || no) { e.preventDefault(); (no && k === 'Escape' ? $('tskip') : $('talk')).click(); } return; } if (!$('battle').hidden) { if (ok || no) $('battle').click(); return; }
  if (no) { e.preventDefault(); escape_(); return; } const l = topLayer();
  if (l) { if (d) { e.preventDefault(); moveFocus(l, d); } else if (ok && k !== 'Enter' && k !== ' ') { e.preventDefault(); if (l.contains(document.activeElement)) document.activeElement.click(); } else if (ok && !l.contains(document.activeElement)) { e.preventDefault(); moveFocus(l, [0, 1]); } return; }
  if (!V.on || !S || !S.map) return; if (d) { e.preventDefault(); const x = clamp(V.cur.x + d[0], 0, S.map[0].length - 1), y = clamp(V.cur.y + d[1], 0, S.map.length - 1); setCur(x, y); panTo(x, y); } else if (ok) { e.preventDefault(); emit({ t: 'tap', x: V.cur.x, y: V.cur.y }); } else if (k === 'Tab') { e.preventDefault(); $('bNext').click(); } else if (k === 'd' || k === 'D') $('bDanger').click(); else if (k === 'm' || k === 'M') $('bMenu').click(); else if (k === 'e' || k === 'E') $('bEnd').click();
});
function moveFocus(l, d) { const bs = [...l.querySelectorAll('button:not(:disabled),input')].filter(b => b.offsetParent), c = bs.includes(document.activeElement) ? document.activeElement : null; if (!bs.length) return; if (!c) { bs[0].focus(); return; } const r = c.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2; let best = null, bs_ = 1e9; for (const b of bs) { if (b === c) continue; const q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - mx, dy = q.top + q.height / 2 - my, al = dx * d[0] + dy * d[1], ac = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if (al < 4) continue; const s = al + ac * 2.4; if (s < bs_) { bs_ = s; best = b; } } if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); Snd.se('cur'); } }
addEventListener('resize', resize);
