'use strict';
/* ============================================================
 * 山場の演出：会話の合図、村の焼き討ちと守り、仲間の加入、別れ
 * ふだんは静かに、山場だけ大きく見せる。一つ3秒ほど、押すと早送り
 * ============================================================ */
/* ---------- 会話の合図 ----------
 * 会話文の中に「@合図 値」だけの行を書く。返した数はミリ秒の間（ま）
 * @sword（王剣の場面。3秒）　@bgm 曲名　@quiet（曲を消す）　@se 効果音　@amb 環境音|off　@look red|dawn|dark|off　@wait ミリ秒　@shock（揺れと敵の曲）　@lamps（結末で、街の窓に明かりがともる） */
const LOOKS = ['red', 'dawn', 'dark'], AMB_OF = { camp: 'fire', village: 'field', forest: 'night', plain: 'wind', capital: 'wind', valley: 'wind', river: 'water', dungeon: 'drip', castle: 'hall', dusk: 'night', dawn: 'field' };
const look = k => { $('sbg').className = LOOKS.includes(k) ? 'look-' + k : ''; };
const CUE = {
  bgm: k => Snd.bgm(k), quiet: () => Snd.hush(1), se: k => Snd.se(k), amb: k => Snd.amb(k === 'off' ? null : k), look, wait: n => +n || 900, sword: () => { swordScene(); return 3000; },
  lamps: () => { SUN.lamp = 0.001; }, shock: () => { Snd.se('crash'); Snd.bgm('enemy'); if (!CALM && $('app').animate) $('app').animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-9px,5px)' }, { transform: 'translate(8px,-5px)' }, { transform: 'translate(0,0)' }], { duration: 320 }); },
};
function cue(line) { const [k, v] = line.slice(1).split(' '), r = CUE[k] && CUE[k](v); return k === 'wait' || k === 'sword' ? r : 0; }
const sceneOff = () => document.querySelectorAll('.scn').forEach(e => e.remove());
/* 地図の上で流れる環境音。章に amb があればそれを、なければ場所で決める */
const MAPAMB = { village: 'field', valley: 'wind', dungeon: 'drip', forest: 'night', river: 'field', castle: 'hall', plain: 'wind', capital: 'wind' }, mapAmb = () => chap().amb || MAPAMB[chap().scene] || null;
/* 会話の始めと終わり。終わったら、変えた曲と音を元に戻す（章の前の会話は、次の画面が曲を決める） */
function stageTalk(bg) {
  const m = Snd.now, st = S && S.phase; let used = 0; if (bg) { look(); Snd.amb(AMB_OF[bg] || null); }
  return { cue(l) { if (/^@(bgm|shock)/.test(l)) used = 1; return cue(l); }, end() { sceneOff(); Snd.hush(0); if (bg || V.on) Snd.amb(V.on ? mapAmb() : null); if (used && st !== 'story' && Snd.now !== m) Snd.bgm(m); } };
}
/* ---------- 地図の上の演出 ---------- */
const css = v => v / V.dpr;
async function zoomTo(x, y, z) {
  const m = $('map'); if (CALM) return; if (z !== 1) m.style.transformOrigin = `${css(x * ts() + ts() / 2 - V.x)}px ${css(y * ts() + ts() / 2 - V.y)}px`;
  m.style.transition = `transform ${0.4 / OPT.spd}s ease-out`; m.style.transform = z === 1 ? '' : `scale(${z})`; await sleep(z === 1 ? 200 : 320);
}
function flame(X, Y, s, t, n) {
  const h0 = s * (1 + 0.14 * Math.sin(t * 9 + n) + 0.09 * Math.sin(t * 17 + n * 2)), w0 = Math.sin(t * 6 + n) * s * 0.12;
  for (const [q, c] of [[1, '#c9482a'], [0.72, '#f0913a'], [0.42, '#ffe7a6']]) { const w = s * 0.36 * q, h = h0 * q, d = w0 * q; cx.fillStyle = c; cx.beginPath(); cx.moveTo(X - w, Y); cx.bezierCurveTo(X - w * 1.2, Y - h * 0.5, X - w * 0.1 + d, Y - h * 0.55, X + d, Y - h); cx.bezierCurveTo(X + w * 0.35 + d, Y - h * 0.55, X + w * 1.2, Y - h * 0.5, X + w, Y); cx.quadraticCurveTo(X, Y + s * 0.2, X - w, Y); cx.fill(); }
}
function smoke(X, Y, T, t, n, a, high, col) { for (let i = 0; i < n; i++) { const v = (t * 0.2 + i / n) % 1, r = T * (0.07 + v * 0.22) * (n > 5 ? 1.5 : 1); cx.globalAlpha = a * Math.sin(v * Math.PI); cx.fillStyle = col; cx.beginPath(); cx.arc(X + Math.sin(i * 2.4 + v * 3) * T * 0.07 + v * T * 0.4, Y - v * T * high, r, 0, 7); cx.fill(); } cx.globalAlpha = 1; }
function halo(X, Y, r, c, a) { if (a <= 0) return; const g = cx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); cx.fillStyle = g; cx.fillRect(X - r, Y - r, r * 2, r * 2); }
const RUIN = { v: -1, c: -1, l: [] };
function ruins() { if (RUIN.v !== S.mapv || RUIN.c !== S.ch) { RUIN.v = S.mapv; RUIN.c = S.ch; RUIN.l = []; S.map.forEach((r, y) => [...r].forEach((q, x) => { if (q === 'x') RUIN.l.push([x, y]); })); } return RUIN.l; }
/* 焼け跡の煙、燃える村、明かりのともる村、別れの灯。view.js の draw から毎回呼ぶ */
function stageDraw(px, py, k, T, t) {
  const n = CALM ? 1 : t; windows(px, py, k, T, n); lasting(px, py, k, T, n); for (const [x, y] of ruins()) if (!S.fog || visible(x, y)) smoke(px(x) + T * 0.45, py(y) + T * 0.45, T, n + x, 4, 0.3, 1.25, '#4a4442');
  const b = V.burn; if (b) { const X = px(b.x), Y = py(b.y); smoke(X + T * 0.5, Y + T * 0.2, T, t * 1.8, 11, 0.55 * b.k, 2.3, '#2c2624'); halo(X + T / 2, Y + T / 2, T * 2.4, '255,130,50', 0.5 * b.k * (0.88 + 0.12 * Math.sin(t * 13))); [[0.3, 0.3, 0.42], [0.68, 0.36, 0.46], [0.06, 0.7, 0.4], [0.94, 0.72, 0.44], [0.48, 0.58, 0.5], [0.24, 0.92, 0.46], [0.76, 0.96, 0.48]].forEach(([a, c, s], i) => { const g = Math.min(1, Math.max(0, b.k * 1.9 - i * 0.13)); if (g) flame(X + a * T, Y + c * T, s * T * g * 1.1, t, i * 2.3); }); }
  if (V.lit) for (const [x, y, q] of V.lit) { const X = px(x) + T / 2, Y = py(y) + T / 2; cx.globalCompositeOperation = 'lighter'; halo(X, Y, T * 1.7, '255,160,70', 0.42 * q.k * (0.94 + 0.06 * Math.sin(t * 5 + x))); cx.globalCompositeOperation = 'source-over'; }
  const m = V.mourn; if (m) {
    const X = px(m.u.x), Y = py(m.u.y), lx = X - T * 0.2, ly = Y + T * 0.92; cx.fillStyle = `rgba(9,11,18,${0.8 * m.k})`; cx.fillRect(0, 0, V.W, V.H); halo(X + T / 2, Y + T * 0.4, T * 2.2, '255,206,140', 0.34 * m.k * m.l); drawUnit(m.u, px, py, k, t, 0, T);
    if (m.l > 0.02) { halo(lx, ly - T * 0.15, T * 0.8, '255,190,100', 0.6 * m.k * m.l); cx.globalAlpha = m.k; flame(lx, ly, T * 0.52 * (0.35 + 0.65 * m.l), t, 1); cx.globalAlpha = 1; } else smoke(lx, ly - T * 0.05, T * 0.5, m.t0 ? t - m.t0 : 0, 3, 0.5 * m.k, 1.6, '#c9c2b6');
  }
  for (const f of V.layer) { cx.save(); f(px, py, k, T, n); cx.restore(); }
}
/* 村が焼かれる。曲が止まり、地図が村へ寄る */
async function burnVillage(x, y) {
  Snd.hush(1); await panTo(x, y); await zoomTo(x, y, 1.35); V.burn = { x, y, k: 0 }; Snd.se('blaze'); await tween(600, k => { V.burn.k = k; });
  Snd.se('crash'); V.shake = 5; for (let i = 0; i < 3; i++) sparkle(x, y, '#ff9a50', 16); await sleep(380); V.shake = 0; Snd.se('blaze');
  const msg = toast('<span class="red">村が焼き払われた……</span>', 1300); await tween(500, () => {}); setTer(x, y, 'x'); await tween(800, k => { V.burn.k = 1 - k * 0.8; }); await msg; V.burn = null; await zoomTo(x, y, 1); Snd.hush(0);
}
/* 守りきった村に、明かりがともる。村を狙う敵が来る章だけ */
const THANKS = ['ありがとう！　村は無事だ！', '助かった……！　本当に、ありがとう！'];
async function thankVillages() {
  const w = (chap().waves || []).filter(q => q.ai === 'vill'); if (!w.length || (S.ch !== 1 && !w.some(q => S.wv && S.wv.n && S.wv.n[q.id]))) return;
  const l = []; S.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'V' || c === 'v') l.push([x, y, { k: 0 }]); })); if (!l.length) return; V.lit = l; let say = null;
  for (const [x, y, q] of l.slice(0, 3)) { await panTo(x, y); Snd.se('light'); if (!say) { Snd.se('cheer'); $('toast').classList.add('low'); say = toast(`「${THANKS[ruins().length ? 1 : 0]}」`, l.length > 1 ? 2100 : 1500); } await tween(420, k => { q.k = k; }); await sleep(220); } await say; $('toast').classList.remove('low'); await sleep(200);
}
/* 仲間が加わる。顔と肩書きと名前を大きく出す。押すと閉じる */
async function joinCard(id) {
  const c = D.chars[id], u = Uc(id), el = document.createElement('div'); el.className = 'jcard'; Snd.jingle('join');
  el.innerHTML = `<div class="jb"><canvas width="96" height="96"></canvas><div><p>${c.jt || c.tt || (u ? D.classes[u.cls].n : '')}</p><h1>${c.n}</h1><hr><p class="gold">仲間になった</p></div></div>`; const f = el.querySelector('canvas'); if (ART.on) f.width = f.height = 288; drawTo(f, portrait(id)); $('app').append(el);
  await new Promise(r => { const s = session, at = performance.now(); let live = 1; const end = () => { if (!live) return; live = 0; removeEventListener('keydown', key, true); el.remove(); if (s === session) r(); }, key = e => { e.preventDefault(); e.stopPropagation(); if (performance.now() - at > 200) end(); }; el.onclick = () => { if (performance.now() - at > 200) end(); }; addEventListener('keydown', key, true); setTimeout(end, 2600 / OPT.spd); });
}
/* 別れ。その人だけが明るく残り、最後の言葉のあと、灯が消える */
async function farewell(u, last, after) {
  const m = Snd.now, o = { x: u.x, y: u.y, alpha: 0.999 }; await panTo(u.x, u.y); V.ghosts.push({ u }); V.off.set(u.uid, o); V.mourn = { u, k: 0, l: 1 }; Snd.bgm('sad'); await tween(500, k => { V.mourn.k = k; });
  await talk(`${u.id}|${last}`); Snd.hush(1); await sleep(250); Snd.se('puff'); await tween(650, k => { V.mourn.l = 1 - k; }); V.mourn.t0 = performance.now() / 1000; await tween(700, k => { o.alpha = 0.999 * (1 - k); }); await talk(`*|${after}`);
  Snd.hush(0); await tween(350, k => { V.mourn.k = 1 - k; }); V.mourn = null; V.off.delete(u.uid); V.ghosts = []; Snd.bgm(m);
}
/* 途中で画面を離れるとき、演出を片付ける */
function stageReset() { SLOW = 1; B.cam = null; Snd.hush(0); Snd.amb(null); Snd.near(0); look(); $('toast').classList.remove('low'); Object.assign(V, { burn: null, lit: null, mourn: null, layer: [], red: undefined, sky: undefined, heaven: 0, mist: null, noro: undefined, bridge: undefined, wake: 0 }); SUN.n++; const m = $('map'); m.style.transition = 'none'; m.style.transform = ''; document.querySelectorAll('.jcard,.scn,#bname').forEach(e => e.remove()); }
/* ============================================================
 * 章ごとの見せ場。章の仕掛けは { k:'show', s:名前, … } を返し、playFx が SHOW[名前] を呼ぶ
 * PRE は、地図が描き直される前の絵を取っておく下ごしらえ（playFx の始めに呼ぶ）
 * ============================================================ */
