'use strict';
/* ============================================================
 * 章を選んで始める（試し遊び用）
 * 仲間・レベル・武器・軍資金・縁を、その章に着いたころの目安でそろえる。何度始めても同じ強さになる
 * 記録は S.trial の印で分け、「つづきから」の本来の記録には触れない（game.js の sk）
 * ============================================================ */
const ORDER = [0, 1, GAIDEN1, 2, 3, 4, 5, GAIDEN2, 6, 7]; // 遊ぶ順
/* w: その章で仲間になる人　g: 縁を結んだときだけ仲間になる人　lv: その章に着くころのレベル（10を超えた分は上級職）　good／bad: その章で結ぶ縁 */
const ROAD = {
  0: { w: ['yuris', 'gareth', 'miley', 'orgh', 'elna', 'rent'], lv: 1, good: { goz: 1 }, bad: { tax: 1 } },
  1: { w: ['nagi'], lv: 3, good: { valley: 1 } },
  [GAIDEN1]: { w: [], g: ['yona'], lv: 5, good: { grain: 4 } },
  2: { w: ['vict', 'rosetta', 'bram'], lv: 5, good: { quiet: 1, cal: 1, tobi: 1 }, bad: { loud: 1 } },
  3: { w: ['fana', 'isane'], lv: 6, good: { lamps: 1 } },
  4: { w: ['theod', 'therese', 'marta'], g: ['cal', 'goz'], lv: 8, good: { people: 7 }, bad: { people: 0 } },
  5: { w: ['cal'], lv: 9, good: { knights: 3 }, bad: { knights: 0 } },
  [GAIDEN2]: { w: [], lv: 10, good: { hostage: 3 } },
  6: { w: ['ragnar'], lv: 11 },
  7: { w: [], lv: 13 },
};
const ARMS = { sword: ['silversword', 'steelsword', 'ironsword'], lance: ['silverlance', 'steellance', 'ironlance'], axe: ['silveraxe', 'steelaxe', 'ironaxe'], bow: ['silverbow', 'steelbow', 'ironbow'], fire: ['volcan', 'thunder', 'fire'], light: ['saint', 'light'], dark: ['shadow'], staff: ['physic', 'mend', 'heal'] };
/* 成長率の見込みどおりに育てる（運の差が出ないように） */
function growTo(u, lv) { const n = Math.min(20, lv) - u.lv; if (n <= 0) return; const g = D.chars[u.id].gr; D.STATS.forEach((k, i) => { u.st[k] = Math.max(u.st[k], Math.min(D.CAP[k], u.st[k] + Math.round((g[i] || 0) * n / 100))); }); u.lv += n; u.hp = u.st.hp; }
function trialGame(ch, o) {
  newGame({ hard: o.hard, casual: 1 }); S.gid = Date.now(); S.trial = 1; const at = ORDER.indexOf(ch), past = ORDER.slice(0, at), lv = ROAD[ch].lv;
  for (const n of past) {
    S.gold += Math.round((CH[n].fund || 0) * 0.6 / 100) * 100; Object.assign(S.flags, o.good ? ROAD[n].good : ROAD[n].bad);
    for (const id of ROAD[n].w.concat(o.good && ROAD[n].g || [])) if (!D.hold.includes(id)) joinAt(id);
  }
  if (ch === GAIDEN1) S.flags.valley = 1; if (ch === GAIDEN2) S.flags.knights = S.flags.knights || 1; // 外伝へ進む条件
  for (const u of S.units) {
    const top = u.lv; growTo(u, Math.min(10, lv)); if (lv > 10 && canPromo(u)) promote(u); if (cls(u).adv && lv > 10) growTo(u, lv - 10);
    if (ch === 7 && u.id === 'yuris') { u.it.unshift(mkItem('regalia')); promote(u); growTo(u, 3); }
    if (lv < 5) continue; const w = wtypes(u)[0], up = lv >= 9 ? 2 : 1; if (top < 10) for (const t of cls(u).w) u.wr[t] = Math.max(u.wr[t] || 0, Math.min(3, (D.chars[u.id].wr[t] || 0) + up));
    const best = (ARMS[w] || []).find(i => canUse(u, mkItem(i))); if (best && !u.it.some(i => i.id === best)) { u.it.unshift(mkItem(best)); while (u.it.length > MAXITEM) S.convoy.push(u.it.pop()); }
  }
  for (const u of S.units) u.hp = u.st.hp; if (at > 0) for (const i of ['vuln', 'vuln', 'vuln', 'antidote', ...(lv >= 8 ? ['elixir', 'sdrink'] : [])]) S.convoy.push(mkItem(i));
  setupChapter(ch); S.phase = 'story'; if (!o.story) { for (const id of (campOf(chap()) || { join: [] }).join.concat(joinOf(chap()))) joinAt(id); S.phase = 'prep'; autoDeploy(); }
}
async function pickUI() {
  const o = Object.assign({ hard: 0, good: 1, story: 1 }, JSON.parse(load_('pick') || '{}')), last = parseSave(load_('t.auto'));
  const seg = (k, l) => `<span class="seg">${l.map(([v, n]) => `<button data-k="${k}" data-v="${v}" class="${o[k] === v ? 'on' : ''}" aria-pressed="${o[k] === v}">${n}</button>`).join('')}</span>`;
  return new Promise(r => {
    const m = modal('', { mw: 760 }), end = () => { m.close(); r(); };
    const render = () => { const y = m.w.querySelector('.wb')?.scrollTop || 0; m.w.innerHTML = win('章を選んで始める', `<p class="dim note">仲間と強さは、その章に着いたころの目安でそろえます。「つづきから」の記録は変わりません。</p><div class="set pick"><span>始める所</span>${seg('story', [[1, '章の頭'], [0, '出撃準備']])}<span>これまでの縁</span>${seg('good', [[1, '結んだ'], [0, '結んでいない']])}<span>難易度</span>${seg('hard', [[0, '通常'], [1, '難関']])}</div>${last ? `<button class="irow re" data-n="last"><span class="gold">▶</span><span>前に選んだ章のつづき${'<br>' + saveLabel(last)}</span><span></span></button>` : ''}<div class="list two">${ORDER.map(n => `<button class="irow pk" data-n="${n}"><span>${CH[n].t}　${CH[n].n}</span><small>${ROAD[n].lv > 10 ? `上級Lv${ROAD[n].lv - 10}` : `Lv${ROAD[n].lv}`}ほど</small></button>`).join('')}</div>`, xBtn()); m.w.querySelector('.wb').scrollTop = y; };
    render(); m.l.onclick = async e => {
      const k = e.target.closest('[data-k]'), n = e.target.closest('[data-n]'); if (k) { o[k.dataset.k] = +k.dataset.v; store('pick', JSON.stringify(o)); Snd.se('ok'); render(); return; }
      if (n) { m.l.onclick = null; Snd.se('ok'); await fade(true); if (n.dataset.n === 'last') return loadState(last); resetUI(); $('fade').classList.add('on'); V.mapch = -1; VIS = null; turnStack = []; trialGame(+n.dataset.n, o); runChapter().catch(oops); return; }
      if (e.target === m.l || e.target.closest('[data-x]')) { Snd.se('no'); end(); }
    };
  });
}
