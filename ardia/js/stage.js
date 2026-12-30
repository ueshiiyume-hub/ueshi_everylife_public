'use strict';
/* ============================================================
 * 山場の演出：会話の合図、村の焼き討ちと守り、仲間の加入、別れ
 * ふだんは静かに、山場だけ大きく見せる。一つ3秒ほど、押すと早送り
 * ============================================================ */
/* ---------- 会話の合図 ----------
 * 会話文の中に「@合図 値」だけの行を書く。返した数はミリ秒の間（ま）
 * @bgm 曲名　@quiet（曲を消す）　@se 効果音　@amb 環境音|off　@look red|dawn|dark|off　@wait ミリ秒　@shock（揺れと敵の曲） */
const LOOKS = ['red', 'dawn', 'dark'], AMB_OF = { camp: 'fire', forest: 'wind', plain: 'wind', capital: 'wind', valley: 'wind', river: 'water', dungeon: 'drip', dusk: 'night' };
const look = k => { $('sbg').className = LOOKS.includes(k) ? 'look-' + k : ''; };
const CUE = {
  bgm: k => Snd.bgm(k), quiet: () => Snd.hush(1), se: k => Snd.se(k), amb: k => Snd.amb(k === 'off' ? null : k), look, wait: n => +n || 900,
  shock: () => { Snd.se('crash'); Snd.bgm('enemy'); if (!CALM && $('app').animate) $('app').animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-9px,5px)' }, { transform: 'translate(8px,-5px)' }, { transform: 'translate(0,0)' }], { duration: 320 }); },
};
function cue(line) { const [k, v] = line.slice(1).split(' '), r = CUE[k] && CUE[k](v); return k === 'wait' ? r : 0; }
/* 会話の始めと終わり。終わったら、変えた曲と音を元に戻す（章の前の会話は、次の画面が曲を決める） */
function stageTalk(bg) {
  const m = Snd.now, st = S && S.phase; let used = 0; if (bg) { look(); Snd.amb(AMB_OF[bg] || null); }
  return { cue(l) { if (/^@(bgm|shock)/.test(l)) used = 1; return cue(l); }, end() { Snd.hush(0); if (bg) Snd.amb(null); if (used && st !== 'story' && Snd.now !== m) Snd.bgm(m); } };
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
  const n = CALM ? 1 : t; for (const [x, y] of ruins()) if (!S.fog || visible(x, y)) smoke(px(x) + T * 0.45, py(y) + T * 0.45, T, n + x, 4, 0.3, 1.25, '#4a4442');
  const b = V.burn; if (b) { const X = px(b.x), Y = py(b.y); smoke(X + T * 0.5, Y + T * 0.2, T, t * 1.8, 11, 0.55 * b.k, 2.3, '#2c2624'); halo(X + T / 2, Y + T / 2, T * 2.4, '255,130,50', 0.5 * b.k * (0.88 + 0.12 * Math.sin(t * 13))); [[0.3, 0.3, 0.42], [0.68, 0.36, 0.46], [0.06, 0.7, 0.4], [0.94, 0.72, 0.44], [0.48, 0.58, 0.5], [0.24, 0.92, 0.46], [0.76, 0.96, 0.48]].forEach(([a, c, s], i) => { const g = Math.min(1, Math.max(0, b.k * 1.9 - i * 0.13)); if (g) flame(X + a * T, Y + c * T, s * T * g * 1.1, t, i * 2.3); }); }
  if (V.lit) for (const [x, y, q] of V.lit) { const X = px(x) + T / 2, Y = py(y) + T / 2; cx.globalCompositeOperation = 'lighter'; halo(X, Y, T * 1.7, '255,160,70', 0.42 * q.k * (0.94 + 0.06 * Math.sin(t * 5 + x))); cx.globalCompositeOperation = 'source-over'; }
  const m = V.mourn; if (m) {
    const X = px(m.u.x), Y = py(m.u.y), lx = X - T * 0.2, ly = Y + T * 0.92; cx.fillStyle = `rgba(9,11,18,${0.8 * m.k})`; cx.fillRect(0, 0, V.W, V.H); halo(X + T / 2, Y + T * 0.4, T * 2.2, '255,206,140', 0.34 * m.k * m.l); drawUnit(m.u, px, py, k, t, 0, T);
    if (m.l > 0.02) { halo(lx, ly - T * 0.15, T * 0.8, '255,190,100', 0.6 * m.k * m.l); cx.globalAlpha = m.k; flame(lx, ly, T * 0.52 * (0.35 + 0.65 * m.l), t, 1); cx.globalAlpha = 1; } else smoke(lx, ly - T * 0.05, T * 0.5, m.t0 ? t - m.t0 : 0, 3, 0.5 * m.k, 1.6, '#c9c2b6');
  }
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
  el.innerHTML = `<div class="jb"><canvas width="96" height="96"></canvas><div><p>${c.tt || (u ? D.classes[u.cls].n : '')}</p><h1>${c.n}</h1><hr><p class="gold">仲間になった</p></div></div>`; const f = el.querySelector('canvas'); if (ART.on) f.width = f.height = 288; drawTo(f, portrait(id)); $('app').append(el);
  await new Promise(r => { const s = session, at = performance.now(); let live = 1; const end = () => { if (!live) return; live = 0; removeEventListener('keydown', key, true); el.remove(); if (s === session) r(); }, key = e => { e.preventDefault(); e.stopPropagation(); if (performance.now() - at > 200) end(); }; el.onclick = () => { if (performance.now() - at > 200) end(); }; addEventListener('keydown', key, true); setTimeout(end, 2600 / OPT.spd); });
}
/* 別れ。その人だけが明るく残り、最後の言葉のあと、灯が消える */
async function farewell(u, last, after) {
  const m = Snd.now, o = { x: u.x, y: u.y, alpha: 0.999 }; await panTo(u.x, u.y); V.ghosts.push({ u }); V.off.set(u.uid, o); V.mourn = { u, k: 0, l: 1 }; Snd.bgm('sad'); await tween(500, k => { V.mourn.k = k; });
  await talk(`${u.id}|${last}`); Snd.hush(1); await sleep(250); Snd.se('puff'); await tween(650, k => { V.mourn.l = 1 - k; }); V.mourn.t0 = performance.now() / 1000; await tween(700, k => { o.alpha = 0.999 * (1 - k); }); await talk(`*|${after}`);
  Snd.hush(0); await tween(350, k => { V.mourn.k = 1 - k; }); V.mourn = null; V.off.delete(u.uid); V.ghosts = []; Snd.bgm(m);
}
/* 途中で画面を離れるとき、演出を片付ける */
function stageReset() { Snd.hush(0); Snd.amb(null); look(); $('toast').classList.remove('low'); Object.assign(V, { burn: null, lit: null, mourn: null }); const m = $('map'); m.style.transition = 'none'; m.style.transform = ''; document.querySelectorAll('.jcard').forEach(e => e.remove()); }
