'use strict';
/* ============================================================
 * ゲームロジック（描画・DOMに依存しない）
 * S が現在のゲーム状態。すべてJSONで保存できる。
 * ============================================================ */
let S = null;
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const MAXITEM = 7;

/* ---------- 乱数（状態に含めるので中断再開しても同じ） ---------- */
function rnd() { // 0..99
  S.rng = (S.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(S.rng ^ S.rng >>> 15, 1 | S.rng);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * 100);
}
const chance = p => rnd() < p;

/* ---------- 新規ゲーム・ユニット生成 ---------- */
function newGame(opt) {
  S = {
    v: 1, ch: 0, turn: 0, phase: 'p', rng: (Math.random() * 2 ** 31) | 0, gold: 3000, units: [], convoy: [], uidn: 1,
    map: null, fog: 0, hard: opt.hard ? 1 : 0, casual: opt.casual ? 1 : 0, flags: {}, rew: 3, turns: [], obj: null, fired: {}, log: { lost: [] }, seen: {},
  };
  return S;
}
const mkItem = id => ({ id, u: D.items[id].u });
function newChar(id) {
  const c = D.chars[id], st = {};
  D.STATS.forEach((k, i) => st[k] = i < 8 ? c.st[i] : D.classes[c.cls].mv);
  return {
    uid: S.uidn++, id, n: c.n, cls: c.cls, side: 'p', lv: c.lv, xp: 0, st, hp: st.hp, it: c.items.map(mkItem),
    wr: Object.assign({}, c.wr), wx: {}, x: -1, y: -1, on: false, act: false, ft: 0, sk: c.sk.slice(), ld: c.ld, ms: c.ms, pcc: c.pcc,
    mt: !!D.classes[c.cls].hs, stt: null, psn: 0, carry: 0, by: 0, kills: 0, fights: 0, caps: 0, rest: false,
  };
}
// [cls, lv, x, y, items, ai, opt]
function newFoe(a) {
  const [cls, lv0, x, y, items, ai, o = {}] = a, c = D.classes[cls], st = {}, side = o.side || 'e';
  const lv = lv0 + (S.hard && side === 'e' ? 3 : 0);
  D.STATS.forEach((k, i) => st[k] = i < 8 ? Math.min(D.CAP[k] + (o.boss && k === 'hp' ? 20 : 0), Math.round(c.b[i] + c.g[i] * (lv - 1) / 100)) : c.mv);
  if (o.st) for (const k in o.st) st[k] += o.st[k];
  const wr = {}; c.w.forEach(t => wr[t] = 4);
  const names = { e: '帝国', n: '' };
  return {
    uid: S.uidn++, id: o.id || null, n: o.n || (o.id && D.chars[o.id] ? D.chars[o.id].n : c.n), cls, side, lv, xp: 0, st, hp: st.hp, it: (items || []).map(mkItem),
    wr, wx: {}, x, y, on: true, act: false, ft: 0, sk: o.sk || [], ld: o.ld || 0, ms: o.ms || 0, pcc: o.pcc || 1, mt: !!c.hs && !(S.indoor && c.mt === 'horse'),
    stt: null, psn: 0, carry: 0, by: 0, ai: ai || 'rng', boss: o.boss ? 1 : 0, drop: o.drop ? 1 : 0, grp: o.grp || 0, wake: o.wake || 0, join: o.join || null, tag: o.tag || '', rt: o.rt || null, ri: 0, ex: o.ex || null, cry: o.cry || null, death: o.death || null, safe: o.safe || 0, kills: 0,
  };
}
const U = uid => S.units.find(u => u.uid === uid);
const Uc = id => S.units.find(u => u.id === id && u.side !== 'x');
const roster = () => S.units.filter(u => u.side === 'p' && !u.dead && !u.gone);
const field = side => S.units.filter(u => u.on && !u.by && (!side || u.side === side));
const unitAt = (x, y) => S.units.find(u => u.on && !u.by && u.x === x && u.y === y) || null;
const hostile = (a, b) => (a.side === 'e') !== (b.side === 'e');
const cls = u => D.classes[u.cls];
const it = i => D.items[i.id];
const inMap = (x, y) => y >= 0 && x >= 0 && y < S.map.length && x < S.map[0].length;
const ter = (x, y) => S.map[y][x];
const setTer = (x, y, c) => { S.map[y] = S.map[y].slice(0, x) + c + S.map[y].slice(x + 1); S.mapv = (S.mapv || 0) + 1; };
const isFly = u => cls(u).mt === 'fly' && u.mt;
const mtype = u => (cls(u).hs && !u.mt) ? 'foot' : cls(u).mt;
const mvOf = u => {
  const c = cls(u); let m = u.st.mv + (c.hs && !u.mt ? c.fmv - c.mv : 0);
  return Math.max(1, m);
};
const hasSk = (u, k) => u.sk.includes(k) || cls(u).sk.includes(k);
const unitSkills = u => [...new Set([...cls(u).sk, ...u.sk])].filter(k => k !== 'canto' || u.mt);

