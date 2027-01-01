'use strict';
/* ============================================================
 * 進行：題字 → 物語 → 準備 → 戦闘 → 結果
 * ============================================================ */
/* ---------- 保存 ---------- */
const SK = 'ardia.'; const mem = {};
const store = (k, v) => { mem[k] = v; try { localStorage.setItem(SK + k, v); return true; } catch (e) { return false; } };
const load_ = k => { try { return localStorage.getItem(SK + k) || mem[k] || null; } catch (e) { return mem[k] || null; } };
let turnStack = []; // ターン開始時の記録（巻き戻し用）
const pack = () => JSON.stringify({ t: Date.now(), S });
const parseSave = s => { try { const o = JSON.parse(s); return o && o.S && o.S.v === 1 ? o : null; } catch (e) { return null; } };
/* 章を選んで始めた試し遊び（S.trial）は、記録の名前を分ける。本来の「つづきから」を上書きしない */
const sk = k => S && S.trial ? 't.' + k : k;
const autosave = () => { store(sk('auto'), pack()); };
const saveLabel = o => o ? `${CH[o.S.ch].t}「${CH[o.S.ch].n}」<small>${o.S.trial ? '章を選んで開始　' : ''}${o.S.phase === 'p' ? `${o.S.turn}ターン目` : '出撃前'}　${o.S.hard ? '難関' : '通常'}${o.S.casual ? '・撤退' : ''}　${new Date(o.t).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</small>` : '<span class="dim">空き</span>';
function resetUI() { session++; V.veil = null; stageReset(); ffwd = false; waiter = null; B.on = false; for (const i of ['hud', 'info', 'cmd', 'fc', 'tip', 'banner', 'battle', 'page', 'story', 'talk', 'toast']) $(i).hidden = true; $('modal').innerHTML = ''; $('modal').hidden = true; document.querySelectorAll('.tcard').forEach(e => e.remove()); Object.assign(V, { on: false, sel: null, move: null, atk: null, tgt: null, tiles: null, danger: null, sight: null, path: null, fx: [], ghosts: [], shake: 0, dangerOn: false, follow: false }); V.off.clear(); $('bDanger').classList.remove('on'); $('fade').classList.remove('on'); }
function loadState(o) {
  resetUI(); S = o.S; V.mapch = -1; VIS = null; turnStack = []; S.flags = S.flags || {};
  if (S.phase !== 'story' && (S.cv || 1) !== (chap().ver || 1)) { setupChapter(S.ch); autoDeploy(); S.phase = 'prep'; setTimeout(() => toast('この章は作り直されました。<br>出撃準備からやり直します。', 2600), 900); }
  const st = load_(sk('stack')); if (st && S.phase === 'p') { try { const a = JSON.parse(st); if (a.ch === S.ch && a.id === S.gid) turnStack = a.l.filter(q => JSON.parse(q).S.turn <= S.turn); } catch (e) { /* 壊れた記録は使わない */ } } runChapter().catch(oops); }
const oops = e => { console.error(e); toast('問題が起きました。題字に戻り「つづきから」で再開できます。', 4000); };

