// 章ごとの見せ場：最後まで終わり、長すぎず、何も残らない。途中で題字へ戻っても残らない。引数 0|1（二組に分ける）、二つ目に calm（動きを減らす設定）
const { chromium } = require('playwright'), { L, begin } = require('./scenes.js'), U = process.env.ARDIA_URL || 'http://localhost:8123/ardia/', part = process.argv[2] || '0', calm = process.argv[3] === 'calm';
(async () => {
  const b = await chromium.launch(), ok = (n, v, x = '') => console.log(v ? 'ok' : 'NG', n, v ? '' : JSON.stringify(x)), q = Object.keys(L).filter((k, i) => i % 2 === +part);
  const left = () => ({ layer: V.layer.length, off: V.off.size, ghosts: V.ghosts.length, red: V.red, sky: V.sky, noro: V.noro, bridge: V.bridge, mist: V.mist, heaven: V.heaven, shake: V.shake, css: $('map').style.transform, wake: V.wake, slow: SLOW !== 1 || !!B.cam || B.on, scn: document.querySelectorAll('.scn,#bname').length, quiet: Snd.quiet });
  const clean = (e, dawn) => !(e.off || e.ghosts || e.red !== undefined || e.noro !== undefined || e.bridge !== undefined || e.mist || e.heaven || e.shake || e.css || e.scn || e.slow || !dawn && e.wake || e.quiet) && (dawn || !e.layer && e.sky === undefined);
  const one = async n => {
    const [ch, [x, y], code] = L[n], c = await b.newContext({ viewport: { width: 640, height: 400 }, ...(calm ? { reducedMotion: 'reduce' } : {}) }), p = await c.newPage(); p.on('pageerror', e => console.log('ERR', n, (e.stack || e.message).slice(0, 300)));
    await p.addInitScript(() => localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 5, se: 5, anim: 'map', spd: 1, zoom: 0, autoend: 0 }))); await p.route('**/music/*', r => r.fulfill({ status: 404 })); await p.goto(U); await p.waitForSelector('[data-a=new]');
    const go = async () => { await begin(p, ch, x, y); await p.waitForTimeout(300); await p.evaluate(code => { Snd.init(); window.fin = 0; (0, eval)(`(async()=>{${code};window.fin=1})()`).catch(e => { window.fin = String(e.stack).slice(0, 200); }); }, code); };
    const till = async (f, ms) => { for (let i = 0; i < ms / 50; i++) { if (await p.evaluate(f)) return true; await p.waitForTimeout(50); } return false; };
    await go(); if (n === 'sword7') { ok(n + ' 剣の場面が出る', await (async () => { for (let i = 0; i < 60; i++) { if (await p.evaluate(() => !!document.querySelector('.scn'))) return true; await p.evaluate(() => $('talk').click()); await p.waitForTimeout(120); } })()); await p.waitForTimeout(500); await p.evaluate(() => $('talk').click()); ok(n + ' 押すと消えて、次の文が出る', await p.evaluate(() => !document.querySelector('.scn') && !$('talk').classList.contains('hush') && $('ttext').textContent.length < 99)); await p.evaluate(() => $('tskip').click()); }
    ok(n + ' 最後まで終わる', await till(() => window.fin, n === 'end' ? 40000 : 15000) && await p.evaluate(() => window.fin === 1), await p.evaluate(() => window.fin)); const e = await p.evaluate(left); ok(n + ' 何も残らない', clean(e, n === 'dawn8'), e);
    if (n === 'lamp3') ok('霧が晴れている', await p.evaluate(() => !S.fog)); if (n === 'cart') ok('荷車は一度だけ数える', await p.evaluate(() => !hook('act').some(f => f.s === 'cart')));
    if (!calm) { const ms = 700 + 300 * (q.indexOf(n) % 4); await go(); await p.waitForTimeout(ms); await p.evaluate(() => resetUI()); await p.waitForTimeout(500); const r = await p.evaluate(left); ok(n + ' 途中で離れても残らない', clean(r), r); }
    await c.close();
  };
  await Promise.all([0, 1, 2].map(async () => { while (q.length) await one(q.shift()); })); await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