/* ---------- 能力値 ---------- */
function est(u, half) {
  const s = Object.assign({}, u.st), w = eqw(u);
  if (w && it(w).b) for (const k in it(w).b) s[k] += it(w).b[k];
  if (half || u.carry) for (const k of ['str', 'mag', 'skl', 'spd', 'def']) s[k] = Math.floor(s[k] / 2);
  return s;
}
const wtypes = u => { const c = cls(u); return c.hs && !u.mt ? c.fw.filter(t => c.w.includes(t)) : c.w; };
function canUse(u, i) {
  const d = it(i); if (d.k !== 'w' && d.k !== 's') return false;
  if (d.prf && d.prf !== u.id) return false;
  if (!wtypes(u).includes(d.t)) return false;
  if ((u.wr[d.t] ?? -1) < d.r) return false;
  if (u.stt && u.stt.k === 'silence' && (d.k === 's' || D.MAGIC[d.t])) return false;
  return true;
}
const eqw = u => u.it.find(i => it(i).k === 'w' && canUse(u, i)) || null;
const weaponsOf = u => u.it.filter(i => it(i).k === 'w' && canUse(u, i));
const stavesOf = u => u.it.filter(i => it(i).k === 's' && canUse(u, i));
function asOf(u, i, half) { const s = est(u, half), w = i ? it(i) : null; return Math.max(0, s.spd - (w ? Math.max(0, w.w - u.st.bld) : 0)); }
const TRI = { sword: 'axe', axe: 'lance', lance: 'sword', fire: 'light', light: 'dark', dark: 'fire' };
const triangle = (a, b) => !a || !b ? 0 : TRI[a.t] === b.t ? 1 : TRI[b.t] === a.t ? -1 : 0;
const leadOf = side => { let n = 0; for (const u of S.units) if (u.on && !u.by && (u.side === 'e') === (side === 'e')) n += u.ld; return n; };
function supportOf(u) {
  let n = 0;
  for (const o of S.units) {
    if (o === u || !o.on || o.by || hostile(o, u) || dist(o, u) > 3) continue;
    if (hasSk(o, 'charisma')) n += 10;
    if (u.id && o.id && u.side === 'p' && D.chars[u.id].sup && D.chars[u.id].sup[o.id]) n += D.chars[u.id].sup[o.id];
  }
  return n;
}
const hasBook = u => u.it.some(i => it(i).k === 'b');
function effective(w, d) {
  const e = cls(d).ef; if (!w.e || !e) return false;
  if ((e.includes('horse') || e.includes('fly')) && !d.mt) return false;
  return w.e.some(k => e.includes(k));
}
/* 攻撃側 a が武器 wi で d を攻撃したときの数値 */
function calc(a, d, wi, dwi, o = {}) {
  const w = it(wi), A = est(a, o.ha), B = est(d, o.hd), mg = D.MAGIC[w.t] || w.mg, td = D.terrain[ter(d.x, d.y)], fly = isFly(d);
  const tr = triangle(w, dwi ? it(dwi) : null), eff = effective(w, d);
  const atk = (mg ? A.mag : A.str) + w.m * (eff ? 3 : 1);
  const def = (mg ? B.mag : B.def) + (fly ? 0 : td.df);
  const as = asOf(a, wi, o.ha), das = asOf(d, dwi, o.hd);
  const hit0 = w.h + A.skl * 2 + A.lck + supportOf(a) + pairSup(a) + leadOf(a.side) * 3 + tr * 5;
  const avo = das * 2 + B.lck + (fly ? 0 : td.av) + supportOf(d) + pairSup(d) + leadOf(d.side) * 3;
  const asleep = d.stt && d.stt.k === 'sleep';
  let crit = clamp(w.c + A.skl + Math.floor(supportOf(a) / 2) - Math.floor(B.lck / 2), 0, 100);
  if (hasBook(d)) crit = 0;
  return { atk, def, dmg: Math.max(0, atk - def), cdmg: Math.max(0, atk * 2 - def), hit: asleep ? 100 : clamp(hit0 - avo, 1, 99), crit: Math.min(25, crit), crit2: crit ? clamp(crit * a.pcc, 0, 100) : 0, as, das, tr, eff };
}
const inRange = (w, n) => n >= w.g[0] && n <= w.g[1];
function counterWeapon(d, n) {
  if (d.stt && d.stt.k === 'sleep') return null;
  const w = eqw(d); if (!w) return null;
  return inRange(it(w), n) && it(w).g[1] < 4 ? w : null;
}
/* 戦闘予測 */
function forecast(a, d, wi, cap) {
  const n = dist(a, d), dw = counterWeapon(d, n), deq = eqw(d);
  const x = calc(a, d, wi, deq, { ha: cap }), y = dw ? calc(d, a, dw, wi, { hd: cap }) : null;
  const w = it(wi);
  x.n = (w.br ? 2 : 1) * (x.as - x.das >= 4 ? 2 : 1); x.dbl = x.as - x.das >= 4;
  if (y) { y.n = x.das - x.as >= 4 ? 2 : 1; y.dbl = y.n > 1; }
  return { a: x, d: y, dw, instant: cap && (!deq || (d.stt && d.stt.k === 'sleep')) };
}

