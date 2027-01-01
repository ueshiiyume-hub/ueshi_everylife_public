'use strict';
/* ============================================================
 * 窓・一覧・会話などのUI
 * ============================================================ */
const never = () => new Promise(() => {});
const IC = {
  sword: '<path d="M19 2h3v3L10 17l-3-3z" fill="#e2e8ee"/><path d="M5 12l7 7-2 1-2-2-4 4-2-2 4-4-2-2z" fill="#d9a94e"/>', lance: '<path d="M22 2l-2 8-6-6z" fill="#e2e8ee"/><path d="M15 7l2 2L4 22l-2-2z" fill="#b8824e"/>', axe: '<path d="M12 5l2 2L5 22l-2-2z" fill="#b8824e"/><path d="M10 2c6-1 12 4 11 12-3 0-5-1-7-3l-4-4c-1-2-1-3 0-5z" fill="#d5dce2"/>', bow: '<path d="M6 2c12 1 15 8 16 16l-2 1C19 11 15 5 6 4z" fill="#b8824e"/><path d="M6 3l15 15" stroke="#eee" stroke-width="1"/><path d="M3 21L17 7l1 1L4 22z" fill="#e2e8ee"/>',
  fire: '<path d="M4 3h14l3 3v15H4z" fill="#a8402e"/><path d="M12 7c4 4 4 5 3 8-1 3-6 3-7 0-1-2 1-3 1-5 2 1 3-1 3-3z" fill="#ffc060"/>', light: '<path d="M4 3h14l3 3v15H4z" fill="#c9a94e"/><path d="M12 6l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#fffbe0"/>', dark: '<path d="M4 3h14l3 3v15H4z" fill="#53397f"/><circle cx="12" cy="12" r="5" fill="#d0a0f0"/><circle cx="14" cy="11" r="4" fill="#53397f"/>', staff: '<path d="M4 22l-2-2L14 8l2 2z" fill="#c49a5a"/><circle cx="17" cy="7" r="5" fill="#d9a94e"/><circle cx="17" cy="7" r="2.6" fill="#7fe8d8"/>',
  heal: '<path d="M9 2h6v5l4 5v10H5V12l4-5z" fill="#b8d8d0"/><path d="M6 13h12v8H6z" fill="#d8503e"/><path d="M9 2h6v2H9z" fill="#a87848"/>', key: '<circle cx="7" cy="7" r="5" fill="#e0b850"/><circle cx="7" cy="7" r="2" fill="#17352f"/><path d="M10 9l11 11-2 2-3-3-2 2-2-2 2-2L8 11z" fill="#e0b850"/>', ring: '<circle cx="12" cy="14" r="8" fill="#e0b850"/><circle cx="12" cy="14" r="5" fill="#17352f"/><path d="M8 2h8l2 3-6 5-6-5z" fill="#6fc0e8"/>', book: '<path d="M3 4h16l2 2v15H3z" fill="#2f5a9c"/><path d="M12 6l1.6 4 4.4.4-3.400 2.800 1.100 4.300L12 15.200 8.300 17.500l1.100-4.300L6 10.400l4.400-.4z" fill="#ffe08a"/>', torch: '<path d="M10 11h4l-1 12h-2z" fill="#a87848"/><path d="M12 1c5 5 5 9 0 11-5-2-5-6 0-11z" fill="#ff9a3c"/><path d="M12 5c2 3 2 5 0 6-2-1-2-3 0-6z" fill="#fff0a0"/>', crest: '<path d="M7 2h10l-2 8H9z" fill="#b8432f"/><circle cx="12" cy="15" r="7" fill="#e0b850"/><circle cx="12" cy="15" r="4" fill="#fff0b8"/>',
};
const iconOf = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[d.t] || IC[{ heal: 'heal', cure: 'heal', fat: 'heal', torch: 'torch', door: 'key', chest: 'key', pick: 'key', promo: 'crest', st: 'ring' }[d.fx]] || IC.book}</svg>`;
const itemDesc = d => d.k === 'w' ? `威力${d.m} 命中${d.h}${d.c ? ` 必殺${d.c}` : ''} 重さ${d.w} 射程${d.g[0] === d.g[1] ? d.g[0] : d.g[0] + '～' + d.g[1]}（${D.WTYPE[d.t]}${d.prf ? '' : D.RANK[d.r]}）${d.d ? '　' + d.d : ''}` : d.d;
const itemRow = (i, u, o = {}) => { const d = it(i), use = !u || !['w', 's'].includes(d.k) || canUse(u, i); return `<${o.div ? 'div' : 'button'} class="irow${use ? '' : ' no'}${o.on ? ' on' : ''}" data-i="${o.k ?? ''}"${o.dis ? ' disabled' : ''}>${iconOf(d)}<span>${o.eq ? '<b class="gold">装</b> ' : ''}${d.n}<small>${o.sm ? (d.k === 'w' ? `威力${d.m} 命中${d.h}` : d.d) : itemDesc(d)}</small></span><span>${o.r ?? (d.u ? `${i.u}<small>/${d.u}</small>` : '')}</span></${o.div ? 'div' : 'button'}>`; };
/* ---------- モーダル ---------- */
/* 窓は「題（.wh）・中身（.wb）・ボタン（.acts）」の三つ。動くのは中身だけなので、題とボタンはいつも見える */
const win = (h, body, acts, side = '') => `<div class="wh"><h2>${h}</h2>${side}</div><div class="wb">${body}</div><div class="acts">${acts}</div>`;
const xBtn = (l = '閉じる') => `<button class="btn" data-esc data-x>${l}</button>`;
function modal(html, o = {}) {
  const l = document.createElement('div'); l.className = 'ly'; l.innerHTML = `<div class="w${o.c ? ' ' + o.c : ''}" style="--mw:${o.mw || 720}px" role="dialog" aria-modal="true">${html}</div>`; $('modal').hidden = false; $('modal').append(l); const w = l.firstChild;
  const more = () => { const b = w.querySelector('.wb'); w.classList.toggle('more', !!b && b.scrollHeight - b.scrollTop - b.clientHeight > 6); }; // 続きがあるときは下の端をぼかして知らせる
  l.addEventListener('scroll', more, true); const ob = new ResizeObserver(more); ob.observe(w); new MutationObserver(() => { more(); strip(w); }).observe(w, { childList: true }); more();
  return { l, w, close() { ob.disconnect(); l.remove(); if (!$('modal').children.length) $('modal').hidden = true; } };
}
/* 横に並ぶ名前の札は、選ばれている札が見える所まで送る */
const strip = root => root.querySelectorAll('.strip').forEach(q => { const h = q.querySelector('.hot'); if (h) q.scrollLeft = h.offsetLeft - (q.clientWidth - h.offsetWidth) / 2; });
/* 問いの窓。選ぶものが多いとき（o.menu）は縦の一覧にし、最後の一つだけを下のボタンにする */
function ask(html, btns = ['はい', 'いいえ'], o = {}) {
  return new Promise(r => {
    const n = btns.length, t = html.match(/^<h2>(.*?)<\/h2>/), body = t ? html.slice(t[0].length) : html, last = n > 1 || /^(閉じる|戻る)$/.test(btns[0]), end = n - 1;
    const b = (l, i) => `<button class="btn${!o.menu && i === (o.hot ?? 0) && !(last && n === 1) ? ' hot' : ''}" data-b="${i}"${i === end ? ' data-esc' : ''}>${l}</button>`;
    const list = o.menu ? `<div class="mlist">${btns.slice(0, end).map((l, i) => `<button class="mi" data-b="${i}"><span>${l}</span>${o.menu[i] ? `<small>${o.menu[i]}</small>` : ''}</button>`).join('')}</div>` : '';
    const m = modal(`${t ? `<div class="wh">${t[0]}</div>` : ''}${body || list ? `<div class="wb">${body}${list}</div>` : ''}<div class="acts">${o.menu ? b(btns[end], end) : btns.map(b).join('')}</div>`, { mw: o.mw || 460 });
    m.l.onclick = e => { const q = e.target === m.l && last ? end : +(e.target.closest('[data-b]')?.dataset.b ?? -1); if (q < 0) return; Snd.se(q === end && last ? 'no' : 'ok'); m.close(); r(q); };
    const f = m.w.querySelector(o.menu ? '.mi' : '.acts button'); if (f) f.focus({ preventScroll: true });
  });
}
async function toast(html, ms = 1100) { const t = $('toast'); t.innerHTML = html; t.hidden = false; await sleep(ms); t.hidden = true; }
async function banner(text, sub, col) { const b = $('banner'); b.style.setProperty('--c', col); b.innerHTML = `${text}${sub ? `<small>${sub}</small>` : ''}`; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; await sleep(1100); b.hidden = true; }
async function fade(on) { $('fade').classList.toggle('on', on); await new Promise(r => { const s = session; setTimeout(() => { if (s === session) r(); }, 370); }); }
const tipOn = (h, btn, hot, ev) => { $('tip').classList.toggle('hot', !!hot); $('tip').classList.remove('place'); $('info').classList.remove('R'); $('tip').innerHTML = `<span>${h}</span>` + (btn ? `<button class="btn" data-esc id="tipB">${btn}</button>` : ''); $('tip').hidden = false; if (btn) $('tipB').onclick = () => emit({ t: ev || 'cancel' }); };
const tipOff = () => { $('tip').hidden = true; };
/* ---------- 行動メニュー ---------- */
function cmdMenu(items, u, title) { // items:[{l,v,s,dis}]
  return new Promise(r => {
    const c = $('cmd'); c.innerHTML = (title ? `<h3>${title}</h3>` : '') + items.map((x, i) => `<button data-k="${i}"${x.dis ? ' disabled' : ''}>${x.l}${x.s ? `<small>${x.s}</small>` : ''}</button>`).join('') + `<button data-k="-1" data-esc class="dim">戻る</button>`; c.hidden = false;
    const W = innerWidth, H = innerHeight, cw = c.offsetWidth, ch = c.offsetHeight; let x, y; if (u && u.x >= 0 && V.on) { const sx = (u.x * ts() - V.x) / V.dpr, sy = (u.y * ts() - V.y) / V.dpr, T = ts() / V.dpr; x = sx + T + 14; if (x + cw > W - 8) x = sx - cw - 14; if (x < 8) x = W - cw - 8; y = clamp(sy - 20, 66, H - ch - 10); } else { x = W - cw - 10; y = 66; } y = Math.max(8, Math.min(y, H - ch - 8)); c.style.left = x + 'px'; c.style.top = y + 'px';
    const fin = v => { c.hidden = true; c.onclick = null; c.oncancel_ = null; r(v); }; c.oncancel_ = () => { Snd.se('no'); fin(null); };
    c.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const k = +b.dataset.k; if (k < 0) { Snd.se('no'); fin(null); } else { Snd.se('ok'); fin(items[k].v); } }; const f = c.querySelector('button:not(:disabled)'); if (f && matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true });
    // 余白タップで戻る
    waitInput().then(ev => { if (!c.hidden && c.onclick) { if (ev.t === 'cancel' || ev.t === 'tap') c.oncancel_(); } });
  });
}
/* ---------- 情報窓 ---------- */
const drawTo = (el, src) => { const g = el.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, el.width, el.height); if (src) g.drawImage(src, 0, 0, el.width, el.height); };
const faceOf = u => u.id && D.chars[u.id] ? portrait(u.id) : null;
function paintUnit(el, u) { const f = faceOf(u); if (f) { el.width = el.height = 96; drawTo(el, f); } else { el.width = el.height = 44; const g = el.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(mapSprite(u, 0), 2, 0); } }
const barH = (v, m, c = '') => `<div class="bar ${c} ${c || v / m > 0.25 ? '' : 'lo'}"><i style="width:${clamp(v / m * 100, 0, 100)}%"></i></div>`;
const talkerNames = u => { const l = joinTalkers(u); return l === '*' ? '誰でも' : l.map(k => D.chars[k].n).join('、'); };
function showInfo() {
  const b = $('info'); if (!V.on || !S || !S.map || !inMap(V.cur.x, V.cur.y) || S.hideInfo || !$('fc').hidden) { b.hidden = true; return; }
  const { x, y } = V.cur, ac = (chap().acts || []).find(a => a.x === x && a.y === y), T = D.terrain[ter(x, y)]; let u = unitAt(x, y); if (u && !seen(u)) u = null; const w = u && eqw(u);
  if (roomShut(x, y)) b.innerHTML = '<div class="t"><span>中の見えない部屋</span></div><div class="t"><span class="dim">扉を開けると分かる</span></div>'; else b.innerHTML = (u ? `<div class="u"><canvas id="inC"></canvas><div><div class="${u.side === 'e' ? 'red' : u.side === 'n' ? 'green' : 'blue'}">${u.n}</div><div style="font-size:14px">${cls(u).n}　Lv${u.lv}</div>${barH(u.hp, u.st.hp)}<div style="font-size:14px">HP ${u.hp}/${u.st.hp}</div></div></div><div class="t"><span>${w ? it(w).n : stavesOf(u)[0] ? it(stavesOf(u)[0]).n : '武器なし'}</span><button class="btn" id="inB">詳細</button></div>${joinTalkers(u) ? `<div class="t"><span class="blue">話せる：${talkerNames(u)}</span></div>` : ''}` : '') + `<div class="t"><span>${T.n}</span><span>回避${T.av >= 0 ? '+' : ''}${T.av}　守備+${T.df}${T.hl ? `　回復${T.hl}%` : ''}</span></div>` + (ac ? `<div class="t"><span class="gold">仕掛け：${ac.n}</span><span>${actDone(ac.id) ? '済み' : actOn(ac) ? '' : '今は使えない'}</span></div>` : '');
  b.hidden = false; if (u) { paintUnit($('inC'), u); $('inB').onclick = () => status(u, S.units.filter(o => o.on && !o.by && o.side === u.side && seen(o))); }
  /* 選んだ升を隠すなら反対側へ寄せる。どちらでも隠れる狭い画面では、地図のほうを持ち上げる */
  const a = $('app').getBoundingClientRect(), T1 = ts() / V.dpr, sx = (x * ts() - V.x) / V.dpr, sy = (y * ts() - V.y) / V.dpr, over = () => { const r = b.getBoundingClientRect(), l = r.left - a.left, t = r.top - a.top; return sx + T1 > l - 4 && sx < l + r.width + 4 && sy + T1 > t - 4 ? sy + T1 - t + 6 : 0; }, side = r => { b.style.left = r ? 'auto' : ''; b.style.right = r ? 'calc(8px + var(--sar))' : ''; };
  side(0); if (over()) { side(1); const d = over(); if (d) { side(0); if (!drag) { let k0 = 0; tween(CALM ? 1 : 160, k => { V.y += d * V.dpr * (k - k0); k0 = k; }); } } }
}
/* ---------- 会話 ---------- */
function talk(script, o = {}) {
  return new Promise(res => {
    const A = o.A, lines = script.split('\n').filter(Boolean).map(l => { const i = l.indexOf('|'); return i < 0 ? { c: l } : { s: l.slice(0, i) === '@A' ? A : l.slice(0, i), t: l.slice(i + 1) }; });
    if (o.bg) { backdrop($('sbg'), o.bg); $('story').hidden = false; }
    const box = $('talk'); box.hidden = false; box.classList.toggle('dimmed', !!o.bg); $('info').hidden = true; const tl = $('tl'), tr = $('tr'); let L = null, R = null, n = -1, typing = null, hold = 0, full = '', live = true; const st = stageTalk(o.bg); const ses = session; tl.style.visibility = tr.style.visibility = 'hidden';
    const put = (el, id, flip) => { el.style.visibility = id ? '' : 'hidden'; if (id) { drawTo(el, portrait(id)); el.style.transform = flip ? 'scaleX(-1)' : ''; } };
    const end = () => { if (!live) return; live = false; clearInterval(typing); clearTimeout(hold); box.classList.remove('hush'); st.end(); box.hidden = true; box.onclick = null; if (o.bg && !o.keep) $('story').hidden = true; if (ses === session) res(); };
    const next = () => {
      if (typing) { clearInterval(typing); typing = null; $('ttext').textContent = full; return; } if (hold) { clearTimeout(hold); hold = 0; sceneOff(); } box.classList.remove('hush'); if (++n >= lines.length) return end(); const q = lines[n];
      if (q.c) { const w = st.cue(q.c); if (w) { box.classList.add('hush'); hold = setTimeout(() => { hold = 0; if (live && ses === session) next(); }, w / OPT.spd); return; } return next(); }
      const nar = q.s === '*'; $('tbox').classList.toggle('nar', nar); full = q.t; $('tname').textContent = nar ? '' : D.chars[q.s].n;
      if (!nar) { if (q.s !== L && q.s !== R) { if (!L) L = q.s; else if (!R) R = q.s; else { const last = lines.slice(0, n).reverse().find(z => z.s && z.s !== '*' && z.s !== q.s); if (last && last.s === L) R = q.s; else L = q.s; } } put(tl, L, false); put(tr, R, true); tl.classList.toggle('off', L !== q.s); tr.classList.toggle('off', R !== q.s); } else { tl.classList.add('off'); tr.classList.add('off'); }
      let i = 0; const el = $('ttext'); el.textContent = ''; typing = setInterval(() => { i += 2; el.textContent = full.slice(0, i); if (i % 6 === 0 && !nar) Snd.se('xp'); if (i >= full.length) { clearInterval(typing); typing = null; } }, 32);
    };
    box.onclick = e => { Snd.init(); if (e.target.id === 'tskip') { Snd.se('ok'); end(); } else next(); }; next();
  });
}
/* ---------- 戦闘予測 ---------- */
function forecastUI(u, ws, targetsOf, cap, pre) { // -> {w,t} | null
  return new Promise(res => {
    let w = ws[0], ts_ = targetsOf(w), t = pre && ts_.includes(pre) ? pre : ts_[0]; if (pre && !ts_.includes(pre)) { const q = ws.find(x => targetsOf(x).includes(pre)); if (q) { w = q; ts_ = targetsOf(w); t = pre; } }
    const el = $('fc'); let live = true;
    const fin = v => { if (!live) return; live = false; el.hidden = true; V.tgt = null; tipOff(); res(v); };
    const render = () => {
      ts_ = targetsOf(w); if (!ts_.includes(t)) t = ts_[0]; V.tgt = { all: ts_, cur: t }; V.cur = { x: t.x, y: t.y }; const f = forecast(u, t, w, cap), c = (v, o, up) => v; const tri = (n) => n > 0 ? '<span class="up">▲</span>' : n < 0 ? '<span class="dn">▼</span>' : ''; const y = f.d, x = f.a;
      const rowv = (k, a, b) => `<span class="v">${a}</span><span class="k">${k}</span><span class="v">${b}</span>`;
      el.innerHTML = `${ws.length > 1 ? `<div class="ws">${ws.map((q, i) => `<button data-w="${i}" class="${q === w ? 'on' : ''}">${it(q).n}<span class="dim"> ${q.u}</span></button>`).join('')}</div>` : ''}
      <div class="r"><div class="nm"><canvas id="fa"></canvas><div><div class="blue">${u.n}</div><small>${it(w).n}${tri(x.tr)}</small></div></div><span class="${cap ? 'gold' : 'dim'}">${cap ? '捕獲' : '戦闘'}</span><div class="nm"><canvas id="fb"></canvas><div><div class="red">${t.n}</div><small>${eqw(t) ? it(eqw(t)).n + tri(-x.tr) : '武器なし'}</small></div></div>
      ${f.instant ? `<span></span><span class="gold" style="grid-column:1/-1">相手は戦えない。戦わずに捕らえられる！</span>` : rowv('ＨＰ', u.hp, t.hp) + rowv('威力', `${x.eff ? '<span class="up">' : ''}${x.dmg}${x.eff ? '</span>' : ''}${x.n > 1 ? `<small class="gold"> ×${x.n}</small>` : ''}`, y ? `${y.dmg}${y.n > 1 ? `<small class="gold"> ×${y.n}</small>` : ''}` : '―') + rowv('命中', x.hit, y ? y.hit : '―') + rowv('必殺', x.crit + (x.dbl && x.crit2 > x.crit ? `<small class="gold"> 追${x.crit2}</small>` : ''), y ? y.crit : '―')}${joinTalkers(t) ? `<span class="blue" style="grid-column:1/-1">話せば仲間になりそう：${talkerNames(t)}</span>` : ''}</div>
      <div class="bt"><button class="btn" data-esc data-a="x">戻る</button><button class="btn" data-a="n"${ts_.length < 2 ? ' disabled' : ''}>次の敵</button><button class="btn hot" data-a="ok">${cap ? '捕獲する' : '攻撃する'}</button></div>`; el.hidden = false; $('info').hidden = true; paintUnit($('fa'), u); paintUnit($('fb'), t);
      const sy = (t.y * ts() - V.y) / V.dpr; if (sy > innerHeight - el.offsetHeight - 60) { V.y += (sy - (innerHeight - el.offsetHeight - 110)) * V.dpr; }
    };
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.w) { w = ws[+b.dataset.w]; Snd.se('cur'); render(); } else if (b.dataset.a === 'ok') { Snd.se('ok'); clampCam(); fin({ w, t }); } else if (b.dataset.a === 'n') { t = ts_[(ts_.indexOf(t) + 1) % ts_.length]; Snd.se('cur'); render(); } else { Snd.se('no'); clampCam(); fin(null); } };
    const listen = () => waitInput().then(ev => { if (!live) return; if (ev.t === 'cancel') { Snd.se('no'); fin(null); return; } if (ev.t === 'tap') { const o = unitAt(ev.x, ev.y); if (o && o === t) { Snd.se('ok'); fin({ w, t }); return; } if (o && ts_.includes(o)) { t = o; Snd.se('cur'); render(); } } listen(); }); render(); listen(); const ok = el.querySelector('[data-a=ok]'); if (matchMedia('(hover:hover)').matches) ok.focus({ preventScroll: true });
  });
}
/* 味方・マスの選択 */
async function pickUnit(list, msg) { V.tgt = { all: list, cur: list[0] }; if (list.length) setCur(list[0].x, list[0].y, true); tipOn(msg, '戻る'); while (true) { const ev = await waitInput((x, y) => { const o = unitAt(x, y); if (list.includes(o)) V.tgt.cur = o; }); if (ev.t === 'cancel') { Snd.se('no'); V.tgt = null; tipOff(); return null; } if (ev.t === 'tap') { const o = unitAt(ev.x, ev.y); if (list.includes(o)) { Snd.se('ok'); V.tgt = null; tipOff(); return o; } } } }
async function pickTile(list, msg) { V.tiles = new Set(list.map(([x, y]) => key(x, y))); const mv = V.move, at = V.atk; V.move = V.atk = null; tipOn(msg, '戻る'); while (true) { const ev = await waitInput(); const done = v => { V.tiles = null; V.move = mv; V.atk = at; tipOff(); return v; }; if (ev.t === 'cancel') { Snd.se('no'); return done(null); } if (ev.t === 'tap' && V.tiles.has(key(ev.x, ev.y))) { Snd.se('ok'); return done([ev.x, ev.y]); } } }
/* ---------- ステータス ---------- */
let stTab = 'a'; // 見ている面。人を替えても、開き直しても同じ面を見せる
function status(u, list) {
  if (!list || !list.includes(u)) list = [u]; const m = modal('', { mw: 1040, c: 'st' }), many = list.length > 1;
  const render = () => {
    const e = est(u), w = eqw(u), c = u.id && D.chars[u.id], mine = u.side === 'p', nm = k => D.chars[k].n;
    const sup = c && c.sup && mine ? Object.entries(c.sup).filter(([k]) => S.units.some(o => o.id === k && o.side === 'p')) : [], pl = mine && u.id ? PAIRS.filter(p => (p.a === u.id || p.b === u.id) && pairHere(p) && pairState(p)) : [], cap = u.carry ? U(u.carry) : null;
    const tile = (l, v) => `<div><span>${l}</span><b>${v}</b></div>`, star = n => n ? '★'.repeat(n) : '―';
    const people = `${sup.length ? `<h3>支援 <small>3マス以内にいると命中・回避が上がる</small></h3><div>${sup.map(([k, v]) => `<span class="tag">${nm(k)} +${v}</span>`).join('')}</div>` : ''}${pl.length ? `<h3>二人の語らい</h3><div class="plist">${pl.map(p => `<span>${nm(p.a === u.id ? p.b : p.a)}</span><small>${pairState(p)}</small>`).join('')}</div>` : ''}${c && c.bio ? `<h3>人物</h3><p>${c.bio}</p>` : ''}`;
    const tabs = [['a', '能力'], ['b', `持ち物 <small>${u.it.length}</small>`], ...(people ? [['c', 'つながり']] : [])], at = tabs.some(([k]) => k === stTab) ? stTab : 'a'; m.w.dataset.at = at;
    m.w.innerHTML = `<div class="sthead"><canvas id="stC"></canvas><div><h2 class="${mine ? '' : 'red'}">${u.n}</h2><div class="stcl"><span>${cls(u).n}</span><span>Lv ${u.lv}</span>${mine ? `<span class="dim">経験値 ${u.xp}</span>` : ''}</div>
      <div class="stb"><span>HP</span>${barH(u.hp, u.st.hp)}<b>${u.hp}<small>/${u.st.hp}</small></b>${mine && weary() && u.id !== 'yuris' ? `<span>疲労</span>${barH(u.ft, u.st.hp, tired(u) ? 'lo' : 'sp')}<b class="${tired(u) ? 'red' : ''}">${u.ft}<small>/${u.st.hp}</small></b>` : ''}</div>
      ${tired(u) && mine ? '<div class="red stn">疲れ切っている。一度休むまで、人が足りないときしか出撃できない</div>' : ''}${u.stt ? `<div class="red stn">${u.stt.k === 'sleep' ? '眠り' : '沈黙'}（あと${u.stt.t + 1}ターン）</div>` : ''}${u.psn ? '<div class="red stn">毒</div>' : ''}${cap ? `<div class="gold stn">${cap.side === 'e' ? '捕虜' : '担いでいる'}：${cap.n}（能力半減）</div>` : ''}</div></div>
    <div class="sttab" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${k === at}" data-tab="${k}" class="${k === at ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="wb"><section data-p="a"><div class="cbt">${w ? tile('攻撃', (D.MAGIC[it(w).t] || it(w).mg ? e.mag : e.str) + it(w).m) + tile('命中', it(w).h + e.skl * 2 + e.lck) + tile('必殺', it(w).c + e.skl) : ''}${tile('攻撃速度', asOf(u, w))}${tile('回避', asOf(u, w) * 2 + e.lck)}</div>
      <div class="stats">${[...['str', 'mag', 'skl', 'spd', 'lck', 'def', 'bld'].map(k => [D.SNAME[k], e[k], u.st[k]]), ['移動', mvOf(u), mvOf(u)]].map(([l, v, z]) => `<div><span>${l}</span><b class="${v > z ? 'green' : v < z ? 'red' : ''}">${v}</b>${barH(v, 20, 'sp')}</div>`).join('')}</div>
      <div class="stx">${w ? `<span>装備 <b>${it(w).n}</b></span>` : ''}<span>追撃必殺 <b>×${u.pcc}</b></span><span>指揮 <b class="gold">${star(u.ld)}</b></span><span>再行動 <b class="gold">${star(u.ms)}</b></span></div>
      <div class="stw">${wtypes(u).map(t => `<span class="tag">${D.WTYPE[t]} <b class="gold">${D.RANK[u.wr[t] ?? 0]}</b></span>`).join('')}</div>
      <div class="sk">${unitSkills(u).map(k => `<div><span class="gold">${D.skills[k].n}</span><small>${D.skills[k].d}</small></div>`).join('') || '<span class="dim">スキルなし</span>'}</div></section>
    <section data-p="b"><h3 class="wide">持ち物</h3><div class="list">${u.it.map(i => itemRow(i, u, { div: 1, eq: i === w })).join('') || '<span class="dim">持ち物はない</span>'}</div></section>${people ? `<section data-p="c">${people}</section>` : ''}</div>
    <div class="acts">${many ? `<span class="nav"><button class="btn" data-s="-1" aria-label="前の人">◀</button><small>${list.indexOf(u) + 1} / ${list.length}</small><button class="btn" data-s="1" aria-label="次の人">▶</button></span>` : ''}<button class="btn" data-esc data-s="0">閉じる</button></div>`; paintUnit($('stC'), u);
  };
  const go = d => { if (!many) return; u = list[(list.indexOf(u) + d + list.length) % list.length]; Snd.se('cur'); render(); };
  return new Promise(r => {
    let t0 = null; m.l.addEventListener('touchstart', e => { t0 = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true }); // 横にはらうと、前後の人へ
    m.l.addEventListener('touchend', e => { if (!t0) return; const q = e.changedTouches[0], dx = q.clientX - t0.clientX, dy = q.clientY - t0.clientY; t0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) go(dx < 0 ? 1 : -1); }, { passive: true });
    m.l.onclick = e => { const b = e.target.closest('[data-s]'), t = e.target.closest('[data-tab]'); if (t) { stTab = t.dataset.tab; Snd.se('cur'); render(); return; } if (e.target === m.l || (b && b.dataset.s === '0')) { Snd.se('no'); m.close(); r(); return; } if (b) { const d = b.dataset.s; go(+d); m.w.querySelector(`[data-s="${d}"]`)?.focus({ preventScroll: true }); } }; render();
  });
}
/* 一人ぶんの行。o.inf を付けると、右端に能力を見るボタンが付く */
const uRow = (u, right, o = {}) => { const r = `<button class="row${o.on ? ' on' : ''}${o.off ? ' off' : ''}" data-u="${u.uid}"${o.dis ? ' disabled' : ''}><canvas data-c="${u.uid}" width="40" height="44"></canvas><span class="n"><span>${u.n}</span><small>${cls(u).n} Lv${u.lv}</small></span><span class="x">${u.id === 'yuris' || !weary() ? '' : `<small>疲労 <span class="${tired(u) ? 'red' : ''}">${u.ft}/${u.st.hp}</span></small>${barH(u.ft, u.st.hp, tired(u) ? 'lo' : 'sp')}`}</span><span class="z">${right || ''}</span></button>`; return o.inf ? `<div class="urow">${r}<button class="btn inf" data-inf="${u.uid}" aria-label="${u.n}の能力">能力</button></div>` : r; };
let paintRows = root => root.querySelectorAll('canvas[data-c]').forEach(c => { const u = U(+c.dataset.c); const x = c.getContext('2d'); x.drawImage(mapSprite(u, 0), 0, 0); });
async function unitList() { const l = roster(); return new Promise(r => { const m = modal(win('部隊一覧', `<div class="list two">${l.map(u => uRow(u, u.on ? '<span class="blue">出撃</span>' : u.away ? '<span class="red">虜囚</span>' : '<span class="dim">待機</span>')).join('')}</div>`, xBtn(), '<small class="dim">押すと能力を見られます</small>'), { mw: 900 }); paintRows(m.w); m.l.onclick = e => { const q = e.target.closest('[data-u]'); if (q) status(U(+q.dataset.u), l); else if (e.target === m.l || e.target.closest('[data-x]')) { Snd.se('no'); m.close(); r(); } }; }); }
/* ---------- 持ち物 ---------- */
function itemsUI(u) { // -> 'acted' | 'free' | null
  return new Promise(r => {
    let ch = false; const m = modal('', { mw: 560 }); const fin = v => { m.close(); r(v); };
    const render = () => { const w = eqw(u); m.w.innerHTML = win(`${u.n}の持ち物`, `<div class="list">${u.it.map((i, k) => itemRow(i, u, { k, eq: i === w })).join('') || '<span class="dim">何も持っていない</span>'}</div>`, xBtn(), `<small class="dim">${u.it.length} / ${MAXITEM}</small>`); };
    m.l.onclick = async e => {
      if (e.target === m.l || e.target.closest('[data-x]')) { Snd.se('no'); fin(ch ? 'free' : null); return; } const b = e.target.closest('[data-i]'); if (!b) return; const i = u.it[+b.dataset.i], d = it(i), o = []; Snd.se('cur');
      if (d.k === 'w' && canUse(u, i) && i !== eqw(u)) o.push('装備する'); if (d.k === 'i' && canUseItem(u, i)) o.push('使う'); o.push('捨てる', '戻る'); const q = o[await ask(`<h2>${d.n}</h2><p>${itemDesc(d)}</p>`, o, { hot: o[0] === '捨てる' ? 9 : 0 })];
      if (q === '装備する') { u.it = [i, ...u.it.filter(z => z !== i)]; ch = true; render(); } else if (q === '捨てる') { if (await ask(`<p>${d.n}を捨てます。よろしいですか？</p>`, ['捨てる', 'やめる'], { hot: 1 }) === 0) { u.it = u.it.filter(z => z !== i); ch = true; render(); } } else if (q === '使う') { m.close(); await useItemUI(u, i); r('acted'); }
    }; render();
  });
}
async function useItemUI(u, i) {
  const n = it(i).n, r = useItem(u, i), at = V.on && u.x >= 0;
  if (r.fx === 'heal') { Snd.se('heal'); if (at) { sparkle(u.x, u.y, '#a0f0c8'); popText(u.x, u.y, '+' + r.v, '#a0f0b8'); await sleep(600); } else await toast(`${u.n}のHPが${r.v}回復した`); }
  else if (r.fx === 'promo') await promoUI(u, r.promo); else if (r.fx === 'st') { Snd.jingle('item'); await toast(`${u.n}の${D.SNAME[r.st]}が <span class="gold">${r.v}</span> 上がった！`, 1500); }
  else { Snd.se('heal'); await toast(`${u.n}は${n}を使った${{ cure: '<br>毒が消えた', fat: '<br>疲労がすっかり抜けた', torch: '<br>あたりが明るくなった' }[r.fx] || ''}`); }
}
function tradeUI(a, b, captive) {
  return new Promise(r => {
    let ch = false; const m = modal('', { mw: 860 }); const render = () => { m.w.innerHTML = win(captive ? '捕虜から奪う' : '交換', `<div class="trade">${[a, b].map((u, s) => `<div><h3 class="${u.side === 'e' ? 'red' : 'blue'}">${u.n} <small class="dim">${u.it.length}/${MAXITEM}</small></h3><div class="list">${u.it.map((i, k) => itemRow(i, u, { k: s + ':' + k, eq: i === eqw(u), sm: 1, dis: captive && !s })).join('') || '<span class="dim">なし</span>'}</div></div>`).join('')}</div>`, xBtn(), `<small class="dim">${captive ? '捕虜の品を押すと、こちらに移ります' : '押した品を、相手に渡します'}</small>`); };
    m.l.onclick = e => { if (e.target === m.l || e.target.closest('[data-x]')) { Snd.se('no'); m.close(); r(ch); return; } const q = e.target.closest('[data-i]'); if (!q) return; const [s, k] = q.dataset.i.split(':').map(Number), f = s ? b : a, t = s ? a : b; if (captive && !s) return; if (t.it.length >= MAXITEM) { Snd.se('no'); toast(`${t.n}はこれ以上持てない`, 800); return; } Snd.se('ok'); t.it.push(f.it.splice(k, 1)[0]); ch = true; render(); }; render();
  });
}
/* ---------- 店 ---------- */
/* 店の中身。野営の画面にも、戦場の窓にも置ける。品を押すと、今の武器との違いと「買う」が出る */
function shopView(list, buyer, redraw) {
  let tab = 'buy', to = buyer || null, sel = -1, sells = []; const units = () => roster().filter(u => !u.away);
  const df = (l, v, up) => v ? `<span>${l} <b class="${(v > 0) === up ? 'up' : 'dn'}">${v > 0 ? '+' : ''}${v}</b></span>` : '';
  const cmp = d => { if (!to) return '<span class="dim">輸送隊に入ります。野営の「持ち物」で渡せます</span>'; const out = []; if (to.it.length >= MAXITEM) out.push(`<span class="red">${to.n}は持ちきれないので、輸送隊に入ります</span>`); if (['w', 's'].includes(d.k) && !canUse(to, mkItem(d.id))) out.push(`<span class="red">${to.n}は使えません</span>`); else if (d.k === 'w') { const w = eqw(to), q = w && it(w); if (q) out.push(`<span class="dim">${q.n}と比べて</span>`, df('威力', d.m - q.m, true) + df('命中', d.h - q.h, true) + df('必殺', d.c - q.c, true) + df('重さ', d.w - q.w, false) || '<span>違いなし</span>'); } return out.join(''); };
  return {
    head: () => `<span class="seg"><button data-bs="buy" class="${tab === 'buy' ? 'on' : ''}">買う</button><button data-bs="sell" class="${tab === 'sell' ? 'on' : ''}">売る</button></span>`,
    html() {
      sells = tab === 'sell' ? (buyer ? [[buyer, buyer.it]] : [[null, S.convoy], ...units().map(u => [u, u.it])]).flatMap(([u, l]) => l.map(i => [u, i])).filter(([, i]) => sellPrice(i) > 0) : [];
      const box = (n, info, l, dis) => n === sel ? `<div class="buy"><div>${info}</div><button class="btn hot" data-ok${dis ? ' disabled' : ''}>${l}</button></div>` : '';
      return `${tab === 'buy' && !buyer ? `<div class="strip"><button class="btn${to ? '' : ' hot'}" data-to="0">輸送隊へ</button>${units().map(u => `<button class="btn${to === u ? ' hot' : ''}" data-to="${u.uid}">${u.n} <small>${u.it.length}/${MAXITEM}</small></button>`).join('')}</div>` : ''}<div class="list">${tab === 'buy' ? list.map((k, n) => { const d = D.items[k], po = S.gold < d.p; return itemRow(mkItem(k), to, { k: n, on: n === sel, r: `<span class="${po ? 'red' : 'gold'}">${d.p.toLocaleString()} G</span>` }) + box(n, cmp(d) + (po ? '<span class="red">お金が足りません</span>' : ''), '買う', po); }).join('') : sells.map(([u, i], n) => itemRow(i, null, { k: n, on: n === sel, r: `<span class="gold">${sellPrice(i).toLocaleString()} G</span><small>${u ? u.n : '輸送隊'}</small>` }) + box(n, `<span class="dim">${u ? u.n + 'の持ち物' : '輸送隊の品'}　残り${i.u ?? '―'}回</span>`, '売る')).join('') || '<span class="dim">売れる物がない</span>'}</div>`;
    },
    async click(e) { // 店の中を押したら true
      const q = k => e.target.closest(`[data-${k}]`); let b;
      if (b = q('bs')) { tab = b.dataset.bs; sel = -1; Snd.se('cur'); } else if (b = q('to')) { to = +b.dataset.to ? U(+b.dataset.to) : null; Snd.se('cur'); } else if (b = q('i')) { const n = +b.dataset.i; sel = sel === n ? -1 : n; Snd.se('cur'); }
      else if (q('ok')) {
        if (tab === 'buy') { const d = D.items[list[sel]]; if (S.gold < d.p) { Snd.se('no'); return true; } S.gold -= d.p; Snd.se('gold'); const got = addItem(to, mkItem(d.id)); toast(`${d.n}を買った${to && !got ? '<br><small>持ちきれず輸送隊へ送った</small>' : ''}`, 700); }
        else { const [u, i] = sells[sel]; if (it(i).p >= 3000 && await ask(`<p>${it(i).n}を${sellPrice(i)}Gで売りますか？</p>`, ['売る', 'やめる']) !== 0) return true; S.gold += sellPrice(i); Snd.se('gold'); if (u) u.it = u.it.filter(z => z !== i); else S.convoy.splice(S.convoy.indexOf(i), 1); toast(`${it(i).n}を売った`, 600); sel = -1; }
      } else return false;
      redraw(); return true;
    },
  };
}
function shopUI(list, buyer) {
  return new Promise(r => {
    const m = modal('', { mw: 820 }), v = shopView(list, buyer, () => render());
    const render = () => { const y = m.w.querySelector('.wb')?.scrollTop || 0; m.w.innerHTML = win('道具屋', v.html(), xBtn('店を出る'), `<span class="gold big">${S.gold.toLocaleString()} G</span>${v.head()}`); m.w.querySelector('.wb').scrollTop = y; m.w.querySelector('.buy')?.scrollIntoView({ block: 'nearest' }); };
    m.l.onclick = e => { if (e.target === m.l || e.target.closest('[data-x]')) { Snd.se('no'); m.close(); r(); } else v.click(e); }; render();
  });
}
/* ---------- 成長 ---------- */
async function xpUI(r) {
  if (!r) return; const u = U(r.uid); const t = $('toast'); t.innerHTML = `${u.n}　経験値 <span class="gold">+${r.x}</span><div class="bar" style="width:200px;height:12px;margin-top:6px"><i style="width:${r.x0}%"></i></div>`; t.hidden = false; const b = t.querySelector('i'); await tween(Math.min(520, 160 + r.x * 6), k => { b.style.width = ((r.x0 + r.x * k) % 100) + '%'; if (Math.random() < 0.3) Snd.se('xp'); }); await sleep(170); t.hidden = true; for (const up of r.ups) await levelUI(u, up);
}
async function levelUI(u, up) {
  Snd.jingle('level'); const m = modal(`<div class="wh"><h2>${u.n}　Lv ${up.lv}</h2></div><div class="wb"><div class="lv"><canvas id="lvC"></canvas><div class="lvs">${D.STATS.map(k => `<span class="dim">${D.SNAME[k]}</span><b style="font-weight:400;text-align:right">${u.st[k]}</b><i data-u="${k}">${up.up[k] ? '+' + up.up[k] : ''}</i>`).join('')}</div></div></div><div class="acts"><button class="btn hot" data-esc data-x>続ける</button></div>`, { mw: 520 }); paintUnit($('lvC'), u);
  m.w.querySelectorAll('.lvs i').forEach(i => { const k = i.dataset.u; if (up.up[k]) i.previousElementSibling.textContent = u.st[k] - up.up[k]; });
  await Promise.race([new Promise(r => { m.l.onclick = () => r(); m.w.querySelector('[data-x]').focus({ preventScroll: true }); }), (async () => { await sleep(350); for (const k in up.up) { const i = m.w.querySelector(`[data-u=${k}]`); if (!i) break; i.classList.add('s'); i.previousElementSibling.textContent = u.st[k]; i.previousElementSibling.className = 'gold'; Snd.se('up'); await sleep(170); } await never(); })()]); m.close();
}
async function promoUI(u, p) { Snd.jingle('join'); await fade(true); await fade(false); await levelUI(u, { lv: u.lv, up: p.up }); await toast(`${u.n}は <span class="gold">${D.classes[p.to].n}</span> になった！${D.classes[p.to].sk.filter(k => k !== 'canto' && !D.classes[p.from].sk.includes(k)).map(k => `<br>スキル「${D.skills[k].n}」を得た`).join('')}`, 1900); }
/* ---------- 設定・遊び方 ---------- */
function settingsUI() {
  return new Promise(r => {
    const m = modal('', { mw: 520 }), seg = (k, o) => `<span class="seg">${o.map(([v, l]) => `<button data-k="${k}" data-v="${v}" class="${String(OPT[k]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</span>`;
    const render = () => { m.w.innerHTML = win('設定', `<div class="set"><span>戦闘画面</span>${seg('anim', [['full', 'あり'], ['map', '簡易']])}<span>進行の速さ</span>${seg('spd', [[1, '普通'], [1.7, '速い'], [3, '最速']])}<span>全員行動後</span>${seg('autoend', [[0, '自分で終了'], [1, '自動終了']])}<span>絵と画面</span>${seg('art', [[1, '新しい絵'], [0, '以前の絵']])}${[['oB', '音楽', 'bgm'], ['oS', '効果音', 'se']].map(([k, l, o]) => `<label for="${k}">${l}</label><span class="rng"><input id="${k}" type="range" min="0" max="10" value="${OPT[o]}"><b>${OPT[o] || '切'}</b></span>`).join('')}</div>`, xBtn()); };
    m.l.oninput = e => { OPT[e.target.id === 'oB' ? 'bgm' : 'se'] = +e.target.value; e.target.nextElementSibling.textContent = +e.target.value || '切'; Snd.vol(); saveOpt(); if (e.target.id === 'oS') Snd.se('ok'); }; m.l.onclick = e => { if (e.target === m.l || e.target.closest('[data-x]')) { Snd.se('no'); m.close(); r(); return; } const b = e.target.closest('[data-k]'); if (b) { OPT[b.dataset.k] = b.dataset.k === 'anim' ? b.dataset.v : +b.dataset.v; if (b.dataset.k === 'art') ART.set(OPT.art); saveOpt(); Snd.se('ok'); render(); } }; render();
  });
}
const HELP = `<h2>遊び方</h2><div class="help">
<h3>基本</h3><p>青い自軍ユニットを押し、青いマスへ移動して行動を選びます。赤いマスの敵を直接押すと、移動と攻撃をまとめて指示できます。全員が動いたら「ターン終了」。主人公ユリスが倒れると敗北です。</p>
<h3>出撃の前</h3><p>野営で、出る人と持ち物を決めます。「出撃」を押すと地図へ進み、敵の並びを見ながら配置を替えられます。「野営へ戻る」で準備をやり直せて、「戦闘開始」を押すまで戦いは始まりません。</p>
<h3>武器の印</h3><p>人物の左下の丸い印は、今持っている武器です。赤が剣、青が槍、緑が斧、茶が弓、青緑が杖。本の印は魔法で、橙が理、黄が光、紫が闇です。</p>
<h3>操作</h3><ul><li>マウス・タッチ：押して選択、ドラッグでマップ移動、ホイールかピンチで拡大縮小、右クリックで取り消し</li><li>キーボード：矢印で移動、Z／Enterで決定、X／Escで取り消し、Tabで次の味方、Dで敵範囲、Eで終了</li><li>敵の番や戦闘中は、画面を押している間だけ早送り</li></ul>
<h3>戦闘</h3><ul><li>剣は斧に、斧は槍に、槍は剣に強い（命中±5）。理は光に、光は闇に、闇は理に強い</li><li>攻撃速度＝速さ－（武器の重さ－体格）。相手を4以上うわまわると追撃</li><li>追撃は「追撃必殺」の倍率だけ必殺が出やすい。最初の一撃の必殺率は最大25％</li><li>命中率は必ず1～99％。武器は使うと減り、0で壊れる</li></ul>
<h3>捕獲と担ぐ</h3><ul><li>隣の敵を「捕獲」で倒すと、生け捕りにして武器や道具を奪える。ただし捕獲中の戦闘は能力が半分になる</li><li>捕獲できるのは、自分より体格の小さい、騎乗していない敵。武器を持たない敵や眠った敵は戦わずに捕らえられる</li><li>味方も「担ぐ」で守れる。担いでいる間は、力・魔力・技・速さ・守備が半分</li><li>捕虜を抱えたまま章を終えると、その持ち物は輸送隊に入る。敵将は捕虜にしても倒した扱い</li></ul>
<h3>増援と足音</h3><ul><li>足跡の印が出たマスからは、次の敵の番に増援が現れる。味方が印の上に立てば食い止められる（難関では印が出ない）</li><li>増援には止め方がある。入口をふさぐ、指揮官を討つ、目的地を先に押さえるなど、会話や村で手がかりが聞ける</li><li>倒すだけが攻略ではない。避けて通る、足止めする、先回りするのも手</li></ul>
<h3>地形の仕掛け</h3><ul><li>黄色い「！」のついた場所に立つと、落石や門の装置などを動かせる。カーソルを合わせると名前が出る</li><li>橙色のマスは、落石などに巻き込まれる場所</li></ul>
<h3>縁と外伝</h3><p>村を守る、囚人を救う、敵を逃がす……章での選択は「縁」として残り、後の章で味方や敵になって返ってきます。特別な縁を結ぶと、外伝への道が開きます。結んだ縁は、出撃準備の「その他」で確かめられます。</p>
<h3>二人の語らい</h3><p>同じ章に出て、3マス以内で自分の番を終えるたびに、二人の仲が深まります。じゅうぶん深まると、出撃準備の「野営の語らい」で二人だけの会話が見られます。あと何ターンかは、同じ画面と能力の画面で確かめられます。</p>
<h3>見張り</h3><ul><li>黄色いマスは見張りの目が届く場所。番の終わりにそこにいると見つかり、警鐘が鳴る。通り抜けるだけなら平気</li><li>薄い黄色は、巡回の兵が次に見る場所</li><li>見張りを襲うなら、その番のうちに倒すか捕獲する。眠らせた見張りには見つからない</li></ul>
<h3>疲労</h3><p>第四章から、戦闘や杖で疲労がたまります。最大HPに達した者は次の章に出られません。一度休むか「活力の酒」で0に戻ります。元気な者だけで出撃の枠が埋まらないときは、足りない人数だけ、疲れた者も出せます。</p>
<h3>騎馬・飛行</h3><p>騎馬と飛行は行動後に残りの移動力で動けます。屋内では馬を降り、剣で戦います。飛行は弓と風の魔法に弱い。</p>
<h3>星</h3><p>「指揮」の★は1つにつき全軍の命中・回避を+3。「再行動」の★は1つにつき5％の確率で、行動後にもう一度動けます。</p>
<h3>巻き戻し</h3><p>章ごとに決まった回数だけ、ターンの始めからやり直せます。</p></div>`;
/* 見出しを並べ、押した所だけ開く */
const helpUI = () => ask(HELP.replace(/<h3>(.*?)<\/h3>\s*([\s\S]*?)(?=\s*<h3>|<\/div>$)/g, (_, h, b) => `<details name="help"${h === '基本' ? ' open' : ''}><summary>${h}</summary>${b}</details>`), ['閉じる'], { mw: 760 });
