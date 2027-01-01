// 疲労：四章から始まる。人数が足りないときは、足りない分だけ疲れた者も出撃できる
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok ' : 'NG ', n, x === undefined ? '' : JSON.stringify(x)); };
  const open = async (w, h) => { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => { bad++; console.log('ERR', e.message); }); await p.addInitScript(() => localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'map', spd: 20, zoom: 0, autoend: 0 }))); await p.goto(process.env.ARDIA_URL || 'http://localhost:8123/ardia/'); await p.waitForTimeout(500); return p; };
  /* 章 n の出撃準備まで進める。worn は疲れ切った状態にする人 */
  const prep = async (p, n, ids, worn, phase = 'story') => {
    await p.evaluate(([n, ids, worn, phase]) => { window.TX = []; if (!window.t0) { window.t0 = talk; talk = (s, o) => { TX.push(s); return t0(s, o); }; } resetUI(); newGame({ casual: 1 }); S.rng = 3; S.gid = 1; for (const id of ids) joinAt(id); setupChapter(n); for (const id of worn) Uc(id).ft = 99; S.phase = phase; runChapter(); }, [n, ids, worn, phase]);
    for (let i = 0; i < 400; i++) { if (await p.evaluate(() => S.phase === 'prep' && !$('page').hidden && !!document.querySelector('[data-t=go]') && $('modal').hidden)) return true; await p.evaluate(() => { if (!$('talk').hidden) $('tskip').click(); else if (document.querySelector('.tcard')) document.querySelector('.tcard').click(); else if (!$('modal').hidden) { const q = $('modal').lastElementChild?.querySelector('button'); if (q) q.click(); } }); await p.waitForTimeout(50); } return false; };
  const tap = async (p, id) => { await p.evaluate(id => document.querySelector(`[data-u="${Uc(id).uid}"]`).click(), id); await p.waitForTimeout(1300); return p.evaluate(id => Uc(id).on, id); };
  const five = ['yuris', 'gareth', 'miley', 'orgh', 'elna', 'rent', 'nagi'], ten = [...five, 'vict', 'rosetta', 'bram'], all = [...ten, 'fana', 'isane'];
  const p = await open(1280, 720);
  const r = await p.evaluate(ids => [0, 1, 8, 2, 3, 4, 5, 9, 6, 7].map(n => { resetUI(); newGame({ casual: 1 }); S.rng = 3; for (const id of ids) joinAt(id); for (const u of S.units) u.ft = 5; setupChapter(n); autoDeploy(); const g = Uc('gareth'), e = Uc('elna'), f = S.units.find(u => u.side === 'e'), a = [g.ft, e.ft]; f.on = true; f.x = g.x + 1; f.y = g.y; fight(g, f, eqw(g), false); g.hp = 1; useStaff(e, stavesOf(e)[0], g); return [n, a[0], g.ft - a[0], e.ft - a[1]]; }), five);
  const at = n => r.find(q => q[0] === n);
  ok('一〜三章と外伝一では、前からの疲労も消え、増えない', [0, 1, 8, 2].every(n => at(n)[1] === 0 && at(n)[2] === 0 && at(n)[3] === 0), r);
  ok('四章は0から始まり、増える', at(3)[1] === 0 && at(3)[2] > 0 && at(3)[3] > 0);
  ok('五章からは、前の章の疲労が残る', [4, 5, 9, 6, 7].every(n => at(n)[1] === 5 && at(n)[2] > 0));
  ok('二章の準備', await prep(p, 1, five, [])); ok('二章の一覧に疲労が出ない', await p.evaluate(() => !/疲労/.test(document.getElementById('pS').innerText)));
  ok('四章の準備', await prep(p, 3, ten, ten)); ok('四章の野営で疲労を教える', await p.evaluate(() => TX.some(t => /この章から、戦ったり杖を使ったりすると/.test(t))));
  ok('前の版の記録も四章は0から', await p.evaluate(() => roster().every(u => !u.ft)));
  // 五章は10枠。12人のうち4人が疲れ切っていると、元気なのは8人なので、2人まで出せる
  for (const [w, h, n] of [[1280, 720, ''], [390, 844, '-tall']]) {
    const q = n ? await open(w, h) : p, worn = ['gareth', 'miley', 'orgh', 'elna']; ok('五章の準備' + n, await prep(q, 4, all.slice(0, 11), worn));
    const base = await q.evaluate(() => [chap().deploy.length, roster().filter(u => u.on).length, spareSeats(), document.querySelector('#pS .gold.note')?.innerText]); ok('足りない人数を知らせる' + n, base[2] === base[0] - base[1] && base[2] > 0 && /あと/.test(base[3] || ''), base);
    await q.screenshot({ path: 'fatigue' + n + '.png' }); const on = []; for (const id of worn) on.push(await tap(q, id));
    ok('足りない分だけ出せる' + n, on.filter(Boolean).length === base[2] && on.slice(0, base[2]).every(Boolean), on); ok('枠がちょうど埋まる' + n, await q.evaluate(() => roster().filter(u => u.on).length === chap().deploy.length));
    ok('外せばまた出せる' + n, !(await tap(q, worn[0])) && await tap(q, worn[3])); }
  ok('人数が足りるとき', await prep(p, 4, all, ['gareth'])); ok('疲れた者は出せない', !(await tap(p, 'gareth')) && await p.evaluate(() => spareSeats() === 0));
  await b.close(); process.exit(bad ? 1 : 0);
})();
