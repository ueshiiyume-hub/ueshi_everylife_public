'use strict';
/* ============================================================
 * 戦闘シーン：fight() の結果ログを再生する
 * ============================================================ */
const B = { on: false, a: null, d: null, fx: [], shake: 0, flash: 0, zoom: 1, bg: null };
const bc = $('bcv').getContext('2d'), GY = 121;
const lerpPose = (a, b, k) => { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[q] ?? 0, y = b[q] ?? 0; o[q] = typeof x === 'number' && typeof y === 'number' ? x + (y - x) * k : k < 0.5 ? a[q] : b[q]; } return o; };
const POSE = {
  sword: { i: { arm: 28, wa: -52 }, w: { arm: -128, wa: -165, lean: -8, leg: 3 }, s: { arm: 24, wa: 28, lean: 14, leg: 9 } },
  lance: { i: { arm: 38, wa: -14 }, w: { arm: 128, wa: -4, lean: -8, leg: 4 }, s: { arm: -4, wa: 2, lean: 16, leg: 10 } },
  axe: { i: { arm: 42, wa: -78 }, w: { arm: -112, wa: -158, lean: -12, leg: 3 }, s: { arm: 44, wa: 46, lean: 18, leg: 9 } },
  bow: { i: { arm: 22, bow: 0 }, w: { arm: -4, bow: 1, lean: -4, leg: 4 }, s: { arm: -4, bow: 0, lean: -2, leg: 4 } },
  magic: { i: { arm: 38, wa: 0 }, w: { arm: -62, wa: 0, lean: -5 }, s: { arm: -8, wa: 0, lean: 7, leg: 5 } },
  staff: { i: { arm: 24, wa: -86 }, w: { arm: -40, wa: -92, lean: -4 }, s: { arm: -12, wa: -70, lean: 5 } },
  none: { i: { arm: 72, wa: 0 }, w: { arm: 72, wa: 0 }, s: { arm: 72, wa: 0 } },
};
const kindOf = w => !w ? 'none' : D.MAGIC[w.t] ? 'magic' : w.t;
function actor(u, wid, x, dir, hp) { const w = wid ? D.items[wid] : null, k = kindOf(w); return { u, wid, w, k, x, x0: x, dir, hp, pose: { ...POSE[k].i }, alpha: 1, flash: 0, hop: 0, seed: hash(u.uid, 1) * 6 }; }
function bgFor() { const c = chap(), o = mk(320, 180), g = o.getContext('2d'), sc = S.indoor || (S.ch === 7 && field('p').some(u => u.y < 11)) ? (c.scene === 'dungeon' ? 'dungeon' : 'castle') : c.scene, ind = sc === 'dungeon' || sc === 'castle'; g.drawImage(scene(sc), 0, ind ? -30 : -34); const P = PAL[PALS[S.ch]]; const cols = ind ? ['#6f6872', '#5c555f', '#4c4650'] : [P.l, P.g, P.d]; for (let y = 102; y < 180; y++) { const t = (y - 102) / 40; g.fillStyle = mixc(cols[0], t > 0.5 ? cols[2] : cols[1], Math.min(1, t)); g.fillRect(0, y, 320, 1); } for (let i = 0; i < 260; i++) { const y = 104 + hash(i, 1) ** 1.5 * 74, x = hash(i, 2) * 320; g.fillStyle = hash(i, 3) > 0.5 ? sh(cols[1], 0.16) : sh(cols[1], -0.2); g.fillRect(x, y, 2 + (y - 100) / 14, 1); } if (ind) { g.fillStyle = '#3c3640'; for (let i = 0; i < 5; i++) g.fillRect(0, 104 + i * i * 4, 320, 1); } if (c.night) { g.globalCompositeOperation = 'multiply'; g.fillStyle = c.night === 1 ? '#9fb2d2' : '#e8b0a4'; g.fillRect(0, 0, 320, 180); } return o; }
function bdraw(now) {
  if (!B.on) return; requestAnimationFrame(bdraw); const t = now / 1000, g = bc; g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0);
  const sx = B.shake ? Math.round((Math.random() - 0.5) * B.shake) : 0, sy = B.shake ? Math.round((Math.random() - 0.5) * B.shake) : 0; if (B.zoom > 1) { g.translate(160, 90); g.scale(B.zoom, B.zoom); g.translate(-160 - B.zx * (B.zoom - 1), -90); } g.translate(sx, sy); g.drawImage(B.bg, -4, -4, 328, 188);
  for (const q of [B.d, B.a]) { if (q.alpha <= 0) continue; const fly = isFly(q.u); g.globalAlpha = 0.3 * q.alpha; g.fillStyle = '#10101c'; g.beginPath(); g.ellipse(q.x, GY + 1, q.u.mt ? 30 : 15, q.u.mt ? 5 : 3.5, 0, 0, 7); g.fill(); g.globalAlpha = q.alpha;
    const br = CALM ? 0 : Math.sin(t * 2.6 + q.seed), im = battleSprite(q.u, { ...q.pose, dy: (q.pose.dy || 0) + (br > 0.3 ? 1 : 0), cape: (q.pose.cape || 0) + br * 1.6 + (q.run ? 9 : 0), t }, q.wid); const y = GY - BG - q.hop - (fly ? 6 : 0); g.save(); if (q.flash) g.filter = 'brightness(3) saturate(.2)'; if (q.dir > 0) g.drawImage(im, Math.round(q.x - 52), y); else { g.translate(Math.round(q.x + 52), y); g.scale(-1, 1); g.drawImage(im, 0, 0); } g.restore(); }
  g.globalAlpha = 1; B.fx = B.fx.filter(f => { f.t0 = f.t0 ?? t; const a = (t - f.t0) * (ffwd ? 5 : OPT.spd) / f.d; if (a >= 1) return false; if (a >= 0) f.draw(a, g); g.globalAlpha = 1; return true; });
  if (B.flash > 0) { g.globalAlpha = B.flash; g.fillStyle = B.flashC || '#fff'; g.fillRect(-10, -10, 340, 200); g.globalAlpha = 1; }
}
const bfx = (d, draw) => B.fx.push({ d, draw });
function btext(x, y, s, col, size = 20) { bfx(0.95, (a, g) => { g.font = `${size}px DotGothic16,sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#1d1626'; g.fillStyle = col; const Y = y - Math.sin(Math.min(1, a * 3) * 1.57) * 16; g.globalAlpha = a > 0.8 ? (1 - a) * 5 : 1; g.strokeText(s, x, Y); g.fillText(s, x, Y); }); }
function blabel(q, s) { Snd.se('skill'); bfx(0.85, (a, g) => { const w = 74, x = clamp(q.x, 42, 278), k = Math.min(1, a * 8), y = 30; g.globalAlpha = a > 0.8 ? (1 - a) * 5 : 1; g.fillStyle = '#b8432f'; g.fillRect(x - w / 2 * k, y - 11, w * k, 20); g.fillStyle = '#ffe6b0'; g.fillRect(x - w / 2 * k, y - 11, w * k, 1); g.fillRect(x - w / 2 * k, y + 8, w * k, 1); g.font = '14px DotGothic16,sans-serif'; g.textAlign = 'center'; if (k === 1) g.fillText(s, x, y + 4); }); }
/* 魔法と衝撃 */
const MFX = {
  slash(x, dir, crit) { bfx(crit ? 0.35 : 0.24, (a, g) => { g.save(); g.translate(x, GY - 30); g.scale(dir, 1); g.rotate(-0.7 + a * 0.5); g.globalAlpha = 1 - a; for (const [r, c] of crit ? [[44, '#ffd070'], [38, '#fff']] : [[32, '#fff']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, -1.2 + a, 1.1 + a * 0.8); g.arc(-9, 0, r - 2, 1.1 + a * 0.8, -1.2 + a, true); g.fill(); } g.restore(); }); },
  spark(x, n, col = '#fff2b0') { const s = Math.random() * 99; bfx(0.4, (a, g) => { g.fillStyle = col; g.globalAlpha = 1 - a; for (let i = 0; i < n; i++) { const an = hash(i, s) * 6.28, r = a * (18 + hash(i, s, 2) * 26); g.fillRect(x + Math.cos(an) * r | 0, GY - 30 + Math.sin(an) * r + a * a * 14 | 0, 3 - a * 2, 3 - a * 2); } }); },
  fire(x, big) { bfx(big ? 0.9 : 0.65, (a, g) => { const R = big ? 46 : 30; for (let i = 0; i < (big ? 90 : 54); i++) { const h = hash(i, 61), v = (a * 1.6 + hash(i, 62)) % 1, r = R * (1 - v * 0.6) * Math.min(1, a * 4); g.globalAlpha = (1 - v) * Math.min(1, (1 - a) * 4); g.fillStyle = v < 0.25 ? '#fff4c0' : v < 0.55 ? '#ffb040' : '#d8442a'; const s = (big ? 9 : 7) * (1 - v) + 1; g.fillRect(x + (h - 0.5) * 2 * r - s / 2 | 0, GY - v * (big ? 96 : 70) - s / 2 | 0, s, s); } }); },
  thunder(x) { bfx(0.55, (a, g) => { if (Math.floor(a * 14) % 3 === 2) return; for (const [c, w] of [['#a088ff', 7], ['#fff8c0', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); let X = x + (hash(Math.floor(a * 8), 1) - 0.5) * 30; g.moveTo(X, -4); for (let i = 1; i < 8; i++) { X = x + (hash(Math.floor(a * 8), i + 3) - 0.5) * 34 * (1 - i / 9); g.lineTo(X, i * (GY / 7)); } g.stroke(); } g.fillStyle = '#fff8c0'; g.fillRect(x - 22, GY - 2, 44, 2); }); B.flash = 0.6; B.flashC = '#e8e0ff'; setTimeout(() => { B.flash = 0; }, 90); },
  wind(x, dir) { bfx(0.6, (a, g) => { for (let i = 0; i < 5; i++) { const b = a * 1.7 - i * 0.14; if (b < 0 || b > 1) continue; g.save(); g.translate(x - dir * (1 - b) * 70 + dir * 12, GY - 18 - i * 10); g.scale(dir, 1); g.rotate((i % 2 ? 0.5 : -0.5)); g.globalAlpha = Math.sin(b * Math.PI); g.fillStyle = i % 2 ? '#d8ffe0' : '#8fe0b0'; g.beginPath(); g.arc(0, 0, 20, -1, 1); g.arc(-7, 0, 19, 1, -1, true); g.fill(); g.restore(); } }); },
  light(x) { bfx(0.75, (a, g) => { const w = 34 * Math.sin(Math.min(1, a * 2) * 1.57) * (1 - Math.max(0, a - 0.7) * 3); for (const [q, c, al] of [[1.5, '#ffe890', 0.35], [1, '#fff6c8', 0.7], [0.45, '#ffffff', 1]]) { g.globalAlpha = al; g.fillStyle = c; g.fillRect(x - w * q / 2, 0, w * q, GY); } g.globalAlpha = 1 - a; for (let i = 0; i < 18; i++) { g.fillStyle = '#fffbe0'; g.fillRect(x + (hash(i, 71) - 0.5) * 80, GY - a * 90 * hash(i, 72) - 6, 2, 6); } }); },
  dark(x) { bfx(0.85, (a, g) => { const r = 34 * Math.sin(Math.min(1, a * 1.4) * 1.57); g.globalAlpha = 0.85 * (1 - Math.max(0, a - 0.75) * 4); g.fillStyle = '#1a0f2a'; g.beginPath(); g.arc(x, GY - 30, r * 0.8, 0, 7); g.fill(); for (let i = 0; i < 46; i++) { const an = i * 0.7 + a * 9, q = 1 - (a * 1.3 + hash(i, 81)) % 1; g.fillStyle = i % 3 ? '#8a5ac8' : '#e080c0'; g.fillRect(x + Math.cos(an) * q * 52 | 0, GY - 30 + Math.sin(an) * q * 42 | 0, 3, 3); } }); },
  heal(x) { bfx(0.9, (a, g) => { g.globalAlpha = 0.35 * (1 - a); g.fillStyle = '#a0ffe0'; g.fillRect(x - 20, 20, 40, GY - 20); g.globalAlpha = 1 - a; for (let i = 0; i < 22; i++) { g.fillStyle = i % 2 ? '#d8fff0' : '#80e8c0'; g.fillRect(x + Math.sin(i + a * 6) * 22, GY - ((a + hash(i, 5)) % 1) * 80, 3, 3); } }); },
};
async function missile(q, t, kind) { // 矢・投げ槍・投げ斧
  const x0 = q.x + q.dir * 22, x1 = t.x - q.dir * 4, y0 = GY - 38; await new Promise(res => { let done = false; const s = session; B.fx.push({ d: 0.24, draw(a, g) { const x = x0 + (x1 - x0) * a, y = y0 - Math.sin(a * Math.PI) * 9; g.save(); g.translate(x, y); g.scale(q.dir, 1); if (kind === 'axe') { g.rotate(a * 14); g.fillStyle = '#80583a'; g.fillRect(-10, -1, 20, 3); g.fillStyle = '#d4d8dc'; g.fillRect(5, -7, 7, 13); } else { const L = kind === 'lance' ? 46 : 22; g.rotate(-0.12 + a * 0.24); g.fillStyle = kind === 'lance' ? '#80583a' : '#e0d0a8'; g.fillRect(-L / 2, -1, L, kind === 'lance' ? 3 : 2); g.fillStyle = '#e8ecf0'; g.fillRect(L / 2, -2, 6, 4); if (kind === 'bow') { g.fillStyle = '#d86050'; g.fillRect(-L / 2, -2, 5, 5); } } g.restore(); if (a > 0.9 && !done) { done = true; if (s === session) res(); } } }); setTimeout(() => { if (!done && s === session) { done = true; res(); } }, 700); });
}
let moveA = (q, ps, ms, x, ease) => { const p0 = { ...q.pose }, x0 = q.x; return tween(ms, k => { const e = ease ? k * k : k * (2 - k); q.pose = lerpPose(p0, ps, e); if (x !== undefined) q.x = x0 + (x - x0) * e; }); };
const sideEl = q => $('bui').querySelector(q.dir > 0 ? '.e' : '.p');
function setHp(q) { const el = sideEl(q); el.querySelector('.hpv').textContent = Math.max(0, q.hp); const b = el.querySelector('.bar'); b.firstChild.style.width = Math.max(0, q.hp / q.u.st.hp * 100) + '%'; b.classList.toggle('lo', q.hp / q.u.st.hp <= 0.25); }
async function playStrike(q, t, e, log) {
  const P = POSE[q.k], w = q.w, ranged = log.n >= 2, name = k => D.skills[k].n; for (const s of e.sk) if (['adept', 'astra', 'luna', 'wrath'].includes(s)) { blabel(q, name(s)); await sleep(260); break; }
  const fast = e.sk.includes('astra') || q.combo ? 0.6 : 1; const near = t.x - q.dir * (q.u.mt || t.u.mt ? 62 : 46); let fxk = w.t; if (q.k === 'sword' && ranged) fxk = 'magic'; const magic = q.k === 'magic' || fxk === 'magic';
  if (magic) { await moveA(q, P.w, 230 * fast); bfx(0.5, (a, g) => { g.globalAlpha = 1 - a; g.fillStyle = { fire: '#ffb060', light: '#fff0a0', dark: '#b080ff' }[w.t] || '#fff080'; for (let i = 0; i < 12; i++) { const an = i / 12 * 6.28 + a * 5, r = 22 * (1 - a) + 5; g.fillRect(q.x + q.dir * 8 + Math.cos(an) * r, GY - 48 + Math.sin(an) * r, 3, 3); } }); await sleep(190 * fast); moveA(q, P.s, 110); const id = q.wid, ty = id === 'thunder' || id === 'boltsword' ? 'thunder' : id === 'wind' ? 'wind' : id === 'volcan' || id === 'meteor' ? 'fire2' : w.t === 'light' ? 'light' : w.t === 'dark' ? 'dark' : 'fire'; Snd.se(ty === 'fire2' ? 'fire' : ty); if (ty === 'fire2') { MFX.fire(t.x, true); B.shake = 5; setTimeout(() => { B.shake = 0; }, 420); } else MFX[ty](t.x, q.dir); await sleep(ty === 'thunder' ? 130 : 330); }
  else if (q.k === 'bow') { await moveA(q, P.w, 260 * fast); await sleep(110 * fast); q.pose = { ...P.s }; Snd.se('bow'); await missile(q, t, 'bow'); }
  else if (ranged) { await moveA(q, POSE.axe.w, 230); Snd.se('swing'); await moveA(q, { ...POSE.axe.s, lean: 16 }, 90, undefined, true); const wid = q.wid; q.wid = null; await missile(q, t, w.t); setTimeout(() => { q.wid = wid; }, 200); }
  else { q.run = 1; if (Math.abs(q.x - near) > 6) await moveA(q, { ...P.w, leg: 8 }, 230 * fast, near); else await moveA(q, P.w, 170 * fast); q.run = 0; if (e.crit) { await sleep(130); B.zx = q.x - 160; } Snd.se('swing'); await moveA(q, P.s, 75, undefined, true); }
  // 命中・回避
  if (e.hit) {
    if (e.sk.includes('shield')) { blabel(t, name('shield')); Snd.se('clang'); MFX.spark(t.x, 10, '#c8e0ff'); btext(t.x, GY - 62, '0', '#c8e0ff'); }
    else if (e.dmg === 0) { Snd.se('clang'); MFX.spark(t.x, 8, '#d0d8e0'); btext(t.x, GY - 62, 'ノーダメージ', '#d0d8e0', 13); }
    else {
      if (!magic && q.k !== 'bow' && !ranged) MFX.slash(t.x, q.dir, e.crit); Snd.se(e.crit ? 'crit' : 'hit'); MFX.spark(t.x, e.crit ? 34 : 14, e.crit ? '#ffd060' : '#fff2c0'); btext(t.x, GY - 62, e.crit ? `必殺 ${e.dmg}` : String(e.dmg), e.crit ? '#ffd060' : '#ffffff', e.crit ? 25 : 21); t.flash = 1; B.shake = e.crit ? 11 : Math.min(7, 2 + e.dmg / 4); if (e.crit && !CALM) { B.flash = 0.75; B.flashC = '#fff'; B.zoom = 1.12; B.zx = t.x - 160; } setTimeout(() => { t.flash = 0; B.flash = 0; }, 90); setTimeout(() => { B.shake = 0; B.zoom = 1; }, e.crit ? 360 : 200);
    }
    t.hp = e.a ? e.hpD : e.hpA; setHp(t); const rec = t.x - t.dir * (e.dmg ? 7 : 2); const p0 = { ...t.pose }; await moveA(t, { ...t.pose, lean: -14 }, 80, rec); await moveA(t, p0, 130, t.x0);
    if (e.heal) { q.hp = e.a ? e.hpA : e.hpD; setHp(q); blabel(q, name('sol')); btext(q.x, GY - 62, '+' + e.heal, '#90f0b0'); MFX.heal(q.x); Snd.se('heal'); await sleep(300); } if (e.psn) btext(t.x, GY - 44, '毒', '#d090f0', 15);
  } else { if (e.sk.includes('miracle')) blabel(t, name('miracle')); Snd.se('miss'); btext(t.x, GY - 62, 'MISS', '#b8c8d8', 17); const p0 = { ...t.pose }; await moveA(t, { ...t.pose, lean: -20 }, 90, t.x0 - t.dir * 20); await moveA(t, p0, 170, t.x0); }
  if (e.broke) { btext(q.x, GY - 48, e.broke + 'が壊れた', '#ffb090', 12); await sleep(420); }
  await sleep((e.crit ? 230 : 110) * fast);
}
/* 敵将との戦い。初めて刃を交えるときに一度だけ、肩書きと名を大きく出す */
const camTo = (q, z, d) => { B.cam = { u: q, x: q.x, y: GY - 36, z, d, k: 0 }; return tween(260, k => { B.cam.k = k * (2 - k); }); };
const camOff = ms => { const k0 = B.cam ? B.cam.k : 0; return tween(ms, k => { if (B.cam) B.cam.k = k0 * (1 - k * k * (3 - 2 * k)); }).then(() => { B.cam = null; }); };
async function bossName(q) {
  const c = D.chars[q.u.id] || {}, el = document.createElement('div'); el.id = 'bname'; el.innerHTML = `<p>${c.tt || D.classes[q.u.cls].n}</p><h1>${q.u.n}</h1><hr>`; $('battle').append(el);
  Snd.se('name'); await camTo(q, 0.34, 0.8); await sleep(1250); el.classList.add('out'); await camOff(260); el.remove();
}
/* 敵将へのとどめ。曲を消し、当たった瞬間から時間をゆっくり流す。motion.js の playStrike から呼ぶ */
async function finish(q) { Snd.hush(1); Snd.se('finish'); SLOW = 0.2; B.cam = { u: q, x: q.x, y: GY - 34, z: 0.42, d: 0.82, k: 0 }; await tween(45, k => { B.cam.k = k * (2 - k); }); await sleep(90); SLOW = 0.75; }
/* 倒れた敵将が、火の粉になって消える */
async function lastBreath(q) {
  SLOW = 1; Snd.se('ash'); const x = q.x, m = q.u.mt; bfx(1.9, (a, g) => { for (let i = 0; i < 46; i++) { const h = hash(i, 201), v = (a * 1.5 - h * 0.5); if (v <= 0 || v >= 1) continue; g.globalAlpha = Math.sin(v * Math.PI) * 0.9; g.fillStyle = i % 4 ? '#f0a45a' : '#ffe2a8'; const r = 0.6 + hash(i, 202) * 1.1; g.beginPath(); g.arc(x + (hash(i, 203) - 0.5) * (m ? 70 : 40) + Math.sin(v * 5 + i) * 5, GY - hash(i, 204) * (m ? 56 : 34) - v * v * 60, r, 0, 7); g.fill(); } });
  await sleep(220); await tween(850, k => { q.alpha = 1 - k; }); await camOff(300);
}
async function battleScene(log, a, d, f) {
  const pr = a.side !== 'e' ? a : d; const L = pr === a ? d : a, far = log.n >= 2 ? 78 : 62; const qa = actor(a, log.wa, a === L ? 160 - far : 160 + far, a === L ? 1 : -1, log.hpA), qd = actor(d, log.wd || (eqw(d) ? eqw(d).id : null), d === L ? 160 - far : 160 + far, d === L ? 1 : -1, log.hpD); qa.x0 = qa.x; qd.x0 = qd.x;
  SLOW = 1; B.cam = null; B.a = qa; B.d = qd; B.fx = []; B.shake = B.flash = 0; B.zoom = 1; B.bg = bgFor();
  const pan = (q, c, fc_, w) => `<div class="side ${c}"><div class="l1"><span class="${q.u.side === 'e' ? 'red' : q.u.side === 'n' ? 'green' : 'blue'}">${q.u.n}</span><span class="dim">${w ? D.items[w].n : '―'}</span></div><div class="l2"><span class="hpv">${q.hp}</span><div class="bar${q.hp / q.u.st.hp <= 0.25 ? ' lo' : ''}"><i style="width:${q.hp / q.u.st.hp * 100}%"></i></div></div><div class="l3">${fc_ ? `<span>命中 <b>${fc_.hit}</b></span><span>威力 <b>${fc_.dmg}</b></span><span>必殺 <b>${fc_.crit}</b></span>` : '<span>反撃できない</span>'}</div></div>`;
  $('bui').innerHTML = pan(L === a ? qa : qd, 'e', L === a ? f.a : f.d, L === a ? log.wa : qd.wid) + pan(L === a ? qd : qa, 'p', L === a ? f.d : f.a, L === a ? qd.wid : log.wa) + '<span id="bskip">タップで早送り</span>';
  const pm = Snd.now; $('battle').hidden = false; B.on = true; requestAnimationFrame(bdraw); $('battle').onclick = () => { ffwd = true; };
  Snd.bgm(a.boss || d.boss ? 'boss' : 'battle'); await sleep(420); let i = 0; const bq = a.boss ? qa : d.boss ? qd : null; if (bq && !S.fired['nm' + bq.u.id]) { S.fired['nm' + bq.u.id] = 1; await bossName(bq); } const fin = bq && log.killed === bq.u.uid ? log.ev.length - 1 : -1; if (log.vantage) { blabel(qd, D.skills.vantage.n); await sleep(420); }
  if (log.instant) { await moveA(qa, { ...POSE[qa.k].i, leg: 8 }, 320, qd.x - qa.dir * 30); }
  for (const e of log.ev) { if (log.charge === i) { blabel(qa, D.skills.charge.n); await sleep(420); } const q = e.a ? qa : qd, t = e.a ? qd : qa, nx = log.ev[i + 1]; await playStrike(q, t, i === fin ? { ...e, fin: 1 } : e, log); q.combo = nx && nx.a === e.a; if (!q.combo) await moveA(q, POSE[q.k].i, 190, q.x0); i++; }
  const loser = log.killed ? (log.killed === a.uid ? qa : qd) : null;
  if (loser && fin >= 0) await lastBreath(loser); else if (loser) { Snd.se('die'); const x0 = loser.x; await tween(520, k => { loser.alpha = 1 - k; loser.flash = k < 0.3; loser.x = x0 - loser.dir * k * 8; }); }
  if (log.captured) { Snd.se('ok'); btext(160, 60, '捕獲！', '#ffe08a', 26); await tween(380, k => { qd.pose = lerpPose(qd.pose, { arm: 80, wa: 60, lean: 26, dy: 5 }, k * 0.5); }); await sleep(420); }
  SLOW = 1; await sleep(300); ffwd = false; B.on = false; B.cam = null; $('battle').hidden = true; if (pm) Snd.bgm(pm);
}
/* マップ上での簡易戦闘 */
async function battleMap(log, a, d) {
  const oa = { x: a.x, y: a.y, hp: log.hpA }, od = { x: d.x, y: d.y, hp: log.hpD }; V.off.set(a.uid, oa); V.off.set(d.uid, od); if (!a.on) V.ghosts.push({ u: a }); if (!d.on || d.by) V.ghosts.push({ u: d }); await sleep(120);
  for (const e of log.ev) { const q = e.a ? oa : od, t = e.a ? od : oa, u = e.a ? a : d, x0 = u.x, y0 = u.y, l = Math.hypot(t.x - x0, t.y - y0) || 1, mx = (t.x - x0) / l * 0.32, my = (t.y - y0) / l * 0.32; const w = D.items[e.a ? log.wa : log.wd]; if (t.x !== x0) q.face = Math.sign(t.x - x0); for (const s of e.sk) popText(['shield', 'miracle'].includes(s) ? t.x : q.x, (['shield', 'miracle'].includes(s) ? t.y : q.y) - 0.4, D.skills[s].n, '#ffd070'); if (D.MAGIC[w.t]) { sparkle(t.x, t.y, { fire: '#ffb050', light: '#fff4b0', dark: '#b080ff' }[w.t], 18); Snd.se(w.t); } else Snd.se('swing'); await tween(90, k => { q.x = x0 + mx * k; q.y = y0 + my * k; });
    if (e.hit) { Snd.se(e.crit ? 'crit' : e.dmg ? 'hit' : 'clang'); popText(t.x, t.y, e.dmg ? String(e.dmg) : '無効', e.crit ? '#ffd060' : '#fff', e.crit); t.flash = 1; if (e.crit) V.shake = 5; setTimeout(() => { t.flash = 0; V.shake = 0; }, 110); (e.a ? od : oa).hp = e.a ? e.hpD : e.hpA; if (e.heal) { q.hp = e.a ? e.hpA : e.hpD; popText(q.x, q.y, '+' + e.heal, '#90f0b0'); } } else { Snd.se('miss'); popText(t.x, t.y, 'MISS', '#c0d0e0'); } await tween(110, k => { q.x = x0 + mx * (1 - k); q.y = y0 + my * (1 - k); }); await sleep(210); }
  const bk = log.killed && [a, d].find(u => u.uid === log.killed && u.boss); if (bk) await bossFall(bk, bk === a ? oa : od); else if (log.killed) { const o = log.killed === a.uid ? oa : od; Snd.se('die'); await tween(380, k => { o.alpha = 1 - k; o.jump = -k * 2; }); } if (log.captured) { Snd.se('ok'); popText(d.x, d.y, '捕獲！', '#ffe08a', true); await sleep(480); }
  V.off.delete(a.uid); V.off.delete(d.uid); V.ghosts = [];
}