const layer = f => { V.layer.push(f); return () => { V.layer = V.layer.filter(q => q !== f); }; };
const ease = k => k * k * (3 - 2 * k), cl1 = v => clamp(v, 0, 1), hyp = Math.hypot;
/* 変わる前の升の絵。reveal は、それを上に重ねて少しずつ外す（cut が、残す範囲を決める） */
const snap = l => V.map ? l.map(([x, y]) => { const z = 32 * (V.map.z || 1), c = cv2(z, z); c.getContext('2d').drawImage(V.map, x * z, y * z, z, z, 0, 0, z, z); return { x, y, c }; }) : [];
const oldTiles = (l, st, cut) => layer((px, py, k, T) => { for (const q of l) { const X = px(q.x), Y = py(q.y), r = cut(q, st.k); if (!r) continue; const [a, b, w, h, dy = 0] = r; if (w <= 0 || h <= 0) continue; cx.save(); cx.beginPath(); cx.rect(X + a * T, Y + b * T, w * T, h * T); cx.clip(); cx.imageSmoothingEnabled = true; cx.drawImage(q.c, X, Y + dy * T, T, T); cx.restore(); } });
/* 縁のやわらかい煙の一かたまり */
const PUFF = {}; function puff(X, Y, r, col, a) { let c = PUFF[col]; if (!c) { c = PUFF[col] = cv2(64, 64); const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 32), n = parseInt(col.slice(1), 16), rgb = [n >> 16, n >> 8 & 255, n & 255].join(); q.addColorStop(0, `rgba(${rgb},.95)`); q.addColorStop(0.45, `rgba(${rgb},.6)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); } if (a <= 0) return; cx.globalAlpha = Math.min(1, a); cx.imageSmoothingEnabled = true; cx.drawImage(c, X - r, Y - r, r * 2, r * 2); }
const dust = (x, y, n = 1, col = '#cdbd9c') => { for (let i = 0; i < n; i++) V.fx.push({ d: 0.9, draw(a, px, py, k, T) { for (let j = 0; j < 7; j++) { const h = hash(j, i + 70), r = T * (0.09 + 0.2 * a) * (0.7 + h * 0.6); puff(px(x) + T * (0.5 + (j / 6 - 0.5) * (0.7 + a * 1.3)), py(y) + T * (0.82 - a * (0.2 + h * 0.4)), r * 1.7, col, 0.75 * (1 - a)); } cx.globalAlpha = 1; } }); };
/* その章のあいだ、ずっと見えているもの：警鐘の赤い縁、ともした灯籠、のろし、祭壇の黒い煙、上げた跳ね橋 */
/* 夜の家の窓明かり。四章はともっている（仲間が隠れている家だけは暗い）。終章は、帝国を恐れて消しているので、訪ねた家から順にともり、勝つと全部ともる */
const WIN = { V: [[25.52, 13.3, .8], [11.94, 16.4, .8], [22.4, 25.5, 1]], H: [[20.62, 22.9, 1]] }, HOMES = { v: -1, c: -1, l: [] };
function windows(px, py, k, T, t) {
  const c = chap(); if (!c.night) return; if (HOMES.v !== S.mapv || HOMES.c !== S.ch) { HOMES.v = S.mapv; HOMES.c = S.ch; HOMES.l = []; S.map.forEach((r, y) => [...r].forEach((q, x) => { if ('VvH'.includes(q)) HOMES.l.push([x, y, q]); })); }
  cx.save(); cx.globalCompositeOperation = 'lighter';
  for (const [x, y, q] of HOMES.l) {
    const X = px(x), Y = py(y); if (X < -T * 2 || Y < -T * 2 || X > V.W + T || Y > V.H + T) continue; const vis = (c.visits || {})[x + ',' + y], been = S.fired['v' + x + ',' + y];
    let a = c.night === 1 ? (vis && vis.join && !been ? 0 : 1) : Math.max(been ? 1 : 0, cl1((V.wake || 0) * 1.6 - hash(x, y, 77) * 0.6)); if (a <= 0) continue; if (S.fog && !visible(x, y)) a *= 0.55; const on = !unitAt(x, y);
    halo(X + T * 0.62, Y + T * 0.92, T * 1.15, '255,170,84', 0.2 * a); for (const [u, v, s] of WIN[q === 'H' ? 'H' : 'V']) { const f = a * (0.9 + 0.06 * Math.sin(t * 2.3 + x * 3 + u) + 0.04 * Math.sin(t * 7.1 + y * 5 + u)), wx = X + u * k, wy = Y + v * k; halo(wx, wy, T * 0.36 * s, '255,178,86', 0.55 * f); if (on) { cx.fillStyle = `rgba(255,214,130,${0.85 * f})`; cx.fillRect(wx - 1.2 * s * k, wy - 1.2 * s * k, 2.4 * s * k, 2.4 * s * k); } }
  }
  cx.restore();
}
/* ---------- 結末の空 ----------
 * SUN.p は 0=日の出前　1=日の出　2=朝。同じ構図の3枚を重ねて、少しずつ移す（絵は proto-art/daylight.py で作った）。SUN.lamp は、窓の明かりがともっていく割合 */
const SUN = { p: 0, lamp: 0, n: 0 }, PANES = [[126, 254, 24, 78], [276, 350, 24, 66], [1505, 325, 22, 72], [1184, 462, 8, 32], [1203, 456, 8, 32], [1223, 455, 9, 34], [1097, 471, 9, 28], [1116, 466, 10, 32], [1034, 482, 6, 24], [1046, 479, 6, 26], [977, 502, 5, 15], [996, 496, 5, 18], [337, 390, 13, 58], [355, 398, 12, 56], [409, 420, 13, 52], [433, 426, 13, 52], [522, 467, 6, 32], [534, 471, 7, 30], [555, 482, 5, 24], [563, 486, 5, 24], [584, 491, 4, 20], [592, 492, 4, 20], [612, 496, 4, 18], [618, 497, 4, 18], [1304, 408, 13, 50], [1334, 400, 14, 50], [1403, 370, 15, 60], [1441, 360, 17, 62], [636, 502, 3, 16], [642, 503, 3, 15], [956, 503, 3, 14], [961, 503, 3, 14], [743, 334, 2, 5], [747, 334, 2, 5], [793, 301, 4, 7], [807, 301, 4, 7], [853, 334, 2, 5], [861, 334, 2, 5]];
function skyRun(cv, tick) {
  const n = ++SUN.n, ses = session; cv.kind = 'sky'; for (const k of ['early', 'dawn', 'morning']) ART.bg(k, () => {}); let was = 0, t0 = 0, last = '';
  const f = now => {
    if (n !== SUN.n || ses !== session || cv.kind !== 'sky' || !cv.isConnected) return; requestAnimationFrame(f); if (now - was < (CALM ? 200 : 45)) return; const dt = was ? Math.min(0.2, (now - was) / 1000) : 0; was = now; t0 += dt; tick(dt * OPT.spd, t0);
    const p = SUN.p, q = `${p.toFixed(3)}${SUN.lamp.toFixed(2)}${Object.keys(ART.scenes)}`; if (q === last && (CALM || p < 1.3)) return; last = q; skyDraw(cv, p, t0);
  }; tick(0, 0); skyDraw(cv, SUN.p, 0); requestAnimationFrame(f);
}
function skyDraw(cv, p, t) {
  const A = ART.scenes, w = 1600, h = 900, g = cv.getContext('2d'); if (cv.width !== w) { cv.width = w; cv.height = h; } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const put = (im, a) => { if (im && a > 0) { g.globalAlpha = a; g.drawImage(im, 0, 0, w, h); } }, day = scene('dawn'), glow = (x, y, r, c, a) => { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(${c},${a})`); G.addColorStop(0.35, `rgba(${c},${a * 0.36})`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); };
  if (p < 1) { put(A.early || day, 1); put(day, ease(p)); } else { put(day, 1); put(A.morning, ease(cl1(p - 1))); } g.globalAlpha = 1;
  if (SUN.lamp > 0) { const day = p > 1 ? 1 - 0.85 * cl1(p - 1) : 1; g.globalCompositeOperation = 'lighter'; PANES.forEach(([x, y, a, b], i) => { const v = cl1(SUN.lamp * 1.5 - hash(i, 311) * 0.5) * day * (0.92 + 0.08 * Math.sin(t * 2 + i * 2.1)); if (v <= 0.01) return; glow(x, y, Math.max(a, b) * 1.3 + 4, '255,170,80', 0.42 * v); g.fillStyle = `rgba(255,196,104,${0.5 * v})`; g.fillRect(x - a / 2, y - b / 2, a, b); }); g.globalCompositeOperation = 'source-over'; }
  const up = cl1(p - 1), y = 352 - 268 * ease(up), a = cl1((p - 0.5) * 2); if (a > 0) { g.globalCompositeOperation = 'screen'; g.save(); if (up < 0.25) { g.beginPath(); g.rect(0, 0, w, 353); g.rect(935, 0, w, 356); g.clip(); } glow(952 + 60 * up, y, 330 + 120 * up, '255,232,170', (0.4 + 0.4 * up) * a); if (up > 0.02) { g.globalAlpha = cl1(up * 6); glow(952 + 60 * up, y, 62, '255,252,230', 1); glow(952 + 60 * up, y, 30, '255,255,248', 1); } g.restore(); g.globalCompositeOperation = 'source-over'; }
  if (p > 1.25 && !CALM) { g.strokeStyle = `rgba(60,66,92,${0.75 * cl1((p - 1.25) * 5)})`; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const u = (t * 0.021 + hash(i, 401) * 0.12) % 1.25 - 0.1, s = 7 + hash(i, 402) * 6, X = u * w, Y = 190 + hash(i, 403) * 80 - u * 70 + Math.sin(t * 0.6 + i) * 6, fl = Math.sin(t * (5 + hash(i, 404) * 2) + i) * s * 0.42; g.lineWidth = s * 0.17; g.beginPath(); g.moveTo(X - s, Y - fl); g.quadraticCurveTo(X - s * 0.4, Y - s * 0.32 - fl * 0.2, X, Y); g.quadraticCurveTo(X + s * 0.4, Y - s * 0.32 - fl * 0.2, X + s, Y - fl); g.stroke(); } }
}
/* 終わりの会話の間に、ゆっくり日が昇る。@lamps で窓の明かりがともる */
const skyTalk = () => { Object.assign(SUN, { p: 0.22, lamp: 0 }); skyRun($('sbg'), dt => { SUN.p = Math.min(SUN.lamp ? 1 : 0.6, SUN.p + dt * (SUN.lamp ? 0.05 : 0.016)); if (SUN.lamp) SUN.lamp = Math.min(1, SUN.lamp + dt / 3.5); }); };
/* それからの話。読み進めるか、時間がたつと、朝になる */
const skyEnd = (cv, pg) => { SUN.p = 1; SUN.lamp = 1; skyRun(cv, dt => { const r = pg.scrollTop / Math.max(1, pg.scrollHeight - pg.clientHeight), to = Math.max(1 + 1.15 * r, SUN.p + dt / 90); SUN.p = Math.min(2, SUN.p + Math.min(to - SUN.p, dt * 0.35)); }); };
function lasting(px, py, k, T, t) {
  const c = chap(), done = i => actDone(i);
  if (c.stealth && S.alarm) { const a = (V.red ?? 0.4) * (0.88 + 0.12 * Math.sin(t * 2.2)), W = V.W, H = V.H, r = Math.min(W, H) * 0.24; for (const [x0, y0, x1, y1] of [[0, 0, r, 0], [W, 0, W - r, 0], [0, 0, 0, r], [0, H, 0, H - r]]) { const g = cx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(176,30,20,${0.62 * a})`); g.addColorStop(0.45, `rgba(176,30,20,${0.2 * a})`); g.addColorStop(1, 'rgba(176,30,20,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); } }
  for (const a of c.acts || []) {
    const X = px(a.x) + T / 2, Y = py(a.y) + T / 2;
    if (a.k === 'lamp' && done(a.id)) { cx.globalCompositeOperation = 'lighter'; halo(X, Y - T * 0.2, T * 2.7, '255,176,92', 0.34 * (0.93 + 0.07 * Math.sin(t * 5 + a.x))); cx.globalCompositeOperation = 'source-over'; }
    if (a.k === 'altar' && !done(a.id)) { for (let i = 0; i < 9; i++) { const v = (t * 0.16 + i / 9 + a.x * 0.13) % 1; puff(X + T * (0.16 * Math.sin(v * 6 + i * 2.1) + 0.1 * v), Y - T * (0.35 + v * 1.7), T * (0.22 + v * 0.42), i % 3 ? '#2b1a3a' : '#54307a', 0.5 * Math.sin(v * Math.PI)); } cx.globalAlpha = 1; }
    if (a.k === 'beacon' && done(a.id)) plume(X, Y - T * 0.5, T, t, V.noro ?? 0.6);
  }
  if (done('draw')) bridge(px, py, k, T, V.bridge ?? 1);
}
/* のろし：赤い煙が、風に流れながら高く伸びる */
function plume(X, Y, T, t, p) { const n = 34, h = 8.5; for (let i = 0; i < n; i++) { const v = (t * 0.06 + i / n) % 1; if (v > p) continue; puff(X + T * (0.9 * v ** 1.6 + (0.05 + 0.28 * v) * Math.sin(v * 9 + i * 2.4 + t * 0.5)), Y - T * h * v, T * (0.24 + v * 0.95), i % 3 ? '#a4483a' : '#c97a62', 0.72 * Math.min(1, v * 14) * (1 - v) ** 0.8 * Math.min(1, (p - v) * 9)); } cx.globalAlpha = 1; }
/* 地図の上に広がる空。のろしと翼騎兵の場面で、カメラを上げたときだけ見える（view.js が駒より先に描く） */
function heaven(y, T, a) { if (y <= 0) return; const g = cx.createLinearGradient(0, y, 0, y - T * 7); g.addColorStop(0, '#e6cda6'); g.addColorStop(0.25, '#c9c6b4'); g.addColorStop(0.6, '#8fa9b8'); g.addColorStop(1, '#5f7f9b'); cx.globalAlpha = a; cx.fillStyle = g; cx.fillRect(0, 0, V.W, y + 1); for (const [c, h, w, q] of [['#a9b3ab', 0.95, 2.1, 3], ['#7f9486', 0.55, 1.5, 8]]) { cx.fillStyle = c; cx.beginPath(); cx.moveTo(0, y + 1); for (let i = 0; i <= 40; i++) { const x = i / 40 * V.W; cx.lineTo(x, y - T * h * (0.55 + 0.3 * Math.sin(x / T / w + q) + 0.15 * Math.sin(x / T * 1.7 + q))); } cx.lineTo(V.W, y + 1); cx.fill(); } const f = cx.createLinearGradient(0, y - T * 0.3, 0, y + T * 0.8); f.addColorStop(0, 'rgba(214,206,178,0)'); f.addColorStop(0.3, 'rgba(214,206,178,.55)'); f.addColorStop(1, 'rgba(214,206,178,0)'); cx.fillStyle = f; cx.fillRect(0, y - T * 0.3, V.W, T * 1.1); cx.globalAlpha = 1; }
const lookUp = (y, r) => Math.min(V.y, (y + 0.5) * ts() - V.H * r); // その升が画面の高さの r の所へ来るまで、カメラを上げる
/* 上がった跳ね橋。城の外のきわに立つ */
function bridge(px, py, k, T, p) { const a = px(8), w = T * 7, y = py(S.map.length) + 2 * k, h = T * 0.62 * p; if (h < 1) return; cx.fillStyle = '#2a1c14'; cx.fillRect(a - 2 * k, y - h * 0.3 - 2 * k, w + 4 * k, h + 4 * k); for (let i = 0; i < 7; i++) { cx.fillStyle = i % 2 ? '#7d5a3a' : '#8c6644'; cx.fillRect(a + i * T + k, y - h * 0.3, T - 2 * k, h); } cx.fillStyle = '#4c4641'; for (const q of [0.18, 0.72]) cx.fillRect(a, y - h * 0.3 + h * q, w, 3 * k); }
const PRE = {}, SHOW = {};
const stagePre = fx => { for (const f of fx) if (f.k === 'show' && PRE[f.s]) PRE[f.s](f); };
const shake = async (v, ms) => { V.shake = CALM ? 0 : v; await sleep(ms); V.shake = 0; };

/* 気づいた印。小さな駒の上でも読めるように、太い形で描く */
const alertMark = (x, y) => V.fx.push({ d: 0.9, draw(a, px, py, k, T) {
  const X = px(x) + T / 2, Y = py(y) - T * (0.06 + 0.2 * Math.min(1, a * 5)), s = T * 0.5; cx.globalAlpha = a > 0.75 ? (1 - a) * 4 : 1; cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(X - s * 0.2, Y - s); cx.lineTo(X + s * 0.2, Y - s); cx.lineTo(X + s * 0.1, Y - s * 0.32); cx.lineTo(X - s * 0.1, Y - s * 0.32); cx.closePath(); cx.moveTo(X + s * 0.13, Y - s * 0.08); cx.arc(X, Y - s * 0.08, s * 0.13, 0, 7);
  cx.lineWidth = Math.max(2, s * 0.22); cx.strokeStyle = '#2a1512'; cx.stroke(); cx.fillStyle = '#ffd766'; cx.fill(); cx.globalAlpha = 1; } });
/* 三章：警鐘。鐘の音が輪になって広がり、届いた兵から順に跳ね起きる */
async function alarmScene(f) {
  hudOff(); V.sight = null; V.red = 0; const o = f.x === null ? Uc('yuris') : f; Snd.hush(1); await panTo(o.x, o.y, f.x !== null); if (f.x !== null) alertMark(o.x, o.y);
  const l = field('e').filter(seen).map(u => ({ u, d: hyp(u.x - o.x, u.y - o.y), at: -1 })), far = 26, st = { k: 0 };
  const off = layer((px, py, k, T) => { for (let i = 0; i < 3; i++) { const q = st.k * 1.5 - i * 0.25; if (q <= 0 || q >= 1) continue; cx.globalAlpha = 0.5 * (1 - q); cx.strokeStyle = '#ffd9a0'; cx.lineWidth = (5 - 3 * q) * k; cx.beginPath(); cx.arc(px(o.x) + T / 2, py(o.y) + T / 2, q * far * T, 0, 7); cx.stroke(); } cx.globalAlpha = 1; });
  Snd.se('bell'); await tween(2100, k => { st.k = k; V.red = 0.8 * Math.min(1, k * 2.2) * (0.75 + 0.25 * Math.abs(Math.cos(k * 9))); for (const q of l) { if (q.at < 0 && q.d < k * 1.5 * far) { q.at = k; if (q.u !== o) alertMark(q.u.x, q.u.y); } if (q.at >= 0 && !CALM) { const j = (k - q.at) * 2100 / 260; if (j < 1) V.off.set(q.u.uid, { x: q.u.x, y: q.u.y, face: -1, jump: 7 * Math.sin(j * Math.PI) }); else V.off.delete(q.u.uid); } } });
  for (const q of l) V.off.delete(q.u.uid); off(); await tween(200, k => { V.red = 0.8 - 0.4 * k; }); V.red = undefined; Snd.hush(0);
}

/* 四章：灯籠。灯のまわりから闇が退き、三つ目で森じゅうの霧が晴れる */
PRE.lamp = f => {
  const fog = S.fog, lit = S.lit, id = 'alamp' + f.id; S.fog = f.fog; S.lit = lit - 1; S.fired[id] = 0; VIS = null; const old = new Set(); S.map.forEach((r, y) => [...r].forEach((_, x) => { if (!visible(x, y)) old.add(key(x, y)); })); S.fog = fog; S.lit = lit; S.fired[id] = 1; VIS = null;
  const m = V.mist = { r: 0, k: 1, a: (x, y) => !visible(x, y) ? 1 : old.has(key(x, y)) ? cl1((hyp(x - f.x, y - f.y) - m.r) / 1.6) : 0 }; f.l = field('e').filter(u => seen(u) && old.has(key(u.x, u.y))); hideIn(f.l, m);
};
const hideIn = (l, m) => l.forEach(u => V.off.set(u.uid, { x: u.x, y: u.y, face: -1, alpha: Math.min(0.999, 1 - m.a(u.x, u.y)) }));
SHOW.lamp = async f => {
  await panTo(f.x, f.y, true); const m = V.mist, all = S.lit === 3, st = { k: 0 }, off = layer((px, py, k, T, t) => { cx.globalCompositeOperation = 'lighter'; for (const a of all ? chap().acts : [f]) halo(px(a.x) + T / 2, py(a.y) + T * 0.3, T * (1 + 3.4 * st.k), '255,190,110', 0.55 * Math.sin(Math.min(1, st.k * 1.15) * Math.PI)); });
  Snd.se('light'); Snd.se('blaze'); if (all) Snd.hush(1); await tween(all ? 700 : 1150, k => { st.k = all ? k * 0.6 : k; m.r = ease(k) * 7.2; hideIn(f.l, m); });
  if (all) { Snd.se('gust'); await tween(1900, k => { st.k = 0.6 + 0.4 * k; m.r = 7.2 + ease(k) * 18; m.k = 1 - k; hideIn(f.l, m); }); Snd.hush(0); }
  off(); f.l.forEach(u => V.off.delete(u.uid)); V.mist = null;
};
/* 四章：霧が濃くなる */
SHOW.fogin = async () => { const st = { k: 0 }, off = layer(() => { cx.fillStyle = `rgba(190,205,214,${0.5 * Math.sin(st.k * Math.PI)})`; cx.fillRect(0, 0, V.W, V.H); }); Snd.se('gust'); await tween(1500, k => { st.k = k; }); off(); };

/* 五章：のろし。煙が空へ伸びる */
PRE.noro = () => { V.noro = 0; };
SHOW.noro = async f => {
  await panTo(f.x, f.y, true); Snd.se('blaze'); const y0 = V.y, y1 = CALM ? y0 : lookUp(f.y, 0.78), st = { k: 0 }, off = layer((px, py, k, T) => halo(px(f.x) + T / 2, py(f.y) + T * 0.4, T * 2.4, '255,140,60', 0.4 * Math.sin(st.k * Math.PI)));
  await tween(2300, k => { st.k = k; V.noro = ease(cl1(k * 1.1)); const e = ease(cl1(k * 2.4 - 0.2)); V.heaven = CALM ? 0 : Math.min(1, e * 3); V.y = y0 + (y1 - y0) * e; }); await sleep(250); await tween(380, k => { const e = 1 - ease(k); V.heaven = CALM ? 0 : Math.min(1, e * 3); V.y = y0 + (y1 - y0) * e; V.noro = 1 - 0.4 * k; }); off(); V.noro = undefined; V.heaven = 0;
};
/* 五章：翼騎兵。北の空から影を落として川の上を回り、東の岸に降りる */
PRE.wings = f => { for (const i of f.l) V.off.set(i, { x: U(i).x, y: U(i).y, alpha: 0 }); };
SHOW.wings = async f => {
  const l = f.l.map(U), end = () => l.forEach(u => V.off.delete(u.uid)); if (CALM) { end(); Snd.se('wings'); await panTo(l[0].x, l[0].y, true); return; }
  await panTo(5, 2, true); Snd.se('wings'); let last = 0, flap = 0, base = V.y; const up = V.y - lookUp(1, 0.72), tilt = a => { V.heaven = Math.min(1, a * 3); V.y = base - up * a; }; await tween(320, k => tilt(ease(k))); const P = l.map((u, i) => [[3 - i * 1.7, -4.6 - i * 0.7], [7 - i, 10.5], [u.x - 1, 7], [u.x, u.y]]), o = l.map(u => ({ x: 0, y: 0, alpha: 0.999, face: 1, walk: 1, jump: 40 }));
  const off = layer((px, py, k, T, t) => { for (const q of o) if (q.jump > 3 && q.y > -0.6) { const X = px(q.x) + T * 0.75, Y = py(q.y) + T * 1.05, w = T * (0.75 + 0.2 * Math.sin(t * 11 + q.x)); cx.globalAlpha = 0.34; cx.fillStyle = '#10141c'; cx.beginPath(); cx.ellipse(X, Y, w, T * 0.17, -0.12, 0, 7); cx.ellipse(X, Y, T * 0.2, T * 0.4, 0.5, 0, 7); cx.fill(); } cx.globalAlpha = 1; });
  await tween(2600, k => { if (k > flap) { flap += 0.27; if (flap > 0.3) Snd.se('wings'); } P.forEach(([a, b, c, d], i) => { const v = cl1(k * 1.16 - i * 0.08), e = v * (2 - v) * 0.6 + v * 0.4, n = 1 - e, x = n ** 3 * a[0] + 3 * n * n * e * b[0] + 3 * n * e * e * c[0] + e ** 3 * d[0], y = n ** 3 * a[1] + 3 * n * n * e * b[1] + 3 * n * e * e * c[1] + e ** 3 * d[1], q = o[i]; q.up = y < q.y; if (Math.abs(x - q.x) > 0.02) q.face = x > q.x ? 1 : -1; q.x = x; q.y = y; q.jump = 38 * (1 - ease(cl1((v - 0.55) / 0.45))); V.off.set(l[i].uid, q); }); V.y = base; track(o[0].x, Math.max(0, o[0].y), Math.min(60, k * 2600 - last)); base = V.y; last = k * 2600; tilt(1 - ease(cl1(k * 2.6 - 0.35))); }); V.heaven = 0;
  off(); end(); for (const u of l) dust(u.x, u.y);
};

/* 六章：鉄格子。三度に分けて、重く持ち上がる */
PRE.gate = f => { f.t = { k: 0 }; f.off = oldTiles(snap([[f.x, f.y]]), f.t, (q, k) => [0, 0, 1, 1 - k, -k]); };
SHOW.gate = async f => { await panTo(f.x, f.y, true); await zoomTo(f.x, f.y, 1.5); Snd.se('grind'); await tween(1700, k => { const n = k * 3, i = Math.floor(n); f.t.k = Math.min(1, (i + ease(cl1((n - i) * 1.7))) / 3); V.shake = CALM || k > 0.98 ? 0 : 1; }); V.shake = 0; f.off(); Snd.se('thud'); dust(f.x, f.y, 2); await shake(4, 260); await zoomTo(f.x, f.y, 1); };
/* 六章：跳ね橋 */
PRE.bridge = () => { V.bridge = 0; };
SHOW.bridge = async f => { await panTo(f.x, f.y, true); Snd.se('grind'); await tween(1500, k => { V.bridge = ease(k); }); V.bridge = undefined; Snd.se('thud'); await shake(4, 260); };
/* 六章：牢。暗がりから、騎士が一人ずつ前へ出る */
SHOW.jail = async f => {
  const l = f.l.map(U).filter(u => u && u.on); if (!l.length) return; const st = { k: 0 }, x0 = Math.min(...l.map(u => u.x)), x1 = Math.max(...l.map(u => u.x)), y = l[0].y; await panTo((x0 + x1) >> 1, y, true); await zoomTo((x0 + x1) >> 1, y, 1.4);
  const off = layer((px, py, k, T) => { const X = px((x0 + x1) / 2) + T / 2, Y = py(y) + T / 2; halo(X, Y, T * 2.6, '10,8,14', 0.8 * (1 - st.k)); halo(X, Y + T * 0.5, T * 2.2, '255,220,160', 0.3 * Math.sin(st.k * Math.PI)); }); l.forEach(u => V.off.set(u.uid, { x: u.x, y: u.y - 0.45, alpha: 0.25, face: 1 }));
  for (const [i, u] of l.entries()) { Snd.se('steps1'); const o = { x: u.x, y: u.y, walk: 1, face: 1, alpha: 0 }; V.off.set(u.uid, o); await tween(520, k => { o.y = u.y - 0.45 * (1 - k); o.alpha = Math.min(0.999, 0.25 + 0.75 * k); st.k = (i + k) / l.length * 0.9; }); V.off.delete(u.uid); }
  await tween(250, k => { st.k = 0.9 + 0.1 * k; }); off(); await zoomTo(x0, y, 1);
};

/* 落石。崖から岩が跳ねながら落ち、土けむりが上がる。to は落ちる升 */
PRE.rocks = f => { if (f.old) { f.t = { k: 0 }; f.off = oldTiles(snap([f.old]), f.t, (q, k) => k < 0.6 ? [0, 0, 1, 1] : null); } };
SHOW.rocks = async f => {
  const m = f.to[f.to.length >> 1], n = f.old ? 5 : 9, st = { k: 0 }; await panTo(m[0], m[1], true); const l = Array.from({ length: n }, (_, i) => { const d = f.to[i % f.to.length]; return { a: [f.x + hash(i, 80) - 0.5, f.y + hash(i, 81) * 0.6 - 0.4], b: [d[0] + hash(i, 82) * 0.6 - 0.3, d[1] + hash(i, 83) * 0.4 - 0.1], r: 0.2 + hash(i, 84) * 0.17, t: i / n * 0.38, hit: 0 }; });
  const off = layer((px, py, k, T) => { for (const q of l) { const v = cl1((st.k - q.t) / 0.45); if (v <= 0 || st.k > 0.92) continue; const x = q.a[0] + (q.b[0] - q.a[0]) * v, y = q.a[1] + (q.b[1] - q.a[1]) * v * v, h = 0.9 * Math.abs(Math.sin(v * Math.PI * 1.5)) * (1 - v), X = px(x) + T / 2, Y = py(y) + T * 0.7, r = q.r * T; cx.globalAlpha = 0.3; cx.fillStyle = '#10141c'; cx.beginPath(); cx.ellipse(X, Y, r, r * 0.4, 0, 0, 7); cx.fill(); cx.globalAlpha = st.k > 0.82 ? (0.92 - st.k) * 10 : 1; cx.translate(X, Y - r * 0.7 - h * T); cx.rotate(v * 7 + q.t * 9); cx.beginPath(); for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283, z = r * (0.82 + 0.26 * hash(i, q.t * 90 | 0)); cx.lineTo(Math.cos(an) * z, Math.sin(an) * z); } cx.closePath(); cx.fillStyle = '#857a6c'; cx.fill(); cx.lineWidth = 1.6 * k; cx.strokeStyle = '#3b332c'; cx.stroke(); cx.fillStyle = '#b3a793'; cx.beginPath(); cx.arc(-r * 0.25, -r * 0.3, r * 0.4, 0, 7); cx.fill(); cx.setTransform(1, 0, 0, 1, 0, 0); } cx.globalAlpha = 1; });
  Snd.se('rocks'); await tween(1500, k => { st.k = k; if (f.t) f.t.k = k; let s = 0; for (const q of l) { const v = (k - q.t) / 0.45; if (v >= 1 && !q.hit) { q.hit = k; dust(Math.round(q.b[0]), Math.round(q.b[1])); } if (q.hit && k - q.hit < 0.1) s = 4; } V.shake = CALM ? 0 : s; }); V.shake = 0; off(); if (f.off) f.off();
};

/* 外伝一：荷車が止まる */
SHOW.cart = async f => { await panTo(f.x, f.y, true); Snd.se('creak'); dust(f.x, f.y, 2, '#d8c08a'); await shake(3, 200); sparkle(f.x, f.y, '#f0cf6a', 22); Snd.se('cheer'); await toast(`<span class="gold">荷車を止めた！</span><br>これで${f.n}台目`, 1200); };

/* 外伝二：水門と排水。in は両側から水が流れこむ、そうでなければ下へ引く */
PRE.water = f => { f.t = { k: 0 }; const l = snap(f.to), xs = f.to.map(q => q[0]), a = Math.min(...xs), w = Math.max(...xs) + 1 - a; f.off = oldTiles(l, f.t, (q, k) => { if (!f.in) { const y0 = Math.min(...f.to.map(z => z[1])), h = Math.max(...f.to.map(z => z[1])) + 1 - y0, top = y0 + h * k - q.y; return top >= 1 ? null : [0, Math.max(0, top), 1, 1 - Math.max(0, top)]; } const L = a + w / 2 * k - q.x, R = a + w - w / 2 * k - q.x, p = cl1(L), z = cl1(R); return z > p ? [p, 0, z - p, 1] : null; }); };
SHOW.water = async f => {
  const xs = f.to.map(q => q[0]), ys = f.to.map(q => q[1]), a = Math.min(...xs), b = Math.max(...xs) + 1, c = Math.min(...ys), d = Math.max(...ys) + 1; await panTo((a + b) >> 1, (c + d) >> 1, true); Snd.se('rush');
  const off = layer((px, py, k, T, t) => { const q = 0.8 * Math.sin(Math.min(1, f.t.k * 1.05) * Math.PI) ** 0.4; for (let i = 0; i < 26; i++) { const v = i / 25, w = Math.sin(t * 6 + i * 1.3) * 0.07 - 0.05, r = T * (0.12 + 0.12 * hash(i, 90)); for (const e of f.in ? [0, 1] : [0]) { const X = f.in ? (e ? b - (b - a) / 2 * f.t.k - w : a + (b - a) / 2 * f.t.k + w) : a + (b - a) * v, Y = f.in ? c + (d - c) * v : c + (d - c) * f.t.k - w; puff(px(X), py(Y), r, '#e8f4f2', q * (0.5 + 0.5 * hash(i, 92))); } } cx.globalAlpha = 1; });
  await tween(1700, k => { f.t.k = ease(k); }); off(); f.off(); await sleep(150);
};

/* 終章：祭壇が砕け、赤黒い空が一段ずつ薄れる */
const SKY = [[210, 142, 132], [220, 157, 143], [230, 178, 162], [244, 219, 203], [255, 255, 255]];
const skyCol = v => { const i = Math.min(3, Math.floor(v)), q = v - i; return `rgb(${SKY[i].map((c, j) => Math.round(c + (SKY[i + 1][j] - c) * q)).join()})`; };
PRE.altar = () => { V.sky = altars() - 1; };
SHOW.altar = async f => {
  const n = altars(), st = { k: 0 }; await panTo(f.x, f.y, true); Snd.hush(1); Snd.se('crash'); sparkle(f.x, f.y, '#c080ff', 24);
  const off = layer((px, py, k, T, t) => { const X = px(f.x) + T / 2, Y = py(f.y) + T / 2; halo(X, Y, T * (1 + 3 * st.k), '150,90,210', 0.5 * (1 - st.k)); for (let i = 0; i < 22; i++) { const h = hash(i, 91), v = cl1(st.k * 1.5 - h * 0.5); if (!v || v >= 1) continue; puff(X + Math.cos(i * 2.4) * T * (0.2 + v * 1.7), Y - v * T * (2.2 + h * 2.4), T * (0.35 + v * 0.9), i % 2 ? '#2b1a3a' : '#5a3a78', 0.7 * (1 - v)); } cx.globalAlpha = 1; });
  await shake(5, 380); if (n === 3) Snd.se('toll'); await tween(1500, k => { st.k = k; V.sky = n - 1 + ease(cl1(k * 1.3 - 0.3)); }); off(); V.sky = undefined; Snd.hush(0);
};
/* 終章：夜が明ける。勝った場所から動かず、東から光が差す */
async function dawnBreak() {
  hudOff(); const st = { k: 0 }, s0 = altars(); Snd.se('dawn'); layer(() => {
    const e = ease(st.k), W = V.W, H = V.H, R = hyp(W, H), sun = (op, r, l) => { const g = cx.createRadialGradient(W * 1.02, -H * 0.06, 0, W * 1.02, -H * 0.06, r); l.forEach(([p, c, a]) => g.addColorStop(p, `rgba(${c},${a * e})`)); cx.globalCompositeOperation = op; cx.fillStyle = g; cx.fillRect(0, 0, W, H); };
    sun('soft-light', R * (0.35 + 1.1 * e), [[0, '255,214,130', 1], [0.55, '255,190,110', 0.85], [1, '255,170,110', 0]]); sun('screen', R * (0.2 + 0.75 * e), [[0, '255,214,150', 0.62], [0.5, '240,160,90', 0.2], [1, '220,130,80', 0]]);
    cx.translate(W * 1.02, -H * 0.06); for (let i = 0; i < 5; i++) { const an = 2.2 + i * 0.19 + 0.02 * Math.sin(st.k * 5 + i), g = cx.createLinearGradient(0, 0, Math.cos(an) * R * e, Math.sin(an) * R * e); g.addColorStop(0, `rgba(255,226,170,${0.13 * e})`); g.addColorStop(1, 'rgba(255,226,170,0)'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(an - 0.035) * R, Math.sin(an - 0.035) * R); cx.lineTo(Math.cos(an + 0.035) * R, Math.sin(an + 0.035) * R); cx.fill(); }
  });
  await tween(3000, k => { st.k = k; V.sky = s0 + (4 - s0) * ease(k); V.wake = cl1((k - 0.3) / 0.7); });
}

/* 敵将の顔見せ。まわりを暗くして、名を出す */
async function bossIntro(u) {
  await panTo(u.x, u.y, true); const st = { k: 0 }, n = u.n || D.chars[u.id].n, off = layer((px, py, k, T) => {
    const X = px(u.x) + T / 2, Y = py(u.y) + T * 0.45, g = cx.createRadialGradient(X, Y, T * 0.9, X, Y, Math.max(V.W, V.H) * 0.6); g.addColorStop(0, 'rgba(10,10,18,0)'); g.addColorStop(0.35, `rgba(10,10,18,${0.42 * st.k})`); g.addColorStop(1, `rgba(10,10,18,${0.6 * st.k})`); cx.fillStyle = g; cx.fillRect(0, 0, V.W, V.H);
    const d = V.dpr, y = Y + T * 1.35, b = 38 * d, x = Math.max(120 * d, Math.min(V.W - 120 * d, X)); cx.globalAlpha = st.k; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#d98a72'; cx.font = `700 ${15 * d}px "Shippori Mincho B1",serif`; cx.fillText('敵将', x, y); cx.fillStyle = '#fff3d6'; cx.font = `800 ${b}px "Shippori Mincho B1",serif`; cx.fillText(n, x, y + b * 1.05); const w = cx.measureText(n).width * 0.5 + 26 * d; cx.fillStyle = '#b0483a'; cx.fillRect(x - w * st.k, y + b * 1.78, w * 2 * st.k, 2 * d); });
  Snd.se('toll'); await tween(350, k => { st.k = k; }); await sleep(950); await tween(300, k => { st.k = 1 - k; }); off();
}

/* 敵将を倒した。戦闘の場面を使わない設定のとき、地図の上で見せる */
async function bossFall(u, o) {
  const st = { k: 0 }, off = layer((px, py, k, T) => { const X = px(o.x) + T / 2, Y = py(o.y) + T * 0.45, g = cx.createRadialGradient(X, Y, T * 0.8, X, Y, T * 6); g.addColorStop(0, 'rgba(10,8,14,0)'); g.addColorStop(1, `rgba(10,8,14,${0.66 * st.k})`); cx.fillStyle = g; cx.fillRect(0, 0, V.W, V.H); });
  Snd.hush(1); Snd.se('finish'); await Promise.all([zoomTo(u.x, u.y, 1.4), tween(260, k => { st.k = k; }), shake(5, 260)]); await sleep(300); Snd.se('ash'); for (let i = 0; i < 3; i++) sparkle(o.x, o.y, i ? '#f0a45a' : '#ffe2a8', 14);
  await tween(900, k => { o.alpha = 0.999 * (1 - k); }); await Promise.all([zoomTo(u.x, u.y, 1), tween(260, k => { st.k = 1 - k; })]); off();
}
/* 七章：夕日の中で、王剣が輝きだす。会話の合図 @sword から呼ぶ（3秒） */
function swordScene() {
  const d = document.createElement('div'); d.className = 'scn'; const c = document.createElement('canvas'); d.append(c); $('story').append(d); const r = $('app').getBoundingClientRect(), dp = V.dpr || 1, W = c.width = Math.round(r.width * dp), H = c.height = Math.round(r.height * dp), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  const y = Uc('yuris'), u = { ...y, mt: false }, bg = scene('dusk'), t0 = performance.now(), L = 3000 / OPT.spd; Snd.se('hum'); let lit = 0;
  const f = now => {
    if (!d.isConnected) return; const k = Math.min(1, (now - t0) / L), up = ease(cl1((k - 0.08) / 0.3)), glow = ease(cl1((k - 0.4) / 0.28)), z = Math.max(W / bg.width, H / bg.height) * (1 + 0.04 * k); if (glow > 0 && !lit) { lit = 1; Snd.se('light'); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(bg, (W - bg.width * z) / 2, (H - bg.height * z) / 2, bg.width * z, bg.height * z); const s = Math.min(H / 330, W / 300), fx = W * 0.5 - 215 * s, fy = H * 1.04 - 384 * s + 22 * s;
    const arm = 40 - 62 * up, wa = 70 - 146 * up, sun = g.createRadialGradient(W * 0.5, H * 0.62, 0, W * 0.5, H * 0.62, H * 0.75); sun.addColorStop(0, `rgba(255,190,110,${0.5 + 0.25 * glow})`); sun.addColorStop(1, 'rgba(255,140,80,0)'); g.fillStyle = sun; g.fillRect(0, 0, W, H);
    const im = battleSprite(u, { arm, wa, cape: 5 + 3 * Math.sin(now / 420), lean: 0, t: now / 1000 }, 'regalia'); g.filter = `brightness(${0.5 + 0.42 * glow}) saturate(1.1) sepia(.18)`; g.drawImage(im, fx, fy, 512 * s, 384 * s); g.filter = 'none';
    if (glow > 0) { const an = arm * Math.PI / 180, wn = wa * Math.PI / 180, hx = fx + SWORD.x(an) * s, hy = fy + SWORD.y(an) * s, tx = hx + Math.cos(wn) * 100 * s, ty = hy + Math.sin(wn) * 100 * s; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [w, a, q] of [[22, 0.05, '255,150,70'], [11, 0.09, '255,170,80'], [5, 0.3, '255,176,92'], [1.4, 0.5, '255,226,170']]) { g.strokeStyle = `rgba(${q},${a * glow})`; g.lineWidth = w * s; g.beginPath(); g.moveTo(hx + (tx - hx) * 0.2, hy + (ty - hy) * 0.2); g.lineTo(hx + (tx - hx) * (0.2 + 0.76 * glow), hy + (ty - hy) * (0.2 + 0.76 * glow)); g.stroke(); } const e = g.createRadialGradient(tx, ty, 0, tx, ty, 150 * s); e.addColorStop(0, `rgba(255,200,120,${0.28 * glow})`); e.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = e; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    d.style.opacity = k < 0.08 ? k / 0.08 : k > 0.9 ? (1 - k) / 0.1 : 1; if (k < 1) requestAnimationFrame(f); else d.remove();
  }; requestAnimationFrame(f);
}
/* 剣を握る手の位置（戦闘の絵 512×384 の中。腕の角度から求める） */
const SWORD = { x: a => 213.4 + 52 * Math.cos(a), y: a => 155.7 + 52 * Math.sin(a) };