/* ---------- 疲労 ---------- */
/* 四章から始まる。それまでは枠より仲間が少なく、休ませる選び方ができないため */
const weary = (n = S.ch) => n >= 3 && n !== GAIDEN1;
function tire(u, n = 1) { if (u.side === 'p' && weary()) u.ft += n; }
/* 疲労のない章と、始まる四章の頭では 0 にそろえる（前の版の記録にたまっていた分も消える） */
function freshen() { if (!weary() || S.ch === 3) for (const u of S.units) if (u.side === 'p') u.ft = 0; }
const tired = u => weary() && u.id !== 'yuris' && u.ft >= u.st.hp;
const mustGo = u => u.id === 'yuris' || (chap().must || []).includes(u.id);
/* 元気な者だけでは枠が埋まらないとき、疲れた者があと何人出られるか */
function spareSeats() { const l = roster().filter(u => !u.away), worn = u => tired(u) && !mustGo(u); return Math.max(0, chap().deploy.length - l.filter(u => !worn(u)).length - l.filter(u => u.on && worn(u)).length); }
const canSortie = u => !u.away && (!tired(u) || mustGo(u) || spareSeats() > 0);
/* ---------- 戦闘の解決（結果ログを返す） ---------- */
function fight(a, d, wi, cap) {
  if (a.side === 'p' && d.side === 'e') d.hitT = S.turn;
  const n = dist(a, d), dw = counterWeapon(d, n);
  const log = { a: a.uid, d: d.uid, wa: wi.id, wd: dw ? dw.id : null, hpA: a.hp, hpD: d.hp, n, cap: !!cap, ev: [] };
  if (cap && forecast(a, d, wi, true).instant) { log.instant = true; doCapture(a, d, log); tire(a); log.xp = giveExp(a, d, true, true); return log; }
  const nihA = hasSk(a, 'nihil'), nihD = hasSk(d, 'nihil');
  const skA = k => hasSk(a, k) && !nihD, skD = k => hasSk(d, k) && !nihA;
  let usedA = 0, usedD = 0;
  const dead = () => a.hp <= 0 || d.hp <= 0;
  const strike = (isA, o) => {
    if (dead()) return;
    const s = isA ? a : d, t = isA ? d : a, w = isA ? wi : dw, sk = isA ? skA : skD, tsk = isA ? skD : skA;
    if (!w || w.gone) return;
    const c = calc(s, t, w, isA ? eqw(t) : wi, isA ? { ha: cap } : { hd: cap });
    const e = { a: isA, sk: o.sk ? o.sk.slice() : [], hit: false, crit: false, dmg: 0 };
    let hit = chance(c.hit), dmg = c.dmg, luna = false;
    const S_ = est(s, isA && cap);
    if (!o.astra && sk('astra') && !it(w).mg && n === 1 && chance(S_.skl)) {
      for (let i = 0; i < 5; i++) strike(isA, { ...o, astra: 1, sk: i ? [] : ['astra'] });
      return;
    }
    if (sk('luna') && chance(S_.skl)) { luna = true; hit = true; e.sk.push('luna'); }
    let crit = chance(o.fol ? c.crit2 : c.crit);
    if (!isA && sk('wrath') && s.hp <= s.st.hp / 2 && !hasBook(t)) { crit = true; if (hit) e.sk.push('wrath'); }
    if (hit) {
      dmg = crit ? c.cdmg : c.dmg;
      if (luna) dmg = c.atk * (crit ? 2 : 1);
      if (o.astra) dmg = Math.ceil(dmg / 2);
      if (tsk('shield') && chance(t.lv)) { dmg = 0; e.sk.push('shield'); }
      dmg = Math.min(dmg, t.hp);
      if (dmg >= t.hp && dmg > 0 && tsk('miracle') && chance(est(t).lck * 3)) { hit = false; dmg = 0; crit = false; e.sk.push('miracle'); }
    }
    e.hit = hit; e.crit = hit && crit; e.dmg = hit ? dmg : 0;
    if (hit) {
      t.hp -= dmg;
      if (it(w).ps && dmg > 0 && t.hp > 0) { t.psn = 1; e.psn = 1; }
      if (dmg > 0 && sk('sol') && s.hp < s.st.hp && chance(S_.skl)) { const h = Math.min(dmg, s.st.hp - s.hp); s.hp += h; e.sk.push('sol'); e.heal = h; }
    }
    e.hpA = a.hp; e.hpD = d.hp; log.ev.push(e);
    if (hit || D.MAGIC[it(w).t] || it(w).mg) { if (isA) usedA++; else usedD++; if (--w.u <= 0) { w.gone = true; e.broke = it(w).n; s.it = s.it.filter(i => i !== w); } }
  };
  const turnOf = (isA, fol) => {
    const br = isA && it(wi).br, k = isA ? skA : skD;
    strike(isA, { fol }); if (br) strike(isA, { fol: true });
    if (!dead() && k('adept') && (isA || dw) && chance(asOf(isA ? a : d, isA ? wi : dw, isA && cap))) strike(isA, { fol: true, sk: ['adept'] });
  };
  const f = forecast(a, d, wi, cap);
  const round = () => {
    if (dw && skD('vantage')) { log.vantage = 1; turnOf(false); turnOf(true); } else { turnOf(true); if (dw) turnOf(false); }
    if (f.a.dbl) turnOf(true, true); else if (f.d && f.d.dbl) turnOf(false, true);
  };
  round();
  if (!dead() && !cap && skA('charge') && !wi.gone && chance(clamp(f.a.as - f.a.das + Math.floor(a.hp / 2), 0, 60))) { log.charge = log.ev.length; round(); }
  wexp(a, it(wi).t, usedA, log); if (dw) wexp(d, it(dw).t, usedD, log);
  tire(a); tire(d); if (a.side === 'p') a.fights++; if (d.side === 'p') d.fights++;
  if (d.side === 'e') wakeGroup(d); if (a.side === 'e' && a.ai !== 'wait') wakeGroup(a);
  if (d.hp <= 0) {
    if (cap) { doCapture(a, d, log); } else { a.kills++; log.killed = d.uid; kill(d, a, log); }
  } else if (a.hp <= 0) { d.kills++; log.killed = a.uid; kill(a, d, log); }
  if (a.side === 'p' && a.hp > 0) log.xp = giveExp(a, d, d.hp <= 0 || log.captured, cap);
  else if (d.side === 'p' && d.hp > 0) log.xp = giveExp(d, a, a.hp <= 0, false);
  return log;
}
function wexp(u, t, n, log) {
  if (u.side !== 'p' || !n || u.wr[t] === undefined) return;
  u.wx[t] = (u.wx[t] || 0) + n;
  if (u.wr[t] < 4 && u.wx[t] >= D.WEXP) { u.wx[t] = 0; u.wr[t]++; (log.wup = log.wup || []).push([u.uid, t, u.wr[t]]); }
}
function doCapture(a, d, log) { d.hp = Math.max(1, d.hp > 0 ? d.hp : 1); a.carry = d.uid; d.by = a.uid; d.capd = 1; a.caps = (a.caps || 0) + 1; log.captured = d.uid; wakeGroup(d); }
/* 撃破処理 */
function kill(u, by, log) {
  u.on = false; u.dead = true; u.hp = 0;
  if (u.carry) { const c = U(u.carry); u.carry = 0; c.by = 0; c.capd = 0; c.x = u.x; c.y = u.y; log && (log.freed = c.uid); }
  if (u.drop && by && by.side === 'p' && u.it.length) {
    const i = u.it.pop(); log && (log.drop = i.id); addItem(by, i);
  }
  if (u.side === 'p') { S.log.lost.push([u.id, S.ch]); if (S.casual && u.id !== 'yuris') { u.dead = false; u.wound = 1; } }
}
function addItem(u, i) { if (u && u.it.length < MAXITEM) { u.it.push(i); return true; } S.convoy.push(i); return false; }

/* ---------- 経験値 ---------- */
const plv = u => u.lv + (cls(u).adv ? 10 : 0);
function giveExp(u, o, killed, cap) {
  if (u.side !== 'p') return null;
  const df = plv(o) - plv(u);
  let x = killed ? clamp(48 + df * 4, 8, 95) + (o.boss ? 30 : 0) : clamp(16 + df, 2, 30);
  if (killed && cap) x = Math.floor(x * 1.4);
  return addExp(u, x);
}
function addExp(u, x) {
  if (u.lv >= 20) return null;
  x = clamp(Math.floor(x), 1, 100);
  const r = { uid: u.uid, x0: u.xp, x, ups: [] }; u.xp += x;
  if (u.xp >= 100) { u.xp -= 100; r.ups.push(levelUp(u)); if (u.lv >= 20) u.xp = 0; }
  return r;
}
function growthOf(u) {
  const g = {}, c = D.chars[u.id]; D.STATS.forEach((k, i) => g[k] = c.gr[i] || 0);
  for (const i of u.it) if (it(i).gr) for (const k in it(i).gr) g[k] += it(i).gr[k];
  return g;
}
function levelUp(u) {
  const g = growthOf(u), up = {}; u.lv++;
  for (let t = 0; t < 3; t++) {
    for (const k of D.STATS) if (!up[k] && u.st[k] < D.CAP[k] && chance(g[k])) up[k] = 1;
    if (Object.keys(up).length > 1) break;
  }
  for (const k in up) { u.st[k]++; if (k === 'hp') u.hp++; }
  return { lv: u.lv, up };
}
const canPromo = u => u.side === 'p' && u.lv >= 10 && cls(u).up && u.id !== 'yuris';
function promote(u) {
  const c = D.classes[cls(u).up], up = {};
  for (const k in c.pb) { const v = Math.min(D.CAP[k], u.st[k] + c.pb[k]) - u.st[k]; u.st[k] += v; up[k] = v; if (k === 'hp') u.hp += v; }
  const from = u.cls; u.cls = c.id; u.lv = 1; u.xp = 0;
  c.w.forEach(t => { if (u.wr[t] === undefined) u.wr[t] = t === 'staff' ? 1 : 0; else u.wr[t] = Math.min(4, u.wr[t] + 1); });
  return { from, to: c.id, up };
}