/* ---------- 題字 ---------- */
/* 風に流れる、ごく小さな灯の粒 */
function embers(g, t) { for (let i = 0; i < 14; i++) { const v = (t / 1000 * (0.02 + hash(i, 1) * 0.02) + hash(i, 2)) % 1, x = (hash(i, 3) * 340 + v * 46 + Math.sin(v * 9 + i) * 4) % 330, y = 172 - v * 110, r = 0.35 + hash(i, 4) * 0.45; g.fillStyle = '#ffcf8a'; g.globalAlpha = Math.sin(v * 3.14) * 0.16; g.beginPath(); g.arc(x, y, r * 3, 0, 7); g.fill(); g.globalAlpha = Math.sin(v * 3.14) * 0.75; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
async function titleScreen() {
  resetUI(); S = null; const p = $('page'); const o = parseSave(load_('auto')), clear = load_('clear'); Snd.bgm('title');
  let pic = ART.on && TITLEART; p.innerHTML = `${pic ? '<picture><source media="(max-aspect-ratio:4/5)" srcset="art/scenes/title-tall.webp"><img class="bg tl" src="art/scenes/title-wide.webp" alt=""></picture>' : ''}<canvas class="bg tb" width="320" height="180"></canvas><div class="title"><div><h1>残照のアルディア</h1><h2>日は沈んでも、灯はまだ残っている</h2></div><nav>${o ? '<button class="btn hot" data-a="cont">つづきから</button>' : ''}<button class="btn${o ? '' : ' hot'}" data-a="new">はじめから</button><button class="btn" data-a="pick">章を選ぶ</button><button class="btn" data-a="load">記録を読み込む</button><button class="btn" data-a="help">遊び方</button><button class="btn" data-a="set">設定</button></nav><footer>${clear ? '★ 戦記を最後まで見届けた者　' : ''}全八章と外伝のシミュレーションRPG。記録はこのブラウザーに保存されます。</footer></div>`; p.hidden = false;
  const g = p.querySelector('.tb').getContext('2d'); const u = { uid: 1, id: 'yuris', cls: 'lord', side: 'p', mt: false }, ses = session; const base = scene('title'), fine = ART.on ? 4 : 1; if (fine > 1) { g.canvas.width = 1280; g.canvas.height = 720; g.scale(4, 4); g.imageSmoothingQuality = 'high'; }
  const f = t => { if (ses !== session) return; if (!document.contains(g.canvas)) return; if (pic) { g.clearRect(0, 0, 320, 180); if (!CALM) embers(g, t); requestAnimationFrame(f); return; } g.imageSmoothingEnabled = fine > 1; g.drawImage(base, 0, 0, 320, 180); if (!CALM) for (let i = 0; i < 22; i++) { const v = (t / 1000 * (0.03 + hash(i, 1) * 0.03) + hash(i, 2)) % 1; g.globalAlpha = Math.sin(v * 3.14) * 0.8; g.fillStyle = i % 3 ? '#ffd890' : '#ff9a70'; g.fillRect((hash(i, 3) * 340 + v * 40) % 330 | 0, 170 - v * 120 | 0, 1 + i % 2, 1 + i % 2); } g.globalAlpha = 1; const w = CALM ? 4 : 5 + Math.sin(t / 420) * 4; g.save(); g.filter = 'brightness(.42) saturate(1.2)'; const im = battleSprite(u, { arm: 72, wa: 84, cape: w, lean: 2 }, 'rapier'); g.drawImage(im, 22, 48, im.width / fine, im.height / fine); g.restore(); requestAnimationFrame(f); }; requestAnimationFrame(f); if (pic) p.querySelector('.tl').onerror = e => { pic = false; e.target.remove(); }; // 絵が届かなければ以前の絵
  p.onclick = async e => { const b = e.target.closest('[data-a]'); Snd.init(); if (!b) return; Snd.se('ok'); const a = b.dataset.a; if (a === 'cont') { const q = parseSave(load_('auto')); if (q) { await fade(true); loadState(q); } } else if (a === 'new') newGameUI(); else if (a === 'load') loadUI(); else if (a === 'pick') pickUI(); else if (a === 'help') helpUI(); else { const on = ART.on; await settingsUI(); if (on !== ART.on) titleScreen(); } };
}
async function newGameUI() {
  const h = await ask(`<h2>難易度</h2><p>通常：はじめての方に。敵は標準の強さ、巻き戻しは章ごとに３回。</p><p style="margin-top:6px">難関：敵のレベルが高く、巻き戻しは章ごとに１回。</p>`, ['通常', '難関', 'やめる']); if (h === 2) return;
  const c = await ask(`<h2>倒れた仲間</h2><p>撤退：倒れた仲間は、次の章で戻ってくる。</p><p style="margin-top:6px">戦死：倒れた仲間は、二度と戻らない。</p>`, ['撤退', '戦死', 'やめる']); if (c === 2) return;
  if (load_('auto') && await ask('<p>はじめから遊ぶと、「つづきから」の記録は上書きされます。番号つきの記録は残ります。</p>', ['はじめる', 'やめる']) !== 0) return;
  await fade(true); resetUI(); $('fade').classList.add('on'); newGame({ hard: h === 1, casual: c === 0 }); S.gid = Date.now(); setupChapter(0); S.phase = 'story'; runChapter().catch(oops);
}
async function loadUI() { const l = [1, 2, 3].map(i => parseSave(load_('s' + i))); return new Promise(r => { const m = modal(win('記録を読み込む', `<div class="list">${l.map((o, i) => `<button class="irow" data-n="${i}"${o ? '' : ' disabled'}><span class="gold">${i + 1}</span><span>${saveLabel(o)}</span><span></span></button>`).join('')}</div>`, xBtn()), { mw: 560 }); m.l.onclick = async e => { const b = e.target.closest('[data-n]'); if (b && !b.disabled) { Snd.se('ok'); await fade(true); loadState(l[+b.dataset.n]); } else if (e.target === m.l || e.target.closest('[data-x]')) { Snd.se('no'); m.close(); r(); } }; }); }
async function saveUI() { return new Promise(r => { const m = modal('', { mw: 560 }); const render = () => { m.w.innerHTML = win('記録する', `<div class="list">${[1, 2, 3].map(i => `<button class="irow" data-n="${i}"><span class="gold">${i}</span><span>${saveLabel(parseSave(load_('s' + i)))}</span><span></span></button>`).join('')}</div>`, xBtn()); }; render(); m.l.onclick = async e => { const b = e.target.closest('[data-n]'); if (b) { const k = 's' + b.dataset.n; if (load_(k) && await ask('<p>この記録に上書きしますか？</p>', ['上書きする', 'やめる']) !== 0) return; const ok = store(k, pack()); Snd.jingle('item'); render(); toast(ok ? '記録しました' : 'このブラウザーでは保存できません。<br>画面を閉じるまでの一時記録になります。', ok ? 800 : 2200); } else if (e.target === m.l || e.target.closest('[data-x]')) { Snd.se('no'); m.close(); r(); } }; }); }

const bondsUI = () => ask(`<h2>結んだ縁</h2><p class="dim"><small>これまでの戦い方で決まったことです。あとの話や結末が変わります。</small></p>${bondsOn().map(b => `<p style="margin-top:8px"><span class="${b.bad ? 'red' : 'gold'}">${b.n}</span><br><small>${bondText(b)}</small></p>`).join('') || '<p class="dim">まだ、結んだ縁はありません。</p>'}`, ['閉じる']);
/* ---------- 章の進行 ---------- */
async function runChapter() {
  const c = chap(), ses = session; await ART.wait(); if (ses !== session) return never(); if (ART.on) ART.warm();
  if (S.phase === 'story') {
    autosave(); Snd.bgm(null); const t = document.createElement('div'); t.className = 'tcard'; t.innerHTML = `<h2>${c.t}</h2><h1>${c.n}</h1><hr><p>${c.place}</p>`; $('app').append(t); await fade(false); Snd.bgm(S.ch === 0 ? 'prep' : S.ch === 7 ? 'sad' : 'prep'); await new Promise(r => { const s = session; const f = () => { if (s === session) r(); }; t.onclick = f; setTimeout(f, 2600); }); await fade(true); t.remove();
    const freed = u => u.away && ([6, GAIDEN2].includes(S.ch) ? u.away === 1 : S.ch === 7);
    if (S.units.some(freed)) { const l = S.units.filter(freed); l.forEach(u => u.away = 0); await fade(false); await talk(`*|${S.ch === 7 ? '王都の地下牢' : '鉄冠城の地下牢'}から、${l.map(u => u.n).join('、')}が救い出された。`, { bg: 'dungeon' }); await fade(true); }
    const gift = c.gift && c.gift(), camp = campOf(c); if (gift || camp) { $('fade').classList.remove('on'); if (gift) { await talk(gift, { bg: 'camp' }); Snd.jingle('item'); await toast('全員の疲労が消えた', 1300); } if (camp) { await talk(camp.s, { bg: 'camp' }); for (const id of camp.join) { joinAt(id); await joinCard(id); } } await fade(true); }
    $('fade').classList.remove('on'); await talk(typeof c.pre === 'function' ? c.pre() : c.pre, { bg: S.ch === 0 ? 'dusk' : c.scene });
    for (const id of joinOf(c)) { joinAt(id); if (S.ch) await joinCard(id); } S.phase = 'prep'; autoDeploy();
  }
  if (S.phase === 'prep') { freshen(); store(sk('chap'), pack()); if (c.noprep) { autoDeploy(); } else { autosave(); await prepScreen(); } commitDeploy(); S.turn = 0; S.started = 1; }
  await battleMain();
}
/* ---------- 出撃準備 ---------- */
/* 野営の語らいの欄の、二人の語らいの部分。両方が仲間になった組だけ見せる */
const pairCamp = l => { const o = PAIRS.filter(p => pairHere(p) && !pairReady(p) && pairState(p)).map(p => [p, pairDone(p) ? 99 : pairLeft(p)]).sort((a, b) => a[1] - b[1]).map(q => q[0]); return l.length + o.length ? `<h2 class="camp2">二人の語らい</h2><div class="list">${l.map(p => `<button class="btn" data-pt="${p.id}" style="text-align:left">${pairNames(p)}　「${p.talk[pairRec(p).lv].n}」</button>`).join('')}</div><div class="camp3">${o.map(p => `<div class="dim">${pairNames(p)}　<small>${pairState(p)}</small></div>`).join('')}</div>` : ''; };
async function prepScreen() {
  const c = chap(), p = $('page'), must = (c.must || []).concat('yuris'); let tab = 'sortie', selU = null; Snd.bgm('prep'); const max = c.deploy.length; $('fade').classList.remove('on');
  p.innerHTML = `<canvas class="bg" width="320" height="180"></canvas><div class="prep"><header><h1>${c.t}　${c.n}</h1><div class="ptop"><span class="gold big" id="pG"></span><button class="btn" data-t="save">記録</button><button class="btn" data-t="more">その他</button></div><span class="obj">勝利条件：${c.obj.s}</span></header><nav id="pN"></nav><section class="w" id="pS"></section></div>`; p.hidden = false; V.on = false; $('hud').hidden = true; const back = () => backdrop(p.querySelector('.bg'), c.scene, 'rgba(10,22,20,.55)'); back();
  const talks = () => (c.base || []).map((b, i) => ({ b, i })).filter(({ b, i }) => !S.seen[S.ch + '-' + i] && (!b.flag || S.flags[b.flag]) && (b.need || []).every(id => roster().some(u => u.id === id && !u.away)));
  const pairs = () => PAIRS.filter(q => pairReady(q));
  const render = () => {
    const n = roster().filter(u => u.on).length; $('pG').textContent = S.gold.toLocaleString() + ' G';
    const nt = talks().length + pairs().length; $('pN').innerHTML = [['sortie', '編成', `${n}/${max}`], ['items', '持ち物', ''], ['shop', '道具屋', ''], ['base', '語らい', nt ? `<i>${nt}</i>` : '']].map(([k, l, s]) => `<button class="btn tb${tab === k ? ' on' : ''}" data-t="${k}"${tab === k ? ' aria-current="page"' : ''}><span>${l}</span><small>${s}</small></button>`).join('') + '<button class="btn hot go" data-t="go"><span>出撃</span><small>地図で配置を決める</small></button>';
    const s = $('pS'); if (tab === 'sortie') { const l = roster(); s.innerHTML = `<h2>出撃する者を選ぶ <small>${n} / ${max}人</small></h2>${spareSeats() && l.some(u => !u.on && !u.away && tired(u)) ? `<p class="gold note">元気な者だけでは人数が足りません。疲れた者も、あと${spareSeats()}人まで出せます。</p>` : ''}<div class="list two">${l.map(u => uRow(u, u.away ? '<span class="red">虜囚</span>' : must.includes(u.id) ? '<span class="gold">必須</span>' : !u.on && !canSortie(u) ? '<span class="red">疲労</span>' : `<i class="ck">${u.on ? '✓' : ''}</i>`, { on: u.on, off: !u.on, dis: u.away, inf: 1 })).join('')}</div>${weary() ? '<p class="dim note">疲労が最大まで届いた者は出撃できません。待機した者の疲労は消えます。</p>' : ''}`; paintRows(s); }
    else if (tab === 'items') { const l = roster().filter(u => !u.away); if (!l.includes(selU)) selU = l[0]; const w = eqw(selU), fit = i => +(!['w', 's'].includes(it(i).k) || canUse(selU, i)); const cv_ = S.convoy.map((i, k) => [i, k]).sort((a, b) => fit(b[0]) - fit(a[0]) || (it(a[0]).t || 'z').localeCompare(it(b[0]).t || 'z')); s.innerHTML = `<div class="strip">${l.map(u => `<button class="btn${u === selU ? ' hot' : ''}" data-su="${u.uid}">${u.n}</button>`).join('')}</div><div class="cols"><div><h3 class="ih blue"><span>${selU.n} <small class="dim">${selU.it.length}/${MAXITEM}　体格${selU.st.bld}</small></span><button class="btn inf" data-st>能力</button></h3><div class="list">${selU.it.map((i, k) => itemRow(i, selU, { k: 'u' + k, eq: i === w })).join('') || '<span class="dim">なし</span>'}</div></div><div><h3 class="ih gold"><span>輸送隊 <small class="dim">${S.convoy.length}　押すと${selU.n}に渡します</small></span></h3><div class="list">${cv_.map(([i, k]) => itemRow(i, selU, { k: 'c' + k })).join('') || '<span class="dim">預けた物はない</span>'}</div></div></div>`; }
    else if (tab === 'base') { const l = talks(); s.innerHTML = `<h2>野営の語らい</h2><div class="list">${l.map(({ b, i }) => `<button class="btn" data-bt="${i}" style="text-align:left">${b.n}</button>`).join('') || (pairs().length ? '' : '<span class="dim">今夜は、みな静かに火を見つめている。</span>')}</div>${pairCamp(pairs())}`; }
    else if (tab === 'shop') s.innerHTML = `<div class="ih"><h2>道具屋</h2>${shop.head()}</div>${shop.html()}`;
    strip(s); s.querySelector('.buy')?.scrollIntoView({ block: 'nearest' });
  }, shop = shopView(c.shop || [], null, () => render());
  render();
  while (true) {
    const e = await new Promise(r => { p.onclick = r; }); const t = e.target.closest('[data-t]'), q = e.target.closest('[data-u]'), su = e.target.closest('[data-su]'), ii = e.target.closest('[data-i]'), bt = e.target.closest('[data-bt]'), pt = e.target.closest('[data-pt]');
    if (tab === 'shop' && await shop.click(e)) continue; const inf = e.target.closest('[data-inf]'); if (inf) { Snd.se('ok'); await status(U(+inf.dataset.inf), roster()); continue; }
    if (t) {
      Snd.se('ok'); const k = t.dataset.t; if (['sortie', 'items', 'shop', 'base'].includes(k)) { tab = k; render(); p.scrollTop = 0; }
      else if (k === 'save') { S.phase = 'prep'; await saveUI(); }
      else if (k === 'more') { const m = await ask('<h2>その他</h2>', ['部隊一覧', '結んだ縁', '遊び方', '設定', '題字へ戻る', '閉じる'], { menu: ['全員の能力を見る', 'これまでの選択で決まったこと', '', '音・速さ・画面', '記録してから戻る'] }); if (m === 0) await unitList(); else if (m === 1) await bondsUI(); else if (m === 2) await helpUI(); else if (m === 3) { await settingsUI(); back(); render(); } else if (m === 4) { autosave(); await fade(true); titleScreen(); return never(); } }
      else if (k === 'go') { await fade(true); p.hidden = true; if (await placeMode()) { p.onclick = null; await fade(true); return; } await fade(true); p.hidden = false; render(); $('fade').classList.remove('on'); }
    } else if (q) { const u = U(+q.dataset.u); if (must.includes(u.id)) { Snd.se('no'); continue; } if (u.on) { u.on = false; u.x = u.y = -1; Snd.se('no'); } else if (!canSortie(u)) { Snd.se('no'); await toast(`${u.n}は疲れ切っている。<br><small>休ませるか「活力の酒」が必要</small>`, 1000); } else { const sp = c.deploy.find(([x, y]) => !roster().some(o => o.on && o.x === x && o.y === y)); if (!sp) { Snd.se('no'); await toast('これ以上は出撃できない', 700); } else { u.on = true;[u.x, u.y] = sp; Snd.se('ok'); } } render(); }
    else if (su) { selU = U(+su.dataset.su); Snd.se('cur'); render(); } else if (e.target.closest('[data-st]')) await status(selU, roster());
    else if (ii) { const k = ii.dataset.i, n = +k.slice(1); if (k[0] === 'c') { if (selU.it.length >= MAXITEM) { Snd.se('no'); await toast('これ以上持てない', 700); } else { selU.it.push(S.convoy.splice(n, 1)[0]); Snd.se('ok'); } } else { const i = selU.it[n], d = it(i), o = []; Snd.se('cur'); if (d.k === 'w' && canUse(selU, i) && i !== eqw(selU)) o.push('装備する'); if (d.k === 'i' && canUseItem(selU, i)) o.push('使う'); o.push('預ける', '戻る'); const a = o[await ask(`<h2>${d.n}</h2><p>${itemDesc(d)}</p>`, o, { hot: o[0] === '預ける' ? 9 : 0 })]; if (a === '装備する') selU.it = [i, ...selU.it.filter(z => z !== i)]; else if (a === '預ける') { selU.it.splice(n, 1); S.convoy.push(i); } else if (a === '使う') await useItemUI(selU, i); } render(); }
    else if (pt) { const q = PAIRS.find(o => o.id === pt.dataset.pt), k = pairRec(q).lv; pairSet(q, { lv: k + 1, at: S.ch }); Snd.se('ok'); p.hidden = true; Snd.bgm('camp'); await talk(q.talk[k].s, { bg: 'camp' }); Snd.bgm('prep'); p.hidden = false; if (pairDone(q) && pairUps(q)) { Snd.jingle('item'); await toast(`<span class="gold">${pairNames(q)}</span><br>近くにいると命中・回避+${PAIR_UP}`, 1600); } render(); }
    else if (bt) { const i = +bt.dataset.bt, b = c.base[i]; S.seen[S.ch + '-' + i] = 1; Snd.se('ok'); p.hidden = true; Snd.bgm('camp'); await talk(b.s, { bg: 'camp' }); Snd.bgm('prep'); p.hidden = false; if (b.item) { S.convoy.push(mkItem(b.item)); Snd.jingle('item'); await toast(`<span class="gold">${D.items[b.item].n}</span>を手に入れた`, 1300); } render(); }
  }
}
/* 章の始めの作戦の会話。配置を決める前に聞かせる（聞いたものは、始まってから繰り返さない） */
async function strategy() {
  for (const [i, e] of (chap().events || []).entries()) if (e.t === 1 && e.side === 'p' && e.s && !e.spawn && !e.join && !e.run && !S.fired['ev' + i] && (!e.if || e.if())) { S.fired['ev' + i] = 1; await talk(typeof e.s === 'function' ? e.s() : e.s); }
}
/* 出撃を押したあと、地図を見ながらの準備。始めるなら true、野営へ戻るなら false */
async function placeMode() {
  V.on = true; V.showCur = true; resize(); const c = chap(), y0 = Uc('yuris'); centerOn(y0.x, y0.y); V.cur = { x: y0.x, y: y0.y }; let a = null, res = false; V.tiles = new Set(c.deploy.map(([x, y]) => key(x, y))); $('fade').classList.remove('on'); await sleep(250); await strategy();
  const drop = () => { a = null; V.tgt = null; }, max = c.deploy.length;
  while (true) {
    calcDanger(); showInfo(); tipOn(a ? `${a.n}の移動先を選ぶ` : '仲間を押し、替える相手を押してください', a ? 'やめる' : '野営へ戻る');
    if (!a) { $('tip').insertAdjacentHTML('beforeend', `${c.stealth ? '' : `<button class="btn" id="plD">${V.dangerOn ? '範囲を消す' : '敵の範囲'}</button>`}<button class="btn hot" id="plGo">戦闘開始</button>`); if ($('plD')) $('plD').onclick = () => emit({ t: 'danger' }); $('plGo').onclick = () => emit({ t: 'end' }); }
    $('tip').classList.add('place'); $('info').classList.toggle('R', V.cur.x * ts() - V.x < V.W / 2); const ev = await waitInput();
    if (ev.t === 'cancel') { Snd.se('no'); if (a) { drop(); continue; } break; }
    if (ev.t === 'danger') { V.dangerOn = !V.dangerOn; Snd.se('cur'); continue; }
    if (ev.t === 'end') { if (a) continue; const l = roster(), n = l.filter(u => u.on).length, unarmed = l.filter(u => u.on && !eqw(u) && !stavesOf(u).length); clearRange(); Snd.se('ok'); if (await ask(`<h2>戦闘開始</h2><p>${n}人で始めます。始まると、配置は変えられません。${n < max && l.some(u => !u.on && canSortie(u)) ? '<br><span class="gold">まだ出撃できる者がいます。</span>' : ''}${unarmed.length ? `<br><span class="red">武器のない者：${unarmed.map(u => u.n).join('、')}</span>` : ''}</p>`, ['始める', 'まだ']) === 0) { res = true; break; } continue; }
    if (ev.x === undefined) continue; const u = unitAt(ev.x, ev.y), dt = V.tiles.has(key(ev.x, ev.y));
    if (a && dt) { const x = a.x, y = a.y; if (u && u !== a) { u.x = x; u.y = y; } a.x = ev.x; a.y = ev.y; drop(); Snd.se('ok'); } else if (dt && u) { clearRange(); a = u; V.tgt = { all: [u], cur: u }; Snd.se('ok'); } else if (u && seen(u)) { Snd.se('cur'); drop(); showRange(u); } else { clearRange(); drop(); }
  }
  $('tip').classList.remove('place'); tipOff(); clearRange(); V.tiles = null; V.tgt = null; V.danger = null; V.on = false; $('info').hidden = true; return res;
}
/* ============================================================ 戦闘本体 */
const clearRange = () => { V.move = V.atk = V.path = V.sel = null; };
function showRange(u) { const hold = ['hold', 'wait', 'stay', 'guard', 'idle', 'truce', 'patrol'].includes(u.ai) && u.side !== 'p'; const r = hold ? new Map([[key(u.x, u.y), { x: u.x, y: u.y }]]) : reach(u); V.move = new Set([...r.values()].filter(n => canStop(u, n.x, n.y)).map(n => key(n.x, n.y))); V.atk = attackTiles(u, r); for (const k of V.move) V.atk.delete(k); }
function calcDanger() { V.sight = chap().stealth && !S.alarm ? sightSets() : null; if (!V.dangerOn) { V.danger = null; return; } V.danger = new Set(); for (const u of field('e')) if (seen(u) && !['guard', 'idle', 'truce', 'patrol'].includes(u.ai) && !(u.stt && u.stt.k === 'sleep')) { const h = ['hold', 'wait'].includes(u.ai); const r = h ? new Map([[0, { x: u.x, y: u.y }]]) : reach(u); for (const k of attackTiles(u, r)) V.danger.add(k); } }
const hudOn = () => { $('hud').hidden = false; $('hTurn').textContent = S.phase === 'p' ? `${S.turn}ターン目` : '敵の番'; $('hObj').textContent = chap().stealth ? (S.alarm ? '見つかった！　右上の通用口から脱出' : `見つかっていない（見張りの交代まで${Math.max(0, chap().stealth.bell - S.turn)}）`) : chap().hud ? chap().hud() : S.obj.k === 'defend' ? `あと${Math.max(0, S.obj.t - S.turn + 1)}ターン守る` : S.obj.s; $('hudR').style.visibility = S.phase === 'p' ? '' : 'hidden'; };
async function battleMain() {
  const c = chap(); Snd.bgm(c.bgm); $('page').hidden = true; V.on = true; V.showCur = true; Snd.amb(mapAmb()); resize(); const y0 = Uc('yuris'); if (y0) { centerOn(y0.x, y0.y); V.cur = { x: y0.x, y: y0.y }; } $('fade').classList.remove('on');
  if (S.turn === 0) { S.turn = 1; const e = field('e').find(u => u.boss); await sleep(300); if (e && seen(e) && !S.fog) { await bossIntro(e); await panTo(y0.x, y0.y, true); } await toast(`<span class="gold">勝利条件</span><br>${c.obj.s}<br><span class="dim" style="font-size:15px">敗北条件：${c.obj.l}</span>`, 2200); if (await startPlayer()) return; }
  else hudOn();
  while (true) {
    if (await playerPhase()) return; const pt = pairTick(); if (pt.length) { Snd.se('ok'); await toast(`<span class="gold">${pt.map(pairNames).join('<br>')}</span><br>次の野営で、二人の語らいができる`, 1300 + pt.length * 300); } if (await runEvents('e')) return; hudOff(); await playHook('e'); if (await ended()) return;
    if (await aiPhase('e')) return; await playHook('eend'); if (field('n').some(u => u.ai !== 'stay') && await aiPhase('n')) return; S.turn++; if (await startPlayer()) return;
  }
}
const hudOff = () => { $('hud').hidden = true; $('info').hidden = true; };
async function startPlayer() {
  const evs = beginPhase('p'); S.phase = 'p'; if (await ended()) return true; Snd.bgm(chap().bgm); Snd.jingle('turn'); await banner('自軍の番', `${S.turn}ターン目`, '#2c5a9c'); await phaseFx(evs); if (await runEvents('p')) return true; await playHook('p');
  if (!S.hard && S.wv && S.wv.pend.length && !S.seen.wave) { S.seen.wave = 1; const q = S.wv.pend[0]; await panTo(q.x, q.y, true); await talk('gareth|お気をつけくだされ！　足音が聞こえます。印の出ている所から、敵の応援が来ますぞ！\n*|※印の上に味方が立っていれば、そこからの増援は防げます。'); }
  const y = Uc('yuris'); await panTo(y.x, y.y, true); V.cur = { x: y.x, y: y.y }; hudOn(); turnStack.push(pack()); if (turnStack.length > 6) turnStack.shift(); store(sk('stack'), JSON.stringify({ ch: S.ch, id: S.gid, l: turnStack.slice(-3) })); autosave(); showInfo(); return false;
}
async function phaseFx(evs) { for (const e of evs) { const u = U(e.uid); if (!seen(u)) continue; await panTo(u.x, u.y); if (e.k === 'heal') { Snd.se('heal'); sparkle(u.x, u.y, '#a0f0c8'); popText(u.x, u.y, '+' + e.v, '#a0f0b8'); } else if (e.k === 'psn') { Snd.se('bad'); popText(u.x, u.y, '-' + e.v, '#d090f0'); } else popText(u.x, u.y, e.s === 'sleep' ? '目覚めた' : '沈黙が解けた', '#ffe8a0'); await sleep(380); } }
async function runEvents(side) {
  for (const { e, i } of dueEvents(side)) {
    S.fired['ev' + i] = 1; if (e.run) e.run(); if (e.join) for (const [id, x, y] of e.join) { const u = joinAt(id, x, y); await panTo(u.x, u.y, true); sparkle(u.x, u.y, '#a0c8ff'); Snd.se('light'); await sleep(350); }
    if (e.spawn) await doSpawn(e.spawn); if (e.s) { hudOff(); await talk(typeof e.s === 'function' ? e.s() : e.s); if (S.phase === 'p' && side === 'p') hudOn(); }
    if (e.join) { const h = !$('hud').hidden; hudOff(); for (const [id] of e.join) await joinCard(id); if (h) hudOn(); }
  }
  return ended();
}
async function doSpawn(l) { await showSpawn(spawn(l)); }
/* 章の仕掛けが返した出来事を順に見せる */
const playHook = point => playFx(hook(point));
const roomFoes = ({ a }) => field('e').filter(u => u.x >= a[0] && u.y >= a[1] && u.x <= a[2] && u.y <= a[3]);
/* 閉じていた部屋の扉が開いたら、中を見せる。鐘が鳴って開いたとき（bell）は、兵が飛び出してくる */
async function unveil(shut, bell) {
  const l = shut.filter(({ a }) => !roomShut(a[0], a[1])); if (!l.length) return; V.veil = l.map(r => ({ r, k: 1 }));
  for (const v of V.veil) { const { a } = v.r, n = roomFoes(v.r); await panTo(Math.round((a[0] + a[2]) / 2), a[3], true); Snd.se('door'); await tween(520, k => { v.k = 1 - k; }); if (n.length) { Snd.se('bad'); for (const u of n) popText(u.x, u.y, '！', '#ffd060', true); await sleep(420); if (!bell) await talk(v.r.s); } }
  if (bell && l.some(r => roomFoes(r).length)) await toast('閉まっていた扉が開き、<br>中から敵が飛び出してきた！', 1300); V.veil = null;
}
async function playFx(fx) {
  stagePre(fx);
  const bell = fx.find(f => f.k === 'alarm'); if (bell && bell.open.length) V.veil = bell.open.map(r => ({ r, k: 1 }));
  if (!fx.length) return; const hud = !$('hud').hidden;
  for (const f of fx) {
    if (f.k === 'spawn') { if (f.boss) Snd.bgm('boss'); await showSpawn(f.u); if (f.boss) await bossIntro(f.u.find(u => u.boss) || f.u[0]); }
    else if (f.k === 'talk') { hudOff(); await talk(f.s, f.A ? { A: f.A } : undefined); }
    else if (f.k === 'toast') { Snd.se('ok'); await toast(f.s, 1700); }
    else if (f.k === 'block') { await panTo(f.x, f.y); sparkle(f.x, f.y, '#a0c8ff', 14); popText(f.x, f.y, '阻止！', '#bfe0ff', true); Snd.se('miss'); await sleep(500); if (f.s) await toast(f.s, 1700); }
    else if (f.k === 'alarm') { await alarmScene(f); await talk(f.s); await banner('警鐘', '見つかった！', '#a8402c'); await unveil(f.open, true); }
    else if (f.k === 'show') { hudOff(); await SHOW[f.s](f); }
    else if (f.k === 'map') { await panTo(f.x, f.y, true); Snd.se(f.se || 'crash'); V.shake = f.se ? 0 : 5; sparkle(f.x, f.y, f.col || '#d8c8a8', 18); await sleep(520); V.shake = 0; }
    else if (f.k === 'join') { const u = U(f.uid); await panTo(u.x, u.y, true); sparkle(u.x, u.y, '#a0c8ff', 20); Snd.se('light'); await sleep(350); if (D.chars[u.id]) await joinCard(u.id); }
    else if (f.k === 'dmg') { Snd.se('crash'); V.shake = 7; for (const q of f.l) { const u = U(q.uid); sparkle(u.x, u.y, '#c8b898', 12); popText(u.x, u.y, '-' + q.v, u.side === 'e' ? '#ffd080' : '#ff9070'); } await sleep(800); V.shake = 0; }
    else if (f.k === 'obj') { Snd.jingle('turn'); await toast(`<span class="gold">勝利条件が変わった</span><br>${S.obj.s}`, 2200); }
  }
  if (S.phase === 'p' && hud) hudOn();
}
async function showSpawn(a) { const v = a.filter(seen); if (v.length) { await panTo(v[0].x, v[0].y, true); for (const u of v) V.off.set(u.uid, { x: u.x, y: u.y, alpha: 0 }); Snd.se('fly'); await tween(420, k => v.forEach(u => { V.off.get(u.uid).alpha = k; })); v.forEach(u => V.off.delete(u.uid)); await toast(v[0].side === 'e' ? '<span class="red">敵の増援！</span>' : '味方の増援', 700); } }
/* 決着の確認。章が終われば true */
async function ended() {
  await playHook('act');
  for (const [i, e] of (chap().events || []).entries()) if (e.dead && !S.fired['ev' + i] && !S.units.some(u => u.on && u.id === e.dead && !u.capd)) { S.fired['ev' + i] = 1; hudOff(); Snd.bgm('boss'); await talk(e.s); await doSpawn(e.spawn); Snd.bgm(chap().bgm); if (S.phase === 'p') hudOn(); }
  const r = checkEnd(); if (!r) return false; if (r === 'win') await victory(); else await defeat(); return true;
}
/* ---------- 自軍フェイズ ---------- */
async function playerPhase() {
  while (true) {
    calcDanger(); clearRange(); showInfo(); hudOn(); const ready = field('p').filter(u => !u.act && !(u.stt && u.stt.k === 'sleep'));
    $('bNext').innerHTML = `次へ<small>${ready.length || ''}</small>`; $('bEnd').classList.toggle('on', !ready.length);
    if (!ready.length) { if (OPT.autoend) { await sleep(350); return false; } tipOn('全員の行動が済みました', 'ターン終了', 1, 'end'); }
    const ev = await waitInput(); tipOff();
    if (ev.t === 'end') { if (ready.length && await ask(`<p>まだ動ける者が${ready.length}人います（${ready.slice(0, 4).map(u => u.n).join('、')}${ready.length > 4 ? ' ほか' : ''}）。<br>ターンを終えますか？</p>`, ['終える', '戻る']) !== 0) continue; Snd.se('ok'); clearRange(); return false; }
    if (ev.t === 'next') { if (!ready.length) continue; const i = ready.findIndex(u => u.x === V.cur.x && u.y === V.cur.y), u = ready[(i + 1) % ready.length]; Snd.se('cur'); await panTo(u.x, u.y); V.cur = { x: u.x, y: u.y }; continue; }
    if (ev.t === 'danger') { V.dangerOn = !V.dangerOn; $('bDanger').classList.toggle('on', V.dangerOn); Snd.se('cur'); continue; }
    if (ev.t === 'menu') { if (await fieldMenu()) return true; continue; }
    if (ev.t !== 'tap') { if (V.enemySel) V.enemySel = null; continue; }
    const u = unitAt(ev.x, ev.y);
    if (u && u.side === 'p' && !u.act && !(u.stt && u.stt.k === 'sleep')) { V.enemySel = null; Snd.se('ok'); await control(u); if (await ended()) return true; autosave(); }
    else if (u && seen(u)) { Snd.se('cur'); let cur = u; while (cur) { clearRange(); showRange(cur); V.sel = cur; showInfo(); const e2 = await waitInput(); if (e2.t === 'tap') { const o = unitAt(e2.x, e2.y); if (o === cur) { await status(cur, S.units.filter(z => z.on && !z.by && z.side === cur.side && seen(z))); continue; } if (o && seen(o) && (o.side !== 'p' || o.act)) { cur = o; Snd.se('cur'); continue; } if (o) { cur = null; clearRange(); setTimeout(() => emit(e2), 0); break; } } cur = null; if (['end', 'menu', 'next', 'danger'].includes(e2.t)) setTimeout(() => emit(e2), 0); } }
    else if (await fieldMenu(ev)) return true;
  }
}
async function fieldMenu(at) {
  const v = await cmdMenu([{ l: '部隊一覧', v: 'units' }, { l: '戦況', v: 'obj' }, { l: '巻き戻し', v: 'rew', s: `残り${S.rew}`, dis: !S.rew || !turnStack.length }, { l: '設定', v: 'set' }, { l: '遊び方', v: 'help' }, { l: '中断して題字へ', v: 'quit' }, { l: 'ターン終了', v: 'end' }], null, at ? D.terrain[ter(at.x, at.y)].n : 'メニュー');
  if (v === 'units') await unitList(); else if (v === 'set') await settingsUI(); else if (v === 'help') await helpUI(); else if (v === 'end') setTimeout(() => emit({ t: 'end' }), 0);
  else if (v === 'obj') await ask(`<h2>${chap().t}　${chap().n}</h2><dl class="kv"><dt>勝利</dt><dd>${S.obj.s}</dd><dt>敗北</dt><dd>${S.obj.l}</dd><dt>ターン</dt><dd>${S.turn}</dd><dt>自軍</dt><dd>${field('p').length}人　指揮★${leadOf('p')}（命中・回避+${leadOf('p') * 3}）</dd><dt>敵軍</dt><dd>${S.fog ? '霧で分からない' : field('e').filter(seen).length + '人' + (field('e').every(seen) ? '' : '＋見えない部屋の中')}　指揮★${leadOf('e')}（命中・回避+${leadOf('e') * 3}）</dd><dt>軍資金</dt><dd>${S.gold.toLocaleString()} G</dd></dl>`, ['閉じる']);
  else if (v === 'rew') await rewind(); else if (v === 'quit') { autosave(); await fade(true); titleScreen(); return never(); } return false;
}
async function rewind(lost) {
  const l = turnStack.slice().reverse().map(q => JSON.parse(q)); const same = pack0(l[0]); const opts = l.filter((o, i) => i > 0 || !same).slice(0, 3); if (!opts.length) { await toast('これより前には戻れない', 900); return; }
  const r = await ask(`<h2>巻き戻し</h2><p>ターンの始めに戻ります（残り${S.rew}回）。</p>`, [...opts.map(o => `${o.S.turn}ターン目`), 'やめる'], { menu: opts.map(() => '') }); if (r >= opts.length) return; const n = S.rew - 1, o = opts[r]; await fade(true); o.S.rew = n; const keep = turnStack.map(q => { const z = JSON.parse(q); z.S.rew = n; return z; }).filter(z => z.S.turn <= o.S.turn).map(z => JSON.stringify(z)); store(sk('stack'), JSON.stringify({ ch: o.S.ch, id: o.S.gid, l: keep.slice(-3) })); loadState(o); return never();
}
const pack0 = o => o && JSON.stringify(o.S) === JSON.stringify(S);
/* ---------- 一人の行動 ---------- */
async function control(u, canto) {
  const ox = u.x, oy = u.y; let out = 0;
  while (true) {
    const r = reach(u, canto); const stop = new Set([...r.values()].filter(n => canStop(u, n.x, n.y)).map(n => key(n.x, n.y))); V.sel = u; V.move = stop; const at = canto === undefined ? attackTiles(u, r) : new Set(); V.atk = new Set([...at].filter(k => !stop.has(k))); V.path = null; showInfo(); if (canto !== undefined) { if (V.cur.x !== u.x || V.cur.y !== u.y) { V.cur = { x: u.x, y: u.y }; showInfo(); } await panTo(u.x, u.y); /* 案内は、押せるようになってから出す */ tipOn(out ? '青いマスの外です' : `${u.n}は、まだ動けます`, 'ここで待機', 1); out = 0; }
    const ev = await waitInput((x, y) => { V.path = stop.has(key(x, y)) ? pathTo(r, x, y) : null; }); tipOff(); V.path = null;
    if (ev.t !== 'tap') { clearRange(); if (canto === undefined) Snd.se('no'); if (['end', 'menu', 'danger', 'next'].includes(ev.t) && (canto === undefined || ev.t === 'end')) setTimeout(() => emit(ev), 0); return; }
    const o = unitAt(ev.x, ev.y), k = key(ev.x, ev.y);
    // 敵を直接指定
    if (o && o !== u && hostile(o, u) && seen(o) && at.has(k) && !o.safe) {
      let best = null; for (const w of weaponsOf(u)) for (const n of r.values()) { if (!stop.has(key(n.x, n.y)) || !inRange(it(w), Math.abs(n.x - o.x) + Math.abs(n.y - o.y))) continue; const s = evalAttack(u, o, w, n.x, n.y) - n.c * 0.15 - weaponsOf(u).indexOf(w) * 0.6; if (!best || s > best.s) best = { s, n, w }; }
      if (best) { clearRange(); const res = await moveAct(u, pathTo(r, best.n.x, best.n.y), { target: o, w: best.w }, ox, oy); if (res) return; continue; }
    }
    if (o && o !== u && o.side === 'p' && !stop.has(k)) { if (canto !== undefined) { out = 1; Snd.se('no'); continue; } clearRange(); setTimeout(() => emit(ev), 0); return; }
    if (!stop.has(k)) { if (canto !== undefined) { out = 1; Snd.se('no'); continue; } Snd.se('no'); clearRange(); return; }
    Snd.se('ok'); clearRange(); const path = pathTo(r, ev.x, ev.y); if (canto !== undefined) { await walkSafe(u, path); return; }
    if (await moveAct(u, path, null, ox, oy)) return;
  }
}
/* 見えない敵にぶつかったら止まる。true=待ち伏せされた */
async function walkSafe(u, path) { let p = path, amb = null; for (let i = 1; i < path.length; i++) { const o = unitAt(...path[i]); if (o && hostile(o, u)) { amb = o; let j = i - 1; while (j > 0 && unitAt(...path[j]) && unitAt(...path[j]) !== u) j--; p = path.slice(0, j + 1); break; } } V.follow = true; await walk(u, p); V.follow = false; VIS = null; if (amb) { Snd.se('bad'); popText(u.x, u.y, '！', '#ff9070', true); sparkle(amb.x, amb.y, '#ff9070'); await sleep(700); } return !!amb; }
/* 移動して行動。false なら元の位置に戻してやり直し */
async function moveAct(u, path, pre, ox, oy) {
  const spot = () => field('e').filter(seen).length, n0 = spot(); let amb = await walkSafe(u, path); const jumped = amb; if (S.fog && spot() > n0) amb = true; /* 新たな敵を見つけたら移動は取り消せない */ const cost = path.slice(1).reduce((s, [x, y]) => s + stepCost(u, x, y), 0); V.cur = { x: u.x, y: u.y }; const r = await actions(u, { locked: amb, pre: jumped ? null : pre });
  if (r === 'cancel') { u.x = ox; u.y = oy; VIS = null; V.cur = { x: ox, y: oy }; clampCam(); return false; }
  await finishUnit(u, r === 'wait' ? 0 : mvOf(u) - cost, r); return true;
}
async function finishUnit(u, rest, r) {
  clearRange(); if (!u.on || u.by) return; if (checkEnd()) { u.act = true; return; }
  if (r === 'acted' && rest > 0 && u.mt && hasSk(u, 'canto') && [...reach(u, rest).values()].length > 1) await control(u, rest);
  u.act = true; if (u.on && u.ms && chance(u.ms * 5)) { u.act = false; Snd.jingle('item'); sparkle(u.x, u.y, '#ffe890', 20); popText(u.x, u.y, '再行動！', '#ffe060', true); await sleep(800); }
}
const gainItem = async (u, id) => { const ok = addItem(u, mkItem(id)); Snd.jingle('item'); await toast(`<span class="gold">${D.items[id].n}</span>を手に入れた${ok ? '' : '<br><small>持ちきれず輸送隊へ送った</small>'}`, 1200); };
async function actions(u, o) {
  let locked = o.locked, pre = o.pre, hinted = 0;
  while (true) {
    V.sel = u; const c = chap(), ws = weaponsOf(u).filter(w => targetsFor(u, it(w)).some(t => !t.safe)), m = []; const here = ter(u.x, u.y), cap = captureTargets(u), st = stavesOf(u).filter(i => staffTargets(u, i).length), tk = talkTargets(u).filter(q => !(hinted && q.t.hint)), carry = u.carry ? U(u.carry) : null, vis = c.visits && c.visits[u.x + ',' + u.y];
    if (pre && ws.includes(pre.w)) { const t = pre; pre = null; const r = await attackFlow(u, [t.w, ...ws.filter(w => w !== t.w)], false, t.target); if (r) return 'acted'; if (!locked) return 'cancel'; continue; }
    if (u.id === 'yuris' && S.obj.k === 'seize' && 'GT'.includes(here)) m.push({ l: '<span class="gold">制圧</span>', v: 'seize' }); if (S.obj.k === 'escape' && here === 'E') m.push({ l: '<span class="gold">離脱</span>', v: 'esc' });
    if (tk.length) m.push({ l: '話す', v: 'talk', s: tk[0].o.n }); if (ws.length) m.push({ l: '攻撃', v: 'atk' }); if (cap.length) m.push({ l: '捕獲', v: 'cap' }); if (st.length) m.push({ l: '杖', v: 'staff' }); if (stealTargets(u).length) m.push({ l: '盗む', v: 'steal' }); if (danceTargets(u).length) m.push({ l: '舞う', v: 'dance' });
    if ('VH'.includes(here) && vis && !(here === 'H' && S.fired['v' + u.x + ',' + u.y])) m.push({ l: '訪ねる', v: 'visit' }); if (here === 'S' && c.shops) m.push({ l: '買い物', v: 'shop' }); const drs = adjTerrain(u, 'D'); if (drs.length && keyItem(u, 'door')) m.push({ l: '扉を開ける', v: 'door' }); if (here === 'C' && keyItem(u, 'chest')) m.push({ l: '宝箱を開ける', v: 'chest' });
    if (carry) { if (carry.side === 'e') { m.push({ l: '捕虜から奪う', v: 'loot' }, { l: '捕虜を放す', v: 'free' }); } else if (freeAround(u, carry).length) m.push({ l: '降ろす', v: 'drop' }); if (giveTargets(u).length) m.push({ l: '預ける', v: 'give' }); } else { if (rescueTargets(u).length) m.push({ l: '担ぐ', v: 'resc' }); if (takeTargets(u).length) m.push({ l: '引き取る', v: 'take' }); }
    const tr = around(u).filter(q => q.side === 'p'); if (tr.length) m.push({ l: '交換', v: 'trade' }); const ac = actHere(u); if (ac) m.push({ l: `<span class="gold">${ac.n}</span>`, v: 'act' }); m.push({ l: '持ち物', v: 'items' }); if (cls(u).hs && !S.indoor && !o.rode) m.push(u.mt ? { l: '降りる', v: 'mount' } : { l: '乗る', v: 'mount' }); m.push({ l: '待機', v: 'wait' });
    showInfo(); const v = await cmdMenu(m, u, u.n);
    if (v === null) { if (locked) { Snd.se('no'); continue; } return 'cancel'; }
    if (v === 'wait') return 'wait';
    if (v === 'act') { const a = actHere(u); if (a.ask && await ask(`<p>${a.ask}</p>`, [a.n, 'やめる']) !== 0) continue; hudOff(); Snd.se('door'); sparkle(u.x, u.y, '#ffe8a0', 14); await playFx(runAct(u, a)); VIS = null; hudOn(); return 'acted'; }
    if (v === 'atk') { if (await attackFlow(u, ws, false)) return 'acted'; }
    else if (v === 'cap') { const cw = weaponsOf(u).filter(w => inRange(it(w), 1)); if (await attackFlow(u, cw, true)) return 'acted'; }
    else if (v === 'staff') { if (await staffFlow(u, st)) return 'acted'; }
    else if (v === 'talk') { const q = tk[0]; hudOff(); if (q.t.hint) { await talk(q.t.s(), { A: u.id }); hudOn(); locked = true; hinted = 1; continue; } S.fired['talk' + q.i] = 1; await talk(typeof q.t.s === 'function' ? q.t.s() : q.t.s, { A: u.id }); const n = recruit(q.o, q.t); sparkle(n.x, n.y, '#a0c8ff', 20); await joinCard(n.id); hudOn(); locked = true; }
    else if (v === 'steal') { const t = await pickUnit(stealTargets(u), '誰から盗む？'); if (t) { const l = stealable(u, t), i = await cmdMenu(l.map(i => ({ l: it(i).n, v: i, s: i.u || '' })), u, `${t.n}の持ち物`); if (i) { t.it = t.it.filter(z => z !== i); addItem(u, i); tire(u); if (t.drop && !t.it.length) t.drop = 0; Snd.jingle('item'); await toast(`${it(i).n}を盗んだ！`, 1000); await xpUI(addExp(u, 18)); return 'acted'; } } }
    else if (v === 'dance') { const t = await pickUnit(danceTargets(u), '誰を励ます？'); if (t) { Snd.se('dance'); for (let i = 0; i < 4; i++) { sparkle(u.x, u.y, ['#ffb0c8', '#ffe890'][i % 2], 10); V.off.set(u.uid, { x: u.x, y: u.y, face: i % 2 ? 1 : -1, jump: 3 }); await sleep(170); } V.off.delete(u.uid); t.act = false; sparkle(t.x, t.y, '#ffe890', 20); tire(u); await xpUI(addExp(u, 16)); return 'acted'; } }
    else if (v === 'visit') { const k = u.x + ',' + u.y; hudOff(); Snd.se('door'); await talk(vis.s, { A: u.id }); S.fired['v' + k] = 1; if (here === 'V') setTer(u.x, u.y, 'v'); if (vis.gold) { S.gold += vis.gold; Snd.se('gold'); await toast(`<span class="gold">${vis.gold} G</span>を受け取った`, 1100); } if (vis.item) await gainItem(u, vis.item); if (vis.join) { const n = joinAt(vis.join, u.x, u.y); Snd.jingle('join'); sparkle(n.x, n.y, '#a0c8ff', 20); await toast(`<span class="gold">${n.n}</span>が仲間になった！`, 1300); } hudOn(); return 'acted'; }
    else if (v === 'shop') { await shopUI(c.shops[u.x + ',' + u.y], u); locked = true; }
    else if (v === 'door' || v === 'chest') { const [x, y] = v === 'door' ? (drs.length > 1 ? await pickTile(drs, 'どの扉を開ける？') || [] : drs[0]) : [u.x, u.y]; if (x === undefined) continue; const ki = keyItem(u, v); spend(u, ki); Snd.se('door'); if (v === 'door') { const shut = shutRooms(); setTer(x, y, '_'); await unveil(shut); await sleep(420); if (hasSk(u, 'steal')) { tire(u); await xpUI(addExp(u, 8)); } } else { setTer(x, y, 'o'); await sleep(300); await gainItem(u, c.chests[x + ',' + y]); if (hasSk(u, 'steal')) { tire(u); await xpUI(addExp(u, 12)); } } return 'acted'; }
    else if (v === 'loot') { if (await tradeUI(u, carry, true)) locked = true; } else if (v === 'free') { if (await ask(`<p>${carry.n}を放します。${carry.it.length ? '<br><span class="red">まだ持ち物が残っています。</span>' : ''}</p>`, ['放す', 'やめる']) === 0) { release(u); Snd.se('ok'); await toast(`${carry.n}は武器を捨てて去っていった`, 1000); locked = true; } }
    else if (v === 'drop') { const t = await pickTile(freeAround(u, carry), 'どこに降ろす？'); if (t) { dropUnit(u, ...t); Snd.se('step'); return 'acted'; } } else if (v === 'resc') { const t = await pickUnit(rescueTargets(u), '誰を担ぐ？'); if (t) { rescue(u, t); Snd.se('ok'); return 'acted'; } }
    else if (v === 'give') { const t = await pickUnit(giveTargets(u), '誰に預ける？'); if (t) { handOver(u, t); Snd.se('ok'); locked = true; } } else if (v === 'take') { const t = await pickUnit(takeTargets(u), '誰から引き取る？'); if (t) { handOver(t, u); Snd.se('ok'); locked = true; } }
    else if (v === 'trade') { const t = tr.length > 1 ? await pickUnit(tr, '誰と交換する？') : tr[0]; if (t && await tradeUI(u, t)) locked = true; } else if (v === 'items') { const r = await itemsUI(u); if (r === 'acted') return 'acted'; if (r) locked = true; }
    else if (v === 'mount') { u.mt = !u.mt; if (stepCost(u, u.x, u.y) >= 99) { u.mt = !u.mt; await toast('ここでは乗れない', 800); continue; } Snd.se('hoof'); o.rode = true; locked = true; sparkle(u.x, u.y, '#e8d8b0', 10); await sleep(200); }
    else if (v === 'seize') { if (S.units.some(z => z.on && z.boss && z.side === 'e' && !z.capd)) { await toast('敵将が残っている。<br>まず敵将を倒さなければ。', 1300); continue; } if (unmet().lost && await ask('<p>この章には、まだ仲間になる人がいます。<br><span class="red">制圧すると章が終わり、もう仲間にできません。</span></p>', ['制圧する', '戻る']) !== 0) continue; S.flags.seized = S.ch; Snd.jingle('win'); sparkle(u.x, u.y, '#ffe890', 26); await toast('<span class="gold">制圧！</span>', 1100); return 'acted'; }
    else if (v === 'esc') { const left = field('p').filter(z => z !== u), lord = u.id === 'yuris' || (u.carry && U(u.carry).id === 'yuris'); const cell = field('n').filter(z => z.safe && !z.by); if (lord && left.length + cell.length && await ask(`<p>ユリスが離脱すると、この章は終わります。${left.length ? `<br><span class="red">残った${left.map(z => z.n).join('、')}は敵に捕らえられます。</span>` : ''}${cell.length ? `<br><span class="red">まだ助けていない人：${cell.map(z => z.n).join('、')}</span>` : ''}</p>`, ['離脱する', '戻る'], { hot: 1 }) !== 0) continue; Snd.se('warp'); V.off.set(u.uid, { x: u.x, y: u.y, alpha: 1 }); await tween(360, k => { V.off.get(u.uid).alpha = 1 - k; }); V.off.delete(u.uid); escaped(u); if (carry && carry.side === 'n') { Snd.jingle('item'); await toast(`${carry.n}を救い出した！`, 1100); } return 'acted'; }
  }
}
async function attackFlow(u, ws, cap, target) {
  const tf = w => cap ? captureTargets(u) : targetsFor(u, it(w)).filter(t => !t.safe); const r = await forecastUI(u, ws, tf, cap, target); if (!r) return false;
  u.it = [r.w, ...u.it.filter(i => i !== r.w)]; await doFight(u, r.t, r.w, cap); return true;
}
async function staffFlow(u, st) {
  const i = st.length > 1 ? await cmdMenu(st.map(i => ({ l: it(i).n, v: i, s: i.u })), u, '杖') : st[0]; if (!i) return false; const w = it(i); const t = await pickUnit(staffTargets(u, i), `${w.n}：対象を選ぶ${w.foe ? '（効く確率は魔力の差で決まる）' : ''}`); if (!t) return false; let pos = null;
  if (w.foe && await ask(`<h2>${w.n}</h2><p>${t.n}に効く確率　<span class="gold" style="font-size:22px">${staffHit(u, t)}%</span></p>`, ['使う', '戻る']) !== 0) return false;
  if (w.fx === 'warp') { pos = await pickTile(warpTiles(u, t), 'どこへ飛ばす？'); if (!pos) return false; } await doStaff(u, i, t, pos); return true;
}
/* ---------- 戦闘・杖の実行 ---------- */
async function doFight(a, d, wi, cap) {
  hudOff(); await panTo(d.x, d.y); const bos = [a, d].find(u => u.side === 'e' && u.cry && !S.fired['cry' + u.id]); if (bos) { S.fired['cry' + bos.id] = 1; const m = Snd.now; if (bos.boss) Snd.bgm('boss'); await talk(bos.cry); if (!bos.boss) Snd.bgm(m); }
  const f = forecast(a, d, wi, cap); const log = fight(a, d, wi, cap); if (OPT.anim === 'full') await battleScene(log, a, d, f); else await battleMap(log, a, d);
  if (bos && bos.boss) Snd.bgm(S.phase === 'p' ? chap().bgm : 'enemy');
  const dead = log.killed ? U(log.killed) : null; if (dead) { if (OPT.anim === 'full' && (dead.side !== 'p' || dead.death)) { V.ghosts.push({ u: dead }); V.off.set(dead.uid, { x: dead.x, y: dead.y, alpha: 1 }); await tween(380, k => { V.off.get(dead.uid).alpha = 1 - k; }); V.off.delete(dead.uid); V.ghosts = []; }
    if (dead.death) await talk(dead.death); else if (dead.side === 'p') await farewell(dead, LAST[dead.id], `${dead.n}は${S.casual && dead.id !== 'yuris' ? '傷を負い、戦場を離れた。' : '力尽きた。'}`); else if (dead.id && dead.side === 'e' && dead.join) await talk(`${dead.id}|ここまでか……。だが、力いっぱい戦えた。悔いは、ない……。`); }
  if (log.captured) { const t = U(log.captured); if (t.boss) await talk(`${t.id}|くっ、放せ！　敵に生け捕りにされるなんて、こんな恥があるか……！`); else await toast(`${t.n}を捕らえた！`, 800); }
  for (const w of log.wup || []) { const u = U(w[0]); if (u.on) { Snd.jingle('item'); await toast(`${u.n}の${D.WTYPE[w[1]]}レベルが <span class="gold">${D.RANK[w[2]]}</span> になった！`, 1100); } }
  if (dead && dead.boss) Snd.hush(0); await xpUI(log.xp); if (log.drop) { Snd.jingle('item'); await toast(`<span class="gold">${D.items[log.drop].n}</span>を手に入れた`, 1000); }
  if (S.phase === 'p') hudOn();
}
async function doStaff(u, i, t, pos) {
  hudOff(); await panTo(t.x, t.y); sparkle(u.x, u.y, '#ffe8a0', 12); Snd.se('light'); await sleep(320); const r = useStaff(u, i, t, pos); VIS = null;
  if (r.fx === 'heal') { Snd.se('heal'); sparkle(t.x, t.y, '#a0f0c8', 20); popText(t.x, t.y, '+' + r.v, '#a0f0b8'); } else if (r.fx === 'warp') { Snd.se('warp'); await panTo(t.x, t.y); sparkle(t.x, t.y, '#b0c8ff', 24); } else if (!r.ok) { Snd.se('miss'); popText(t.x, t.y, 'MISS', '#c0d0e0'); } else { Snd.se(r.fx === 'restore' ? 'heal' : 'bad'); sparkle(t.x, t.y, '#d0a0f0', 18); popText(t.x, t.y, { sleep: '眠り', silence: '沈黙', restore: '回復' }[r.fx], '#e0c0ff'); }
  await sleep(700); if (r.broke) await toast(`${r.broke}が壊れた`, 800); if (r.wup) await toast(`${u.n}の杖レベルが <span class="gold">${D.RANK[r.wup[0][2]]}</span> になった！`, 1100); await xpUI(r.xp); if (S.phase === 'p') hudOn();
}
/* ---------- 敵・友軍フェイズ ---------- */
async function aiPhase(side) {
  const evs = beginPhase(side); hudOff(); V.danger = null; V.sight = null; V.showCur = false; if (side === 'e') { Snd.bgm('enemy'); Snd.jingle('eturn'); await banner('敵軍の番', '', '#9c3430'); } else await banner('友軍の番', '', '#3f7f40'); await phaseFx(evs);
  for (const u of S.units.filter(o => o.on && !o.by && o.side === side)) {
    if (!u.on || u.by || u.side !== side) continue; const p = aiPlan(u); const mv = p.path.length > 1; if (!mv && !p.act) { u.act = true; continue; } const vis = seen(u) || p.path.some(([x, y]) => visible(x, y)) || (p.act && ['fight', 'staff'].includes(p.act.k)); if (vis) await panTo(u.x, u.y);
    if (mv) { if (vis) { V.follow = true; await walk(u, p.path); V.follow = false; } else [u.x, u.y] = p.path[p.path.length - 1]; } if (side === 'n') VIS = null; const a = p.act;
    if (a) { if (a.k === 'fight') { await sleep(140); await doFight(u, U(a.t), u.it[a.i], false); } else if (a.k === 'staff') await doStaff(u, u.it[a.i], U(a.t)); else if (a.k === 'raze') await burnVillage(u.x, u.y); else if (a.k === 'leave') { Snd.se('warp'); u.on = false; if (u.side !== 'n') { u.act = true; continue; } S.saved = (S.saved || 0) + 1; await toast(`避難民が逃げのびた（${S.saved}人）`, 800); } }
    u.act = true; hudOff(); if (await ended()) return true;
  }
  V.showCur = true; return false;
}
const LAST = { cal: 'ごめん、なさい……。せっかく、助けて……もらったのに……。フィオに……帰りたかった、な……。', marta: 'はは……医者が、先に倒れちゃ……だめだね……。みんな……けがは、すぐに、治すんだよ……。', goz: 'へっ……これで、借りは……返したぜ……。坊主……いい王様に、なれよ……。', yuris: 'ごめん、みんな……。僕、もっと……みんなと、一緒にいたかった……。', gareth: '殿下……申し訳、ございませぬ……。どうか、どうか、生きて……くだされ……。', miley: 'うそでしょ……。あたし、まだ……村に、帰ってないのに……。', orgh: 'すまない……。先に、休む……。みんなは……生きろ……。', elna: 'ユリス……ごめんね。一緒に……夜明けを、見たかったな……。', rent: '師匠……ごめんなさい……。僕、ちゃんと……騎士に、なれましたか……？', nagi: 'ちぇっ、しくじっちゃった……。まだ、給料……もらって、ないのに……。', vict: 'へっ……俺も、焼きが回ったな……。約束の麦酒……お前らで、飲んでくれ……。', rosetta: '悔しい……！　あたし、まだ……やりたいことが、いっぱい、あるのに……。', bram: 'みなさん……無事、ですか……？　よかった……。おれ、ちゃんと、守れた……。', fana: '一座のみんなが……見える……。わたし、もう一度……みんなと、踊るね……。', isane: '負けた、か……。不思議だ……。もっと、お前たちと……いたかった……。', therese: 'どうか……この子だけは、助けてください……！　空へ……帰して、あげて……。', theod: 'まだ、償いが……終わって、いないのに……。みなさん、あとを……頼みます……。', ragnar: '陛下……今、そちらへ……お詫びに、参ります……。師匠……お先に……。', yona: '母さん、ごめん……。僕、谷に……帰れそうに、ないや……。' };
/* 戦場で話しかけないまま章を終えたとき、章の終わりに加わる者の会話 */
const LATE = {
  marta: `*|戦いが終わっても、東の門の手前では、一人の女が、休まずにけが人の手当てを続けていた。町の医者、マルタだ。
yuris|あの、手伝います！　何をすればいいですか？
marta|助かるよ！　じゃあ、そこの水をくんできておくれ！　……って、あんた、王子様じゃないか！　王子様に水くみなんて、させられないよ！
yuris|気にしないでください。この人たちを助けたいのは、僕も同じですから。
marta|……変わった王子様だねえ。でも、うれしいよ。町を追い出されてから、ずっと腹が立って、心細かったんだ。
marta|決めた！　あたしも連れていっておくれ。あんたたち、けがをしても我慢しそうな顔ばかりだ。心配で、放っておけないよ！
yuris|ありがとうございます、マルタさん！　お医者さんが来てくれたら、みんな安心して戦えます！`,
  goz: `*|戦いが終わると、ゴズがユリスの所へやって来た。何か頼みたいことがあるのに、ひどく言いにくそうにしている。
goz|あー……坊主。その、なんだ。……俺を、お前の軍に入れてくれねえか。
yuris|えっ、いいの！？　でも、帝国軍のほうは？
goz|とっくに逃げ出してきた！　もう戻る気はねえ。フィオの村で自分がしたことを思い出すと、情けなくて、夜も眠れねえんだよ。
miley|……あたしは、まだ怒ってるからね。村のみんながどれだけ怖い思いをしたか、わかってるの？
goz|ああ。……すまなかった。許してくれとは言わねえ。その代わり、俺の鎧で、お前たちを守らせてくれ！
miley|……わかった。じゃあ、ちゃんと働いてよね！　逃げたりしたら、あたしが承知しないから！
yuris|よろしく、ゴズ！　君が一緒に戦ってくれて、すごくうれしいよ！`,
  cal: () => `*|城を取り返したあと、ユリスたちは、奥の牢で一人の若者を見つけた。フィオの村のカルだ。ベルゲン砦が襲われたあと、この城へ移されていたのだ。
cal|ユリス様……！　オルグも……！　俺、もう誰も来ないんだって、あきらめかけてました……！
orgh|カル……！　遅くなって、すまない。本当に、すまない……！
yuris|ごめんよ、カル。砦で助けられなかったこと、ずっと気になってたんだ。生きていてくれて、本当によかった！
cal|二人とも、謝らないでください！　こうして来てくれて、俺、すごくうれしいんです！${calTobi()}
cal|お願いです、俺も一緒に戦わせてください！　弓なら使えます。今度は、俺が誰かを助ける番です！
yuris|うん、わかった。一緒に行こう、カル！`,
  nagi: `*|戦いが終わると、丘のかげから、一人の少女が飛び出してきた。両手を上げて、慌てている。
nagi|待って、斬らないで！　あたしはナギ。山賊じゃないよ！　あいつらが村から盗んだ麦を、取り返しに来ただけ！
yuris|取り返しに？　……もしかして、村の人たちに返すつもりだったのかい？
nagi|う、うん。でも、山賊だらけで、怖くて動けなかったんだ。あんたたちが来てくれて、助かったよ！
yuris|それなら、僕たちと同じだね。よかったら、力を貸してくれないか？
nagi|えっ、あたしは盗賊だよ？　捕まえないの？　……へへっ、変わってるね、あんた！　いいよ、仲間になってあげる！　鍵を開けるのは、まかせといて！`,
  vict: `*|砦の外へ出たユリスたちを、傷だらけの男が追いかけてきた。ユリスたちが忍びこんだすきに、自分で牢を抜け出してきたのだ。
vict|おーい、待ってくれ！　俺も、あの牢に捕まってたんだ！
yuris|えっ……！　置いてきてしまって、ごめん！　けがは、大丈夫なのか！？
vict|謝るなよ！　お前らが忍びこんでくれなきゃ、逃げるすきなんかなかった。おかげで助かったぜ！
vict|俺はヴィクト。帝国に雇われてた傭兵だ。「村を焼け」って命令を断ったら、牢に放りこまれちまったのさ。
vict|この恩は、必ず返す！　剣の腕には自信があるんだ。一緒に戦わせてくれ！`,
  rosetta: `*|砦の外へ出たユリスたちの所へ、一人の少女が、息を切らして走ってきた。牢番のすきを見て、自分で逃げ出してきたのだ。
rosetta|ちょっと、待ちなさいよ！　あたしも、あの牢にいたの！　置いていくなんて、ひどいじゃない！
yuris|ご、ごめん！　無事でよかった……！　一人で逃げてきたのかい？
rosetta|そうよ！　もう、怖くて怖くて……じゃなくて！　あんな牢番、あたしの敵じゃないわ！
rosetta|あたしはロゼッタ。帝国の学院から逃げ出した魔道士よ。三十八日も閉じこめられて、もう頭にきてるの！
rosetta|あなたたち、帝国と戦ってるんでしょ？　だったら、あたしも連れていって！　魔法なら、誰にも負けないんだから！`,
};
/* ---------- 決着 ---------- */
async function victory() {
  hudOff(); clearRange(); V.danger = null; const c = chap(), n = S.ch; Snd.bgm(null); if (n === 7) await dawnBreak(); Snd.jingle('win'); await banner('勝利', `${S.turn}ターンで達成`, '#b8862c'); await thankVillages(); const rew = c.reward ? c.reward() : [], had = bondsOn(); if (c.legacy) c.legacy(); const tied = bondsOn().filter(b => !had.includes(b)), r = finishChapter(); await fade(true); V.on = false; V.lit = null; V.layer = []; V.sky = undefined; V.wake = 0; $('fade').classList.remove('on'); Snd.bgm(n === 7 ? 'ending' : 'prep');
  const hasR = () => S.units.some(u => u.id === 'ragnar' && !u.dead) || r.joined.includes('ragnar');
  for (const id of r.late) { await talk(val(LATE[id]), { bg: c.scene }); await joinCard(id); }
  for (const id of r.joined) { joinAt(id); await talk({ isane: `isane|私の負けだ。負けた者は、勝った者の言うことを聞く。……さあ、言え。次は、誰を斬ればいい？
yuris|誰も斬らなくていいよ！　それより、お腹は空いてない？　まずは、一緒にご飯を食べよう！
isane|め、飯……？　……変な大将だ。だが……そういえば、腹は減っている。`, yona: `yona|ぼ、僕、帝国の荷車を引いてたんですよ。それなのに……村へ、連れて帰ってくれるんですか？
yuris|もちろんだよ！　君の村の人たちに頼まれて、迎えに来たんだ。みんな、君の帰りを待ってるよ。
yona|みんなが……！？　うっ、うう……ありがとうございます！　僕、恩返しがしたいです！`, ragnar: `ragnar|殺してくれ……。私は、国を裏切った男だ。生きている価値などない。
gareth|馬鹿なことを言うな！　王都の者たちが、お前のおかげで生き延びたことを、わしらはもう知っておる！　死なせてたまるか！
ragnar|師匠……！　……わかりました。この命、もう一度、アルディアのために使わせてください！` }[id], { bg: c.scene }); await joinCard(id); }
  let post = typeof c.post === 'function' ? c.post() : c.post; if (c.alt) post = post.replace('@ragnar', hasR() ? c.alt.y : c.alt.n);
  { const w = talk(post, { bg: n === 7 ? 'dawn' : c.scene, keep: true }); if (n === 7) skyTalk(); await w; } const got = [`軍資金 +${(c.fund || 0).toLocaleString()} G`]; S.gold += c.fund || 0; for (const w of rew) { if (w.gold) S.gold += w.gold; if (w.item) S.convoy.push(mkItem(w.item)); got.push(`${w.s}${w.item ? `：${D.items[w.item].n}` : ''}${w.gold ? `　+${w.gold.toLocaleString()} G` : ''}`); }
  if (r.got.length) got.push(`捕虜から接収：${r.got.map(k => D.items[k].n).join('、')}`); if (r.left.length) got.push(`<span class="red">敵に捕らえられた者：${r.left.map(k => U(k).n).join('、')}</span>`); const tw = S.units.filter(u => u.side === 'p' && !u.dead && tired(u)); if (tw.length) got.push(`疲れ切った者：${tw.map(u => u.n).join('、')}`);
  const ready = n === 7 ? [] : PAIRS.filter(p => pairReady(p, nextChapter(n))); if (ready.length) got.push(`<br><span class="gold">次の野営で語らう二人</span>`, ...ready.map(pairNames));
  if (tied.length) got.push(`<br><span class="gold">結ばれた縁</span>`, ...tied.map(b => `<span class="${b.bad ? 'red' : 'blue'}">${b.n}</span><br><small>${bondText(b)}</small>`));
  if ([GAIDEN1, GAIDEN2].includes(nextChapter(n))) got.push('<br><span class="gold">外伝への道が開いた</span>');
  if (n !== 7) await ask(`<h2>${c.t}　完</h2><p>${got.join('<br>')}</p>`, ['先へ進む']);
  if (n === 6) { const y = Uc('yuris'); addItem(y, mkItem('regalia')); Snd.jingle('item'); await toast('ユリスは<span class="gold">王剣アルディオン</span>を手に入れた', 1500); await promoUI(y, promote(y)); }
  $('story').hidden = true; if (n === 7) { if (!S.trial) store('clear', '1'); await endingScreen(); return; } await fade(true); setupChapter(nextChapter(n)); S.phase = 'story'; turnStack = []; runChapter().catch(oops); return never();
}
async function defeat() {
  hudOff(); Snd.bgm(null); Snd.jingle('lose'); await banner('敗北', '', '#4a3a4a'); const can = S.rew > 0 && turnStack.length; const o = [...(can ? [`巻き戻す（残り${S.rew}回）`] : []), 'この章をやり直す', '題字へ']; const r = o[await ask('<h2>灯は、まだ消えていない</h2><p>もう一度、立ち上がりますか？</p>', o)];
  if (r.startsWith('巻き戻す')) { await rewind(true); return defeat(); } if (r === 'この章をやり直す') { const q = parseSave(load_(sk('chap'))); if (q && q.S.ch === S.ch && q.S.gid === S.gid) { await fade(true); loadState(q); return never(); } } await fade(true); titleScreen(); return never();
}
async function endingScreen() {
  await fade(true); resetUI(); const p = $('page'); p.hidden = false; p.scrollTop = 0; Snd.bgm('ending'); const al = D.playable.map(id => S.units.find(u => u.id === id && u.side === 'p')).filter(Boolean); const mvp = al.slice().sort((a, b) => b.kills - a.kills)[0], tot = S.turns.reduce((a, b) => a + (b || 0), 0);
  p.innerHTML = `<canvas class="bg" width="320" height="180"></canvas><div class="end"><div><h1>残照のアルディア</h1><p style="margin-top:14px">――それから</p></div>${al.map(u => { const c = D.chars[u.id]; return `<div class="ep"><canvas width="96" height="96" data-f="${u.id}"></canvas><div>${u.dead ? `<div class="dim">${u.n}</div><p>${u.n}は、この戦いで命を落とした。${u.id === 'elna' ? 'フィオの村の礼拝堂に' : '王都が見える丘に'}、名前を刻んだ石がある。ユリスは夕暮れになると、そこに灯をともし、その日の出来事を話して聞かせたという。</p>` : `<div class="gold">${c.ep[0]}　<span style="white-space:nowrap">${u.n}</span></div><p>${c.ep[1]}</p>`}<small class="dim">Lv${u.lv}　撃破 ${u.kills || 0}　捕獲 ${u.caps || 0}</small></div></div>`; }).join('')}${bondsOn().some(b => bondText(b, 'e')) ? `<div><h1 style="font-size:26px">結んだ縁</h1></div>${bondsOn().filter(b => bondText(b, 'e')).map(b => `<div class="bond"><div class="${b.bad ? 'red' : 'gold'}">${b.n}</div><p>${bondText(b, 'e')}</p></div>`).join('')}` : ''}${pairEnds().length ? `<div><h1 style="font-size:26px">二人のその後</h1></div>${pairEnds().map(p => `<div class="bond"><div class="gold">${pairNames(p)}</div><p>${p.e}</p></div>`).join('')}` : ''}<div class="mid"><p>総ターン数　${tot}</p><p>最多撃破　${mvp.n}（${mvp.kills}）</p><p>倒れた仲間　${S.casual ? 'なし（撤退あり）' : al.filter(u => u.dead).length + '人'}</p></div><div class="mid"><h1 style="font-size:36px">完</h1><p style="margin-top:12px">最後まで遊んでくださり、ありがとうございました。</p></div><div><button class="btn hot" id="toT">題字へ戻る</button></div></div>`;
  p.querySelectorAll('[data-f]').forEach(c => { if (ART.on) c.width = c.height = 288; drawTo(c, portrait(c.dataset.f)); }); skyEnd(p.querySelector('.bg'), p); Snd.amb('field'); sleep(1500).then(() => Snd.se('toll')); $('fade').classList.remove('on'); p.onclick = async e => { if (e.target.id === 'toT') { Snd.se('ok'); await fade(true); titleScreen(); } };
}
/* ---------- 起動 ---------- */
Snd.early();
$('bEnd').onclick = () => emit({ t: 'end' }); $('bNext').onclick = () => emit({ t: 'next' }); $('bMenu').onclick = () => emit({ t: 'menu' }); $('bDanger').onclick = () => emit({ t: 'danger' });
cv.addEventListener('pointerdown', () => { if (!waiter && V.on) ffwd = true; }); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { if (!B.on) ffwd = false; });
addEventListener('pointerdown', () => Snd.init(), { once: true, capture: true });
document.addEventListener('visibilitychange', () => { Snd.sleepy(document.hidden); if (document.hidden) { if (OPT.bgm) { const b = OPT.bgm; OPT.bgm = 0; Snd.vol(); OPT.bgm = b; } } else Snd.vol(); });
const boot = () => { resize(); requestAnimationFrame(draw); titleScreen(); };
(document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]) : Promise.resolve()).then(boot);
