// あとから加わる三人（カル・マルタ・ゴズ）：縁と話しかけによる加入の道すじ、二重に加わらないこと、結末の文
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok ' : 'NG ', n, v || x === undefined ? '' : JSON.stringify(x)); };
  const open = async (w = 1280, h = 720, hold) => { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => { bad++; console.log('ERR', e.message); }); await p.addInitScript(() => localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'map', spd: 20, zoom: 0, autoend: 0 }))); await p.goto(process.env.ARDIA_URL || 'http://localhost:8123/ardia/'); await p.waitForSelector('[data-a=new]'); await p.evaluate(hold => { window.TX = []; window.JC = []; const t0 = talk, j0 = joinCard; talk = (s, o) => { TX.push(s); return t0(s, o); }; joinCard = id => { JC.push(id); return j0(id); };  if (!hold) { D.hold = []; if (!D.playable.includes('marta')) D.playable.push('marta'); } }, hold); return p; };
  const ten = ['yuris', 'gareth', 'miley', 'orgh', 'elna', 'rent', 'nagi', 'vict', 'rosetta', 'bram'];
  const go = async (p, f, ms = 20000) => { for (let i = 0; i < ms / 50; i++) { if (await p.evaluate(f)) return true; await p.evaluate(() => { if (!$('talk').hidden) $('tskip').click(); else if (document.querySelector('.tcard')) document.querySelector('.tcard').click(); else if (document.querySelector('.jcard')) document.querySelector('.jcard').click(); }); await p.waitForTimeout(50); } return false; };
  const story = async (p, n, flags, ids = ten) => { await p.evaluate(([n, flags, ids]) => { TX.length = JC.length = 0; resetUI(); newGame({ casual: 1 }); S.rng = 3; S.gid = 1; for (const id of ids) joinAt(id); Object.assign(S.flags, flags); setupChapter(n); S.phase = 'story'; runChapter(); }, [n, flags, ids]); return go(p, () => S.phase === 'prep' && !$('page').hidden && !!document.querySelector('[data-t=go]')); };
  const fight = (p, n, flags, ids = ten) => p.evaluate(([n, flags, ids]) => { TX.length = JC.length = 0; resetUI(); newGame({ casual: 1 }); S.rng = 3; S.gid = 1; for (const id of ids) joinAt(id); Object.assign(S.flags, flags); setupChapter(n); autoDeploy(); commitDeploy(); S.phase = 'p'; S.turn = 1; S.started = 1; }, [n, flags, ids]);
  const count = (p, id) => p.evaluate(id => S.units.filter(u => u.id === id && u.side === 'p').length, id);
  const early = async () => {
    const p = await open();
    ok('五章の頭：助けたカルが加わる', await story(p, 4, { cal: 1, tobi: 1 }) && await p.evaluate(() => JC.join() === 'cal,theod' && TX.some(t => /約束するよ、ミレイ/.test(t) && !/トビのことも/.test(t)))); ok('カルは一人だけ', await count(p, 'cal') === 1);
    ok('トビを助けていないときは、無事を伝える', await story(p, 4, { cal: 1 }) && await p.evaluate(() => TX.some(t => /トビのことも、もう心配いりません/.test(t))));
    ok('麦の礼のあとにカルが来る', await story(p, 4, { cal: 1, grain: 4 }) && await p.evaluate(() => TX.findIndex(t => /谷からパン/.test(t)) === 0 && /約束するよ、ミレイ/.test(TX[1])));
    ok('助けられなかったカルは、五章では来ない', await story(p, 4, { tobi: 1 }) && await count(p, 'cal') === 0);
    ok('六章の頭：前の版の記録でも加わる', await story(p, 5, { cal: 1 }) && await count(p, 'cal') === 1 && await p.evaluate(() => !S.units.some(u => u.id === 'cal' && u.side === 'n')));
    ok('加わったカルは六章で重ならない', await story(p, 5, { cal: 1 }, [...ten, 'cal']) && await count(p, 'cal') === 1 && await p.evaluate(() => JC.length === 0));
    ok('四章の野営は元のまま', await story(p, 3, {}) && await p.evaluate(() => TX.some(t => /この章から、戦ったり杖/.test(t)))); await p.close();
  };
  const field5 = async () => {
    const p = await open(); await fight(p, 4, { goz: 1 });
    ok('マルタは誰でも話せる', await p.evaluate(() => { const m = S.units.find(u => u.id === 'marta'); return m.on && m.side === 'n' && joinTalkers(m) === '*' && !unmet().lost; }));
    ok('マルタの居場所を、始めに教える', await p.evaluate(() => chap().events.some(e => e.t === 1 && /けが人の手当てをしてる/.test(e.s))));
    await p.evaluate(() => { $('page').hidden = true; $('fade').classList.remove('on'); resize(); V.on = true; for (const [i, e] of chap().events.entries()) if (e.t === 1) S.fired['ev' + i] = 1; battleMain(); }); await go(p, () => !!waiter && !$('hud').hidden);
    await p.evaluate(() => { const m = S.units.find(u => u.id === 'marta'), y = Uc('yuris'); y.x = m.x + 1; y.y = m.y; centerOn(y.x, y.y); actions(y, {}); }); await p.waitForTimeout(300); await p.screenshot({ path: 'recruit-marta-map.png' });
    await p.evaluate(() => [...document.querySelectorAll('#cmd button')].find(q => /話す/.test(q.textContent)).click()); await p.waitForTimeout(1500); await p.evaluate(() => { for (let i = 0; i < 4; i++) $('talk').click(); }); await p.waitForTimeout(700); await p.screenshot({ path: 'recruit-marta-talk.png' });
    ok('話すとマルタが加わる', await go(p, () => JC.includes('marta')) && await count(p, 'marta') === 1 && await p.evaluate(() => canUse(Uc('marta'), Uc('marta').it[0]) && stavesOf(Uc('marta')).length === 2));
    const end = (id, x) => p.evaluate(([id, x]) => { S.turn = 4; for (const { e } of dueEvents('p')) if (e.spawn) spawn(e.spawn); const z = S.units.find(u => u.id === 'goz'), had = !!z; if (x === 'dead') { z.on = false; z.dead = true; } chap().legacy(); const g = finishChapter(); return [had, g.late.join()]; }, [id, x]);
    await fight(p, 4, { goz: 1 }); const a = await end(); ok('ゴズとマルタは章の終わりに加わる', a[0] && a[1] === 'marta,goz' && await count(p, 'goz') === 1, a);
    await fight(p, 4, { goz: 1 }); const d = await end(0, 'dead'); ok('倒れたゴズは加わらない', d[1] === 'marta', d);
    await fight(p, 4, {}); const n = await end(); ok('縁がなければゴズは来ない', !n[0] && n[1] === 'marta', n);
    await fight(p, 4, { goz: 1 }, [...ten, 'goz', 'marta', 'cal']); const t = await end(); ok('加わったあとは重ならない', t[1] === '' && await count(p, 'goz') === 1 && await p.evaluate(() => !S.units.some(u => u.id === 'marta' && u.side === 'n')), t); await p.close();
  };
  /* 絵が届くまで出さない人がいるあいだは、地図にも、章の終わりにも、試し遊びにも出ない */
  const held = async () => { const p = await open(1280, 720, 1), h = await p.evaluate(() => D.hold.slice()); if (h.includes('marta')) { await fight(p, 4, {}); ok('絵を待つマルタは出ない', await p.evaluate(() => !S.units.some(u => u.id === 'marta') && !D.playable.includes('marta') && !finishChapter().late.length)); await p.evaluate(() => trialGame(6, { good: 1, hard: 0, story: 0 })); ok('試し遊びにも出ない', await count(p, 'marta') === 0 && await count(p, 'cal') === 1 && await count(p, 'goz') === 1); await p.evaluate(() => trialGame(6, { good: 0, hard: 0, story: 0 })); ok('縁がない試し遊びは、カルだけ', await count(p, 'cal') === 1 && await count(p, 'goz') === 0); } await p.close(); };
  const field6 = async () => {
    const p = await open(); await fight(p, 5, {}); ok('六章の牢にカルがいる', await p.evaluate(() => { const c = S.units.find(u => u.id === 'cal'); return c && c.on && c.side === 'n' && !!c.safe; }));
    const jail = who => p.evaluate(who => { const fx = []; chap().acts.find(a => a.id === 'jail').do(Uc(who), fx); return [fx.filter(f => f.k === 'talk').map(f => f.s).join('\n'), fx.filter(f => f.k === 'join').length, Uc('cal').on, Uc('cal').side]; }, who);
    const y = await jail('yuris'); ok('牢を開けるとカルが加わる（ユリス）', /君のことが気になって/.test(y[0]) && /トビも、無事/.test(y[0]) && y[1] === 1 && y[2] && y[3] === 'p', y.slice(1)); ok('章の終わりに重ならない', await p.evaluate(() => finishChapter().late.length === 0) && await count(p, 'cal') === 1);
    await fight(p, 5, { tobi: 1 }); const o = await jail('gareth'); ok('ほかの人が開けても加わる', !/気になって/.test(o[0]) && !/トビも/.test(o[0]) && o[1] === 1);
    await fight(p, 5, {}); ok('牢を開けなくても、章の終わりに加わる', await p.evaluate(() => finishChapter().late.join() === 'cal'));
    await fight(p, 5, { cal: 1 }, [...ten, 'cal']); ok('助けていれば牢にはいない', await p.evaluate(() => S.units.filter(u => u.id === 'cal').length === 1)); await p.close();
  };
  const last = async () => {
    for (const [w, h] of [[1280, 720], [390, 844]]) {
      const p = await open(w, h); await p.evaluate(() => { newGame({ casual: 1 }); for (const id of D.playable) joinAt(id); S.turns = [8]; Object.assign(S.flags, { goz: 1, cal: 1, tobi: 1 }); S.ch = 7; endingScreen(); }); await p.waitForTimeout(1200);
      ok(w + '：結末に三人が出て、ゴズの縁は重ねない', await p.evaluate(() => { const t = $('page').innerText; return /フィオの猟師/.test(t) && /診療所/.test(t) && /頭を下げて謝った/.test(t) && !/借りを作らねえ主義/.test(t) && document.documentElement.scrollWidth <= innerWidth; }));
      ok(w + '：カルを失ったとき、帰郷の文に出さない', await p.evaluate(() => { Uc('cal').dead = true; const t = bondText(BONDS.find(b => b.id === 'free'), 'e'); return !/カル/.test(t) && /トビと一緒に/.test(t); }));
      ok(w + '：仲間でないゴズの縁は出る', await p.evaluate(() => { S.units = S.units.filter(u => u.id !== 'goz'); return /借りを作らねえ主義/.test(bondText(BONDS[0], 'e')); }));
      await p.evaluate(() => { resetUI(); $('page').hidden = true; for (const i of ['marta', 'goz', 'cal']) joinAt(i); OPT.spd = 1; joinCard('goz'); window.CARD = document.querySelector('.jcard').innerText; }); await p.waitForTimeout(700); await p.screenshot({ path: `recruit-card-${w}.png` }); ok(w + '：ゴズの肩書き', await p.evaluate(() => /元・帝国の隊長/.test(CARD))); await p.close();
    }
  };
  await Promise.all([early(), field5(), held(), field6(), last()]); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