/* ---------- 移動 ---------- */
const key = (x, y) => y * 64 + x;
function stepCost(u, x, y) { return D.terrain[ter(x, y)].c[D.MT[mtype(u)]]; }
function blocked(u, x, y) {
  const o = unitAt(x, y); if (!o) return false;
  if (!hostile(o, u)) return false;
  return !(u.side === 'p' && !visible(x, y));
}
/* 到達可能マス: Map(key -> {x,y,c,p}) */
function reach(u, mv, o = {}) {
  const max = mv ?? mvOf(u), res = new Map(), q = [{ x: u.x, y: u.y, c: 0, p: null }];
  res.set(key(u.x, u.y), q[0]);
  while (q.length) {
    let bi = 0; for (let i = 1; i < q.length; i++) if (q[i].c < q[bi].c) bi = i;
    const n = q.splice(bi, 1)[0]; if (res.get(key(n.x, n.y)) !== n) continue;
    for (const [dx, dy] of DIRS) {
      const x = n.x + dx, y = n.y + dy; if (!inMap(x, y)) continue;
      const sc = stepCost(u, x, y); if (sc >= 99) continue;
      let c = n.c + sc; if (blocked(u, x, y)) { if (!o.ghost) continue; c += 4; }
      if (c > max) continue;
      const k = key(x, y), e = res.get(k); if (e && e.c <= c) continue;
      const m = { x, y, c, p: n }; res.set(k, m); q.push(m);
    }
  }
  return res;
}
const canStop = (u, x, y) => { const o = unitAt(x, y); return !o || o === u || (u.side === 'p' && !visible(x, y) && hostile(o, u)); };
function pathTo(r, x, y) { const p = []; let n = r.get(key(x, y)); while (n) { p.unshift([n.x, n.y]); n = n.p; } return p; }
function ranges(u, fn) { // 使用可能武器の射程集合
  const s = new Set(); for (const i of (fn || weaponsOf)(u)) for (let n = it(i).g[0]; n <= it(i).g[1]; n++) s.add(n); return s;
}
function attackTiles(u, r) {
  const rs = [...ranges(u)], out = new Set(); if (!rs.length) return out;
  for (const n of r.values()) {
    if (!canStop(u, n.x, n.y)) continue;
    for (const d of rs) for (let dx = -d; dx <= d; dx++) { const dy = d - Math.abs(dx); for (const yy of dy ? [dy, -dy] : [0]) { const x = n.x + dx, y = n.y + yy; if (inMap(x, y) && !'#W'.includes(ter(x, y))) out.add(key(x, y)); } }
  }
  return out;
}

/* ---------- 視界（索敵マップ） ---------- */
let VIS = null, visSig = '';
/* 扉が一つも開いていない、中の見えない部屋の升か */
const roomShut = (x, y) => (chap().rooms || []).some(({ a, d }) => x >= a[0] && y >= a[1] && x <= a[2] && y <= a[3] && d.every(([p, q]) => ter(p, q) === 'D'));
const shutRooms = () => (chap().rooms || []).filter(({ a }) => roomShut(a[0], a[1]));
function visible(x, y) {
  if (roomShut(x, y)) return false;
  if (!S.fog) return true;
  const sig = S.units.map(u => u.on && !u.by && u.side !== 'e' ? u.x + ',' + u.y + (u.torch || 0) : '').join() + S.ch + S.turn + S.fog + (S.lit || 0);
  if (sig !== visSig || !VIS) {
    visSig = sig; VIS = new Set();
    for (const u of S.units) if (u.on && !u.by && u.side !== 'e') {
      const r = S.fog + (hasSk(u, 'steal') ? 3 : 0) + (u.torch || 0);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r + Math.abs(dy); dx <= r - Math.abs(dy); dx++) VIS.add(key(u.x + dx, u.y + dy));
    }
    // 灯のともった灯籠のまわりは、ずっと見える
    if (S.lit) for (const a of chap().acts || []) if (a.k === 'lamp' && actDone(a.id)) for (let dy = -5; dy <= 5; dy++) for (let dx = -5 + Math.abs(dy); dx <= 5 - Math.abs(dy); dx++) VIS.add(key(a.x + dx, a.y + dy));
  }
  return VIS.has(key(x, y));
}
const seen = u => u.side !== 'e' || visible(u.x, u.y);

/* ---------- 対象の列挙 ---------- */
const around = u => DIRS.map(([dx, dy]) => unitAt(u.x + dx, u.y + dy)).filter(Boolean);
const targetsFor = (u, w) => S.units.filter(o => o.on && !o.by && hostile(o, u) && inRange(w, dist(o, u)) && (u.side === 'e' || seen(o)));
const carryPower = u => u.mt ? 20 : u.st.bld;
const canHold = (a, d) => !a.carry && !d.carry && !d.mt && carryPower(a) > d.st.bld && a !== d;
const captureTargets = u => u.carry ? [] : around(u).filter(o => o.side === 'e' && seen(o) && canHold(u, o) && weaponsOf(u).some(w => inRange(it(w), 1)));
const stealable = (a, d) => d.it.filter(i => it(i).w <= a.st.bld);
const stealTargets = u => !hasSk(u, 'steal') || u.it.length >= MAXITEM ? [] : around(u).filter(o => o.side === 'e' && seen(o) && est(u).spd > est(o).spd && stealable(u, o).length);
const rescueTargets = u => u.carry ? [] : around(u).filter(o => o.side !== 'e' && canHold(u, o));
const freeAround = (u, w) => DIRS.map(([dx, dy]) => [u.x + dx, u.y + dy]).filter(([x, y]) => inMap(x, y) && !unitAt(x, y) && stepCost(w || u, x, y) < 99);
const giveTargets = u => !u.carry || U(u.carry).side === 'e' && 0 ? [] : around(u).filter(o => o.side === 'p' && !o.carry && carryPower(o) > U(u.carry).st.bld);
const takeTargets = u => u.carry ? [] : around(u).filter(o => o.side === 'p' && o.carry && carryPower(u) > U(o.carry).st.bld);
const danceTargets = u => !hasSk(u, 'dance') ? [] : around(u).filter(o => o.side === 'p' && o.act && !hasSk(o, 'dance'));
function staffTargets(u, i) {
  const w = it(i), fx = w.fx;
  return S.units.filter(o => {
    if (!o.on || o.by || o === u || !inRange(w, dist(o, u))) return false;
    if (w.foe) return hostile(o, u) && !o.stt && (u.side === 'e' || seen(o));
    if (hostile(o, u)) return false;
    if (fx === 'heal') return o.hp < o.st.hp;
    if (fx === 'restore') return !!o.stt || o.psn;
    if (fx === 'warp') return o.side === 'p';
    return false;
  });
}
function adjTerrain(u, chars) { return [[0, 0], ...DIRS].map(([dx, dy]) => [u.x + dx, u.y + dy]).filter(([x, y]) => inMap(x, y) && chars.includes(ter(x, y))); }
const keyItem = (u, kind) => u.it.find(i => it(i).fx === kind) || (hasSk(u, 'steal') ? u.it.find(i => it(i).fx === 'pick') : null);
function spend(u, i) { if (--i.u <= 0) { u.it = u.it.filter(x => x !== i); return true; } return false; }

