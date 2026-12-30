// 出撃を押したあとの地図の準備：先に作戦を聞く・入れ替え・敵の範囲・野営へ戻る・始める。地図の人物が装備どおりの武器を持つこと
const { chromium } = require('playwright'), U = process.env.ARDIA_URL || 'http://localhost:8123/ardia/';
(async () => {
  const b = await chromium.launch(), ok = (n, v, x = '') => console.log(v ? 'ok' : 'NG', n, v ? '' : JSON.stringify(x));
  const one = async (w, h, ch) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }), E = (f, a) => p.evaluate(f, a), t = n => p.waitForTimeout(n), nm = `${ch}章 ${w} `; p.on('pageerror', e => console.log('ERR', nm, (e.stack || e.message).slice(0, 300)));
    const until = async (f, a) => { for (let i = 0; i < 250; i++) { if (await E(f, a)) return true; await E(() => { if (!$('talk').hidden) $('tskip').click(); const c = document.querySelector('.tcard'); if (c) c.click(); }); await t(50); } return false; };
    await p.addInitScript(() => { window.TX = []; localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'map', spd: 20, zoom: 0, autoend: 0 })); }); await p.goto(U); await p.waitForSelector('[data-a=new]');
    await E(ch => { const t0 = talk; talk = (s, o) => { TX.push([S.phase, s]); return t0(s, o); }; resetUI(); newGame({ casual: 1 }); S.gid = 1; for (const i of ['yuris', 'gareth', 'miley', 'orgh', 'elna', 'rent', 'nagi', 'vict', 'rosetta', 'bram']) joinAt(i); S.flags.valley = 1; setupChapter(ch); autoDeploy(); S.phase = 'prep'; runChapter(); }, ch);
    ok(nm + '野営の画面', await until(() => !$('page').hidden && !!document.querySelector('[data-t=go]'))); const go = () => E(() => document.querySelector('[data-t=go]').click()), ready = () => until(() => !$('tip').hidden && !!$('plGo') && !!waiter);
    await go(); ok(nm + '地図の準備', await ready()); const n = await E(() => TX.filter(q => q[0] === 'prep').length); ok(nm + '配置の前に作戦を聞く', n >= 1, n);
    ok(nm + 'ボタンが画面に収まる', await E(() => { const r = $('tip').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && [...$('tip').querySelectorAll('button')].every(q => { const z = q.getBoundingClientRect(); return z.left >= 0 && z.right <= innerWidth && z.height >= 40 && q.scrollWidth <= q.clientWidth + 1; }); })); await t(200); await p.screenshot({ path: `place${ch}-${w}.png` });
    const [a, c] = await E(() => roster().filter(u => u.on).slice(0, 2).map(u => ({ id: u.id, x: u.x, y: u.y })));
    await E(a => emit({ t: 'tap', x: a.x, y: a.y }), a); await t(120); await E(c => emit({ t: 'tap', x: c.x, y: c.y }), c); await t(120); const at = () => E(([a, c]) => [Uc(a.id), Uc(c.id)].map(u => u.x + ',' + u.y).join(' '), [a, c]), want = `${c.x},${c.y} ${a.x},${a.y}`; ok(nm + '入れ替え', await at() === want);
    if (await E(() => !!chap().stealth)) ok(nm + '見張りの範囲が出ている', await E(() => V.sight && !$('plD'))); else { await E(() => $('plD').click()); await t(200); ok(nm + '敵の範囲', await E(() => V.danger && V.danger.size > 0)); await E(() => $('plD').click()); await t(120); }
    await E(() => $('tipB').click()); ok(nm + '野営へ戻る', await until(() => !$('page').hidden)); await t(150); await go(); await ready(); ok(nm + '同じ会話は繰り返さない・配置はそのまま', await E(() => TX.filter(q => q[0] === 'prep').length) === n && await at() === want);
    await E(() => $('plGo').click()); await t(150); await E(() => $('modal').lastElementChild.querySelector('button').click()); ok(nm + '始まる', await until(() => S.phase === 'p' && S.turn === 1 && !!waiter && !$('hud').hidden)); ok(nm + '始まってからは繰り返さない', await at() === want && await E(() => { const s = TX.filter(q => q[0] === 'prep').map(q => q[1]); return !TX.some(q => q[0] === 'p' && s.includes(q[1])); }));
    await p.close();
  };
  const arms = async () => {
    const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(U); await p.waitForSelector('[data-a=new]');
    ok('装備どおりの武器を持つ', await p.evaluate(async () => { await ART.load(); newGame({ casual: 1 }); joinAt('rent'); setupChapter(1); const seen = [], c0 = RIG.chip; RIG.chip = (c, id, ps) => { seen.push([id, ps.wk]); return c0(c, id, ps); }; const bad = []; for (const u of S.units.filter(u => u.on && eqw(u))) { patchClear(); seen.length = 0; mapSprite(u, 0); V.on = true; const s = document.createElement('canvas'); drawUnit(u, x => x, y => y, 1, 1, 0, 32); const w = it(eqw(u)).t; if (seen.length && seen[0][1] !== w) bad.push([u.n, w, seen[0]]); if (armOf(u) !== w || !WMARK(w, 14)) bad.push([u.n, '印', w]); } RIG.chip = c0; return bad.length ? JSON.stringify(bad) : true; }) === true); await p.close();
  };
  await Promise.all([one(1280, 720, 8), one(390, 844, 8), one(844, 390, 2), one(390, 844, 5), arms()]); await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
