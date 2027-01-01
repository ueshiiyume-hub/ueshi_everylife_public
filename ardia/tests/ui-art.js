// 新しい絵と以前の絵の切り替え、絵が届かないとき、ファイルを直接開いたとき。 node ui-art.js
const { chromium } = require('playwright'), path = require('path');
const URL0 = process.env.ARDIA_URL || 'http://localhost:8123/ardia/', FILE = 'file://' + path.resolve(__dirname, '../index.html');
const bad = [], ok = (n, v) => { if (!v) { bad.push(n); console.log('NG', n); } };
(async () => {
  const b = await chromium.launch();
  const open = async (name, url, o = {}) => {
    const c = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage(); p.on('pageerror', e => { bad.push(name); console.log('ERR', name, (e.stack || e.message).slice(0, 400)); });
    p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) { bad.push(name); console.log('ERR', name, m.text().slice(0, 300)); } });
    if (o.route) await c.route(/\/art\/(rigs|faces)\//, o.route);
    await p.addInitScript(a => { if (!localStorage['ardia.opt']) localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'full', spd: 1.7, zoom: 0, autoend: 0, ...a })); }, o.opt || {});
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => document.querySelector('[data-a=new]'), null, { timeout: 15000 }); return p;
  };
  const shot = (p, k) => p.screenshot({ path: `art_${k}.png` });
  /* 会話・地図（行動済みを含む）・戦闘を一通り表示する */
  const tour = async (p, name) => {
    await p.evaluate(() => { resetUI(); $('fade').classList.remove('on'); newGame({ casual: 1 }); S.rng = 5; for (const id of D.playable) if (!Uc(id) && id !== 'ragnar') joinAt(id); setupChapter(4); autoDeploy(); commitDeploy(); S.phase = 'p'; S.turn = 1; talk('gareth|うむ。\nyuris|行こう。', { bg: 'dusk' }); }); await p.waitForTimeout(500); await shot(p, name + '_talk');
    await p.evaluate(() => { resetUI(); $('talk').hidden = true; V.on = true; Uc('yuris').act = 1; centerOn(Uc('yuris').x, Uc('yuris').y); }); await p.waitForTimeout(400); await shot(p, name + '_map');
    for (const [id, cls, mt] of [['rent', 'soldier', 1], ['rent', 'soldier', 0], ['yuris', 'priest', 0], ['rosetta', 'thief', 0]]) {
      await p.evaluate(([id, cls, mt]) => { const a = Uc(id), d = field('e')[0]; d.cls = cls; d.mt = 0; a.mt = !!mt; if (id === 'rent' && !mt) a.it = [mkItem('ironsword')]; const w = eqw(a) ? eqw(a).id : a.it[0].id; window.done = 0; battleScene({ wa: w, wd: cls === 'thief' ? 'ironsword' : 'ironlance', hpA: a.hp, hpD: 20, n: 1, killed: d.uid, ev: [{ a: 1, hit: 1, dmg: 6, sk: [], hpA: a.hp, hpD: 14 }, { a: 0, hit: 0, dmg: 0, sk: [], hpA: a.hp, hpD: 14 }, { a: 1, hit: 1, crit: 1, dmg: 18, sk: [], hpA: a.hp, hpD: 0 }] }, a, d, { a: { hit: 90, dmg: 6, crit: 5 }, d: { hit: 40, dmg: 3, crit: 0 } }).then(() => done = 1); }, [id, cls, mt]);
      await p.waitForTimeout(700); await shot(p, `${name}_${id}${mt}_${cls}`); await p.waitForFunction(() => window.done, null, { timeout: 20000 });
    }
  };
  const seg = (p, v) => p.click(`[data-k=art][data-v="${v}"]`), set = async (p, v) => { await p.evaluate(() => { settingsUI(); }); await seg(p, v); await p.waitForTimeout(100); await p.click('#modal [data-x]'); };
  await Promise.all([
    (async () => { // 切り替え：題字の設定から。以前の絵で遊び、途中で新しい絵へ戻す
      const p = await open('切り替え', URL0); ok('最初は新しい絵', await p.evaluate(() => ART.on && bc.canvas.width === 1280)); await p.click('[data-a=set]'); await seg(p, 0); await p.click('#modal [data-x]'); await p.waitForTimeout(400); await shot(p, 'old_title');
      const st = () => p.evaluate(() => ({ on: ART.on, w: bc.canvas.width, t: $('tl').width, same: portrait === ART.old.f.portrait && bdraw === ART.old.f.bdraw && MFX.fire === ART.old.mfx.fire && SIDEC.p === '#3b6cb8', css: getComputedStyle(document.body).backgroundColor, opt: JSON.parse(localStorage['ardia.opt']).art }));
      const a = await st(); ok('以前の絵に戻る', !a.on && a.w === 320 && a.t === 96 && a.same && a.opt === 0); await tour(p, 'old'); const s0 = await p.evaluate(() => JSON.stringify(S)); await set(p, 1); const c = await st(); ok('新しい絵に戻る', c.on && c.w === 1280 && c.t === 288 && !c.same && c.css !== a.css && c.opt === 1); ok('切り替えで進行が変わらない', s0 === await p.evaluate(() => JSON.stringify(S)));
      await p.evaluate(() => ART.load()); await tour(p, 'back'); await p.reload(); await p.waitForFunction(() => document.querySelector('[data-a=new]')); ok('設定が残る', (await st()).on);
    })(),
    (async () => { const p = await open('以前の絵で開く', URL0, { opt: { art: 0 } }); ok('以前の絵なら画像を読まない', await p.evaluate(() => !ART.on && !performance.getEntriesByType('resource').some(e => /art\/(rigs|faces)/.test(e.name)))); })(),
    (async () => { const p = await open('画像が届かない', URL0, { route: r => r.abort() }); await tour(p, 'none'); ok('届かなくても始められる', await p.evaluate(async () => { const t = performance.now(); await ART.wait(3000); return performance.now() - t < 3500; })); })(),
    (async () => { const p = await open('直接開く', FILE); await p.evaluate(() => ART.load()); ok('直接開いても画像を使う', await p.evaluate(() => RIG.has('yuris') && !!FACES.yuris)); const no = await p.evaluate(() => Object.keys(D.chars).filter(k => !FACES[k] && !['serva', 'king', ...D.hold].includes(k))); ok('台詞のある全員に新しい顔がある ' + no, !no.length); const nb = await p.evaluate(async () => { await ART.keys; return BGALL.filter(k => !ART.scenes[k]); }); ok('12の場面に新しい背景がある ' + nb, !nb.length); await tour(p, 'file'); })(),
    (async () => { const p = await open('遅い通信', URL0, { route: async r => { await new Promise(k => setTimeout(k, 5000)); r.continue().catch(() => {}); } }); await p.evaluate(() => { resetUI(); newGame({ casual: 1 }); for (const id of D.playable) if (!Uc(id) && id !== 'ragnar') joinAt(id); setupChapter(4); S.phase = 'prep'; runChapter(); }); await p.waitForTimeout(900); ok('待っている間の知らせ', await p.evaluate(() => !!document.querySelector('.artwait'))); await p.waitForFunction(() => !document.querySelector('.artwait') && document.querySelector('[data-t=go]'), null, { timeout: 15000 }); ok('届いてから始まる', await p.evaluate(() => ART.ready === true)); })(),
  ]);
  await b.close(); console.log(bad.length ? 'NG あり' : 'ok 切り替え・届かないとき・直接開いたとき'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