/* ---------- 担ぐ・降ろす ---------- */
function rescue(a, d) { a.carry = d.uid; d.by = a.uid; d.x = a.x; d.y = a.y; }
function dropUnit(a, x, y) { const c = U(a.carry); a.carry = 0; c.by = 0; c.x = x; c.y = y; c.act = true; c.capd = 0; return c; }
function release(a) { const c = U(a.carry); a.carry = 0; c.by = 0; c.on = false; c.dead = true; c.freedom = 1; return c; }
function handOver(a, b) { const c = U(a.carry); a.carry = 0; b.carry = c.uid; c.by = b.uid; }

/* ---------- 杖・道具 ---------- */
const staffHit = (u, d) => clamp(60 + (est(u).mag - est(d).mag) * 5 + est(u).skl, 5, 99);
function useStaff(u, i, d, pos) {
  const w = it(i), r = { fx: w.fx, uid: d.uid, ok: true }, m = est(u).mag;
  if (w.foe) r.ok = chance(r.p = staffHit(u, d));
  if (w.fx === 'heal') { r.v = Math.min(w.v + m, d.st.hp - d.hp); d.hp += r.v; }
  else if (w.fx === 'restore') { d.stt = null; d.psn = 0; }
  else if (w.fx === 'warp') { d.x = pos[0]; d.y = pos[1]; }
  else if (r.ok) { d.stt = { k: w.fx, t: w.fx === 'sleep' ? 2 : 3 }; if (d.side === 'e') wakeGroup(d); }
  const lg = {}; wexp(u, 'staff', 1, lg); r.wup = lg.wup; if (spend(u, i)) r.broke = w.n;
  if (u.side === 'p') { tire(u, w.ft); r.xp = addExp(u, w.ex); }
  return r;
}
const warpTiles = (u, d) => { const o = []; for (let y = 0; y < S.map.length; y++) for (let x = 0; x < S.map[0].length; x++) if (Math.abs(x - u.x) + Math.abs(y - u.y) <= 10 && !unitAt(x, y) && stepCost(d, x, y) < 99 && visible(x, y)) o.push([x, y]); return o; };
function canUseItem(u, i) {
  const d = it(i); if (d.k !== 'i') return false;
  switch (d.fx) {
    case 'heal': return u.hp < u.st.hp; case 'cure': return !!u.psn; case 'fat': return u.ft > 0; case 'torch': return !!S.fog && (u.torch || 0) < 4;
    case 'promo': return !!canPromo(u); case 'st': return u.st[d.st] < D.CAP[d.st]; default: return false;
  }
}
function useItem(u, i) {
  const d = it(i), r = { fx: d.fx, id: i.id };
  if (d.fx === 'heal') { r.v = Math.min(d.v, u.st.hp - u.hp); u.hp += r.v; }
  else if (d.fx === 'cure') u.psn = 0; else if (d.fx === 'fat') u.ft = 0; else if (d.fx === 'torch') u.torch = 5;
  else if (d.fx === 'st') { r.v = Math.min(d.v, D.CAP[d.st] - u.st[d.st]); u.st[d.st] += r.v; r.st = d.st; }
  else if (d.fx === 'promo') r.promo = promote(u);
  spend(u, i); return r;
}
const sellPrice = i => { const d = it(i); return d.p ? Math.floor(d.p / 2 * (d.u ? i.u / d.u : 1)) : 0; };

/* ---------- 章の開始・フェイズ進行 ---------- */
const chap = () => CH[S.ch];
/* 章の頭に加わる人・話しかけ損ねても章の終わりに加わる人・章の頭の野営。縁で変わる章は関数で書く */
const val = q => typeof q === 'function' ? q() : q;
const joinOf = c => val(c.join) || [], lateOf = c => (val(c.late) || []).filter(id => !D.hold.includes(id)), campOf = c => { const q = val(c.camp); return q ? q.s ? q : { s: q, join: [] } : null; };
function setupChapter(n) {
  S.ch = n; const c = CH[n];
  S.units = S.units.filter(u => u.side === 'p' || u.keep); S.map = c.map.slice(); S.mapv = 0; S.turn = 0; S.phase = 'prep'; S.fog = c.fog || 0; S.indoor = !!c.indoor;
  S.fired = {}; S.vis = {}; S.wv = null; S.alarm = 0; S.stg = 1; S.lit = 0; S.cv = c.ver || 1; S.obj = c.obj; S.rew = S.hard ? 1 : 3; S.saved = 0;
  for (const u of S.units) { u.on = false; u.x = u.y = -1; u.act = false; u.carry = 0; u.by = 0; u.stt = null; u.psn = 0; u.torch = 0; u.esc = 0; u.hp = u.st.hp; u.wound = 0; u.mt = !!cls(u).hs && !(S.indoor && cls(u).mt === 'horse') && !(S.indoor && cls(u).mt === 'fly'); }
  freshen();
  for (const e of c.units) if (!(e[6] && e[6].if && !e[6].if()) && !(e[6] && D.playable.includes(e[6].id) && Uc(e[6].id))) S.units.push(newFoe(e));
}
/* 出撃可能なユニットを既定で配置する */
function autoDeploy() {
  const c = chap(), must = (c.must || []).concat('yuris');
  const r = roster().filter(u => !u.away); for (const u of r) { u.on = false; u.x = u.y = -1; }
  const pick = r.filter(u => must.includes(u.id) || !tired(u)).sort((a, b) => (must.includes(b.id) - must.includes(a.id)) || (b.last || 0) - (a.last || 0));
  pick.slice(0, c.deploy.length).forEach((u, i) => { u.on = true;[u.x, u.y] = c.deploy[i]; });
}
/* 出撃しなかった者の疲労は抜ける */
function commitDeploy() { for (const u of roster()) { if (u.on) u.last = S.ch + 1; else { u.ft = 0; u.last = 0; } } }
function beginPhase(side) {
  S.phase = side; const ev = [];
  for (const u of S.units) if (u.on && u.side === side) {
    u.act = false; if (u.torch) u.torch--;
    if (u.by) { continue; }
    if (u.stt && --u.stt.t < 0) { ev.push({ k: 'wake', uid: u.uid, s: u.stt.k }); u.stt = null; }
    if (u.psn && u.hp > 1) { const v = Math.min(3, u.hp - 1); u.hp -= v; ev.push({ k: 'psn', uid: u.uid, v }); }
    let h = D.terrain[ter(u.x, u.y)].hl || 0; if (hasSk(u, 'renewal')) h += 10;
    if (h && u.hp < u.st.hp) { const v = Math.min(Math.ceil(u.st.hp * h / 100), u.st.hp - u.hp); u.hp += v; ev.push({ k: 'heal', uid: u.uid, v }); }
  }
  return ev;
}
function wakeGroup(u) { if (u.side !== 'e') return; if (['rng', 'wait', 'truce'].includes(u.ai)) u.ai = 'atk'; if (u.grp) for (const o of S.units) if (o.on && o.side === 'e' && o.grp === u.grp && o.ai !== 'hold') o.ai = 'atk'; }
/* 勝敗判定 */
function checkEnd() {
  const o = S.obj, y = S.units.find(u => u.id === 'yuris');
  if (y.hp <= 0 || (y.dead && y.side === 'p')) return 'lose';
  if (chap().judge) { const r = chap().judge(); if (r) return r; }
  if (o.k === 'escape' && y.esc) return 'win';
  if (o.k === 'seize' && S.flags.seized === S.ch) return 'win';
  if (o.k === 'boss' && !S.units.some(u => u.on && u.boss && u.side === 'e' && !u.capd)) return 'win';
  if (o.k === 'defend') {
    if (S.turn > o.t) return 'win';
    if (!S.units.some(u => u.on && u.boss && u.side === 'e' && !u.capd)) return 'win';
    if (o.tile && field('e').some(u => u.x === o.tile[0] && u.y === o.tile[1])) return 'lose';
  }
  return null;
}
/* 章の後始末：捕虜の武具を接収し、部隊を回復 */
function finishChapter() {
  const got = [], ch = S.ch; let left = [], joined = [], late = [];
  for (const u of S.units) if (u.side === 'e' && u.by) { for (const i of u.it) { S.convoy.push(i); got.push(i.id); } if (u.join) joined.push(u.join); }
  if (S.obj.k === 'escape') for (const u of S.units) if (u.side === 'p' && u.on && !u.esc && !u.by && u.id !== 'yuris') { u.away = chap().cell || 1; left.push(u.uid); }
  for (const u of S.units) if (u.carry) u.carry = 0;
  S.units = S.units.filter(u => u.side === 'p');
  for (const id of lateOf(chap())) if (!S.units.some(u => u.id === id)) { S.units.push(newChar(id)); late.push(id); } // 話しかけ損ねた者も、章の終わりに合流
  for (const u of S.units) { u.on = false; u.by = 0; }
  S.turns[ch] = S.turn;
  return { got, left, joined, late };
}

/* ---------- 敵・友軍のAI ---------- */
function evalAttack(u, d, wi, x, y) {
  const ox = u.x, oy = u.y; u.x = x; u.y = y;
  const f = forecast(u, d, wi, false); u.x = ox; u.y = oy;
  const hits = f.a.n, exp = f.a.dmg * f.a.hit / 100 * hits;
  let s = exp * 2;
  if (f.a.dmg * hits >= d.hp) s += 25 * f.a.hit / 100 + (f.a.dmg >= d.hp ? 15 : 0);
  if (d.id === 'yuris') s += 4; if (d.carry) s += 5; if (!f.d) s += 5; else s -= f.d.dmg * f.d.hit / 100 * f.d.n * 0.45;
  if (f.a.dmg === 0) s -= 25;
  const t = D.terrain[ter(x, y)]; if (!isFly(u)) s += t.av / 10 + t.df;
  return s;
}
function bestAttack(u, r) {
  let best = null; const ws = weaponsOf(u); if (!ws.length) return null;
  for (const d of S.units) {
    if (!d.on || d.by || d.safe || !hostile(u, d)) continue;
    if (u.side === 'n' && !seen(d)) continue;
    for (const w of ws) for (let n = it(w).g[0]; n <= it(w).g[1]; n++) for (let dx = -n; dx <= n; dx++) {
      const m = n - Math.abs(dx); for (const dy of m ? [m, -m] : [0]) {
        const x = d.x + dx, y = d.y + dy; if (!inMap(x, y)) continue;
        const t = r.get(key(x, y)); if (!t || !canStop(u, x, y)) continue;
        const s = evalAttack(u, d, w, x, y) - t.c * 0.05; if (!best || s > best.s) best = { s, x, y, d, w };
      }
    }
  }
  return best;
}
function marchTo(u, goals, r) { // 目標へ向かう一手
  const all = reach(u, 300, { ghost: true }); let bg = null;
  for (const g of goals) {
    const cand = g.adj ? DIRS.map(([dx, dy]) => [g.x + dx, g.y + dy]) : [[g.x, g.y]];
    for (const [x, y] of cand) { if (!inMap(x, y)) continue; const n = all.get(key(x, y)); if (n && (!bg || n.c < bg.c)) bg = n; }
  }
  if (!bg) return null;
  let n = bg; while (n) { const t = r.get(key(n.x, n.y)); if (t && canStop(u, n.x, n.y)) return [n.x, n.y]; n = n.p; }
  return null;
}
function aiPlan(u) {
  const plan = { path: [[u.x, u.y]], act: null };
  if (u.stt && u.stt.k === 'sleep') return plan;
  if (u.born === S.turn) return plan; // 現れた番は様子を見る
  if (u.wake && S.turn >= u.wake && !['hold', 'wait'].includes(u.ai)) { u.ai = 'atk'; u.wake = 0; }
  const hold = u.ai === 'hold' || u.ai === 'wait', r = hold ? new Map([[key(u.x, u.y), { x: u.x, y: u.y, c: 0, p: null }]]) : reach(u);
  const go = (x, y) => plan.path = pathTo(r, x, y);
  // 杖
  const tryStaff = () => {
    let b = null;
    for (const i of stavesOf(u)) {
      const w = it(i); if (w.fx === 'warp' || w.fx === 'restore') continue;
      for (const n of r.values()) {
        if (!canStop(u, n.x, n.y)) continue; const ox = u.x, oy = u.y; u.x = n.x; u.y = n.y;
        for (const o of staffTargets(u, i)) { const s = w.foe ? staffHit(u, o) / 3 + plv(o) + (eqw(o) ? 5 : 0) : (o.st.hp - o.hp) - (o.hp > o.st.hp * 0.7 ? 99 : 0); if (s > 0 && (!b || s - n.c * 0.1 > b.s)) b = { s: s - n.c * 0.1, x: n.x, y: n.y, o, i }; }
        u.x = ox; u.y = oy;
      }
    }
    if (b) { go(b.x, b.y); plan.act = { k: 'staff', i: u.it.indexOf(b.i), t: b.o.uid }; return true; }
    return false;
  };
  if (['guard', 'idle', 'truce'].includes(u.ai)) return plan;
  if (u.ai === 'patrol') { const q = u.rt[u.ri % u.rt.length], m = marchTo(u, [{ x: q[0], y: q[1] }], r); if (m) { go(m[0], m[1]); if (m[0] === q[0] && m[1] === q[1]) u.ri = (u.ri + 1) % u.rt.length; } return plan; }
  if (u.ai === 'goto') { // 目的の場所へ急ぐ。道をふさがれたら戦う
    const m = marchTo(u, u.ex.map(([x, y]) => ({ x, y })), r); if (m && (m[0] !== u.x || m[1] !== u.y)) { go(m[0], m[1]); return plan; } if (u.ex.some(([x, y]) => x === u.x && y === u.y)) return plan;
  }
  if (u.ai === 'away') { const m = marchTo(u, u.ex.map(([x, y]) => ({ x, y })), r); if (m) { go(m[0], m[1]); if (u.ex.some(([x, y]) => x === m[0] && y === m[1])) plan.act = { k: 'leave' }; } return plan; }
  if (u.ai === 'flee') {
    const ex = []; S.map.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'E') ex.push({ x, y }); }));
    const m = marchTo(u, ex, r); if (m) { go(m[0], m[1]); if (ter(m[0], m[1]) === 'E') plan.act = { k: 'leave' }; } return plan;
  }
  if (u.ai === 'vill') {
    const vs = []; S.map.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'V') vs.push({ x, y }); }));
    if (vs.length) { const m = marchTo(u, vs, r); if (m) { go(m[0], m[1]); if (ter(m[0], m[1]) === 'V') plan.act = { k: 'raze' }; else { const b = bestAttack(u, r); if (b && b.s > 6) { go(b.x, b.y); plan.act = { k: 'fight', i: u.it.indexOf(b.w), t: b.d.uid }; } } return plan; } }
    u.ai = 'atk';
  }
  if (tryStaff()) return plan;
  if (['rng', 'atk', 'goto'].includes(u.ai) || hold) {
    const b = bestAttack(u, r);
    if (b && b.s > -20) { go(b.x, b.y); plan.act = { k: 'fight', i: u.it.indexOf(b.w), t: b.d.uid }; if (!hold) wakeGroup(u); return plan; }
    if (u.ai === 'atk') {
      if (S.obj.k === 'defend' && S.obj.tile && u.side === 'e' && u.uid % 2) { const m = marchTo(u, [{ x: S.obj.tile[0], y: S.obj.tile[1] }], r); if (m) { go(m[0], m[1]); return plan; } }
      const foes = S.units.filter(o => o.on && !o.by && !o.safe && hostile(o, u)).map(o => ({ x: o.x, y: o.y, adj: 1 }));
      const m = marchTo(u, foes, r); if (m) go(m[0], m[1]);
    }
  }
  return plan;
}

/* ---------- 加入・増援・イベント ---------- */
function joinAt(id, x, y) {
  let u = S.units.find(v => v.id === id && v.side === 'p');
  if (!u) { u = newChar(id); S.units.push(u); }
  if (S.indoor && cls(u).hs) u.mt = false;
  const p = x === undefined ? null : nearFree(u, x, y); if (p) { u.on = true;[u.x, u.y] = p; }
  u.act = false; return u;
}
function nearFree(u, x, y) {
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.abs(dx) + Math.abs(dy) === r && inMap(x + dx, y + dy) && !unitAt(x + dx, y + dy) && stepCost(u, x + dx, y + dy) < 99) return [x + dx, y + dy];
  return null;
}
const talkTargets = u => (chap().talks || []).map((t, i) => ({ t, i })).filter(({ t, i }) => !S.fired['talk' + i] && (!t.if || t.if()) && (t.a === '*' || t.a.includes(u.id)))
  .map(({ t, i }) => ({ t, i, o: around(u).find(o => o.id === t.b && o.side !== 'p') })).filter(q => q.o);
/* 話せば仲間になる相手なら、話しかけられる者（'*' は誰でも）を返す */
const joinTalkers = o => { if (!o || o.side === 'p' || o.by) return null; const l = (chap().talks || []).filter((t, i) => t.join && t.b === o.id && !S.fired['talk' + i]).map(t => t.a); return l.length ? l.includes('*') ? '*' : [...new Set(l.flat())] : null; };
/* この章を終えると仲間にできなくなる相手：地図にいる者と、まだ訪ねていない家 */
const unmet = () => { const late = lateOf(chap()), v = chap().visits || {}; return { who: S.units.filter(o => o.on && joinTalkers(o)), lost: S.units.some(o => o.on && joinTalkers(o) && !late.includes(o.id)) || Object.keys(v).some(k => v[k].join && !S.fired['v' + k] && 'VH'.includes(ter(...k.split(',').map(Number)))) }; };
/* 会話による加入。元の駒を消し、仲間として置き直す */
function recruit(o, t) {
  const { x, y, hp, st } = o, keepHp = hp / st.hp; o.on = false; o.side = 'x';
  const u = joinAt(t.join, x, y); u.x = x; u.y = y; u.hp = Math.max(1, Math.round(u.st.hp * keepHp)); u.act = false;
  if (t.turn) for (const g of S.units) if (g.on && g.grp === t.turn && g.side === 'e') { g.side = 'n'; g.ai = 'atk'; g.stt = null; }
  return u;
}
function spawn(list) {
  const out = []; for (const a of typeof list === 'function' ? list() : list) { const e = newFoe(a), p = nearFree(e, a[2], a[3]); if (!p) continue;[e.x, e.y] = p; S.units.push(e); out.push(e); }
  return out;
}
function dueEvents(side) { return (chap().events || []).map((e, i) => ({ e, i })).filter(({ e, i }) => e.t === S.turn && e.side === side && !S.fired['ev' + i] && (!e.if || e.if())); }

/* ============================================================
 * 章の仕掛け：増援の波・見張りの目・段階
 * hook(point) は状態を進め、画面に見せる出来事の一覧を返す
 *   point … p:自軍の番の始め  act:誰かが動いた後  e:敵の番の始め  eend:敵の番の終わり
 * ============================================================ */
const waves = () => S.wv || (S.wv = { pend: [], n: {}, off: {} });
const waveOn = w => { const v = waves(); return !v.off[w.id] && S.turn >= (w.from || 1) && S.turn <= (w.to || 99) && (v.n[w.id] || 0) < (w.max || 99) && (!w.if || w.if()); };
const alive = tag => S.units.some(u => u.on && !u.by && (u.tag === tag || u.id === tag));
/* 次の敵の番に現れる増援を決める。印の上に味方が立てば塞げる */
function rollWaves() {
  const v = waves(); v.pend = [];
  for (const w of chap().waves || []) if (waveOn(w)) for (const [x, y] of w.at) if (field('e').length + v.pend.length < (w.cap || 40) && !v.pend.some(q => q.x === x && q.y === y) && chance(w.p ?? 100)) v.pend.push({ id: w.id, x, y, k: rnd() % w.list.length });
}
function landWaves(fx) {
  const v = waves(), out = [];
  for (const q of v.pend) {
    const w = chap().waves.find(z => z.id === q.id); if (!w || !waveOn(w)) continue;
    const o = unitAt(q.x, q.y); if (o) { if (o.side !== 'e') { fx.push({ k: 'block', x: q.x, y: q.y, s: w.blockS && !v.off['b' + w.id] ? w.blockS : null }); v.off['b' + w.id] = 1; for (const id of w.blockOff || []) v.off[id] = 1; } continue; }
    const [c, lv, items, opt] = w.list[q.k], e = newFoe([c, lv, q.x, q.y, items, w.ai || 'atk', opt || {}]); S.units.push(e); out.push(e); v.n[w.id] = (v.n[w.id] || 0) + 1; if (w.s && !v.off['s' + w.id]) { v.off['s' + w.id] = 1; fx.push({ k: 'talk', s: w.s }); }
  }
  v.pend = []; if (out.length) fx.unshift({ k: 'spawn', u: out });
}
/* ---- 見張り ---- */
function sightOf(u, x = u.x, y = u.y) {
  const R = chap().stealth.r, out = new Set([key(x, y)]); let q = [[x, y]];
  for (let i = 0; i < R; i++) { const n = []; for (const [a, b] of q) for (const [dx, dy] of DIRS) { const X = a + dx, Y = b + dy; if (inMap(X, Y) && !'#WD'.includes(ter(X, Y)) && !out.has(key(X, Y))) { out.add(key(X, Y)); n.push([X, Y]); } } q = n; }
  return out;
}
const watchers = () => !S.alarm && chap().stealth ? field('e').filter(u => (u.ai === 'guard' || u.ai === 'patrol' || (u.ai === 'idle' && !roomShut(u.x, u.y))) && !(u.stt && u.stt.k === 'sleep')) : [];
const nextPost = u => { if (u.ai !== 'patrol') return [u.x, u.y]; const q = u.rt[u.ri % u.rt.length]; return marchTo(u, [{ x: q[0], y: q[1] }], reach(u)) || [u.x, u.y]; };
function sightSets() { const now = new Set(), nx = new Set(); for (const u of watchers()) { for (const k of sightOf(u)) now.add(k); if (u.ai === 'patrol') for (const k of sightOf(u, ...nextPost(u))) nx.add(k); } return { now, nx }; }
function checkAlarm(point, fx) {
  const c = chap().stealth; if (!c || S.alarm) return; let why = null;
  for (const g of watchers()) { const s = sightOf(g), t = field('p').find(u => s.has(key(u.x, u.y))); if (t) { why = { k: 'seen', g, t }; break; } }
  if (!why && point === 'e') { const g = field('e').find(u => u.hitT); if (g) why = { k: 'hit', g }; else if (S.turn >= c.bell) why = { k: 'bell' }; }
  if (!why) return;
  S.alarm = S.turn; for (const u of field('e')) if (['guard', 'patrol', 'idle'].includes(u.ai)) u.ai = u.boss ? 'hold' : 'atk';
  const open = shutRooms(); for (const [x, y] of c.doors) if (ter(x, y) === 'D') setTer(x, y, '_');
  fx.push({ k: 'alarm', open, why: why.k, x: why.g ? why.g.x : null, y: why.g ? why.g.y : null, s: c.s[why.k] });
}
/* ---- その場で動かす仕掛け（落石・灯籠・橋・門・祭壇など） ---- */
const actDone = id => !!S.fired['a' + id];
const actOn = a => !actDone(a.id) && (!a.if || a.if());
const actHere = u => (chap().acts || []).find(a => a.x === u.x && a.y === u.y && actOn(a));
function runAct(u, a) { const fx = []; S.fired['a' + a.id] = 1; if (a.s) fx.push({ k: 'talk', s: typeof a.s === 'function' ? a.s(u) : a.s }); a.do(u, fx); for (const f of fx) if (f.k === 'talk') f.A = u.id; return fx; }
/* 範囲内の者へ一律の傷。倒れはしない */
function hurtZone(side, zone, v) { const l = []; for (const u of field()) if ((side === 'p') === (u.side !== 'e') && !isFly(u) && zone.some(([x, y]) => u.x === x && u.y === y)) { const w = Math.min(v, u.hp - 1); u.hp -= w; l.push({ uid: u.uid, v: w }); if (u.side === 'e') wakeGroup(u); } return l; }
/* 離脱：担いでいる者もいっしょに抜ける */
function escaped(u) { u.on = false; u.esc = 1; if (u.carry) { const c = U(u.carry); c.esc = 1; if (c.side === 'n' && c.id) { S.flags[c.id] = 1; S.saved++; } } }
function hook(point) {
  const fx = [], c = chap();
  if (point === 'e') { checkAlarm(point, fx); landWaves(fx); }
  if (point === 'eend') checkAlarm(point, fx);
  if (c.hook) c.hook(point, fx);
  if (point === 'p') rollWaves();
  for (const w of c.waves || []) if (w.src && !waves().off['m' + w.src] && (waves().n[w.id] || waves().off['b' + w.id]) && !alive(w.src)) { waves().off['m' + w.src] = 1; if (w.srcS) fx.push({ k: 'toast', s: w.srcS }); }
  return fx;
}
