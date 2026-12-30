// 中の見えない部屋（三章）：閉じている間は敵が見えず狙えない・開けると見える・開けたまま番を終えると鐘・鐘なら扉が開いて飛び出す
const { chromium } = require('playwright'), U = process.env.ARDIA_URL || 'http://localhost:8123/ardia/';
(async () => {
  const b = await chromium.launch(), ok = (n, v, x = '') => console.log(v ? 'ok' : 'NG', n, v ? '' : JSON.stringify(x));
  const mk = async (w, h) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }), E = (f, a) => p.evaluate(f, a); p.on('pageerror', e => console.log('ERR', (e.stack || e.message).slice(0, 300)));
    await p.addInitScript(() => { window.TX = []; localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'map', spd: 4, zoom: 0, autoend: 0 })); }); await p.goto(U); await p.waitForSelector('[data-a=new]');
    await E(() => { const t0 = talk, o0 = toast; talk = (s, o) => { TX.push(s); return t0(s, o); }; toast = (s, m) => { TX.push(s); return o0(s, m); }; window.PAN = []; const p0 = panTo; panTo = (x, y, f) => { PAN.push(x + ',' + y); return p0(x, y, f); }; resetUI(); newGame({ casual: 1 }); S.gid = 1; S.rng = 3; for (const i of ['yuris', 'gareth', 'miley', 'orgh', 'elna', 'rent', 'nagi']) joinAt(i); setupChapter(2); autoDeploy(); commitDeploy(); for (const [i, e] of chap().events.entries()) if (e.t === 1) S.fired['ev' + i] = 1; S.phase = 'p'; S.turn = 0; $('page').hidden = true; resize(); battleMain(); });
    const until = async (f, n = 400) => { for (let i = 0; i < n; i++) { if (await E(f)) return true; await E(() => { if (!$('talk').hidden) $('tskip').click(); }); await p.waitForTimeout(40); } return false; };
    const idle = () => until(() => $('talk').hidden && !!waiter && !$('hud').hidden && S.phase === 'p'); await idle();
    const door = async (x, y, to) => { await E(([x, y]) => { const n = Uc('nagi'); for (const u of S.units) if (u !== n && u.x === x && u.y === y) u.on = false; n.x = x; n.y = y; n.act = false; centerOn(x, y); emit({ t: 'tap', x, y }); }, [x, y]); await p.waitForTimeout(150); await E(([x, y]) => emit({ t: 'tap', x, y }), [x, y]); await until(() => !$('cmd').hidden, 60); return E(() => { const q = [...$('cmd').querySelectorAll('button')].find(z => /扉/.test(z.textContent)); if (q) q.click(); return !!q; }); };
    return { p, E, until, idle, door };
  };
  const names = () => field('e').filter(u => !seen(u)).length;
  await Promise.all([(async () => {
    const { p, E, until, idle, door } = await mk(390, 844);
    ok('閉じている間は六人が見えない', await E(names) === 6, await E(names)); ok('隊長の場所を始めに映さない', await E(() => !PAN.includes('12,2'))); ok('牢の人と宝は見える', await E(() => ['vict', 'bram', 'cal'].every(i => seen(S.units.find(u => u.id === i))) && !roomShut(16, 1) && !roomShut(7, 13)));
    ok('外から狙えない', await E(() => { const m = Uc('miley'); const x = m.x, y = m.y; m.x = 11; m.y = 11; const n = targetsFor(m, it(weaponsOf(m)[0])).filter(t => t.x >= 10 && t.y >= 13).length; m.x = x; m.y = y; return n === 0; }));
    await E(() => { centerOn(12, 11); setCur(12, 13); showInfo(); }); await p.waitForTimeout(300); ok('札には「中の見えない部屋」だけ', await E(() => /中の見えない部屋/.test($('info').textContent) && !/Lv/.test($('info').textContent))); await p.screenshot({ path: 'room-shut.png' });
    ok('詰所の扉を選べる', await door(11, 11)); await until(() => TX.some(s => /兵の詰所だった/.test(s)), 200); ok('開けると見つかった会話', await E(() => TX.some(s => /兵の詰所だった/.test(s)))); await idle(); await p.waitForTimeout(500); ok('五人が見える・隊長はまだ', await E(names) === 1 && await E(() => !S.alarm)); await E(() => { centerOn(12, 11); calcDanger(); }); await p.waitForTimeout(300); ok('兵の見える範囲が出る', await E(() => V.sight.now.has(key(11, 12)))); await p.screenshot({ path: 'room-open.png' });
    await E(() => { for (const u of field('p')) { u.hp = u.st.hp = 80; u.st.def = u.st.mdf = 30; } emit({ t: 'end' }); }); await until(() => { const l = $('modal').lastElementChild; if (l && /終え/.test(l.innerText)) l.querySelector('button').click(); return S.alarm > 0; }); ok('開けたまま番を終えると鐘', await E(() => S.alarm === 1 && field('e').every(seen))); await until(() => S.turn === 2 && !!waiter && !$('hud').hidden, 900); ok('隠す幕が残らない', await E(() => !V.veil)); await p.close();
  })(), (async () => {
    const { p, E, until, idle, door } = await mk(1280, 720); ok('隊長の部屋を選べる', await door(12, 4)); await until(() => TX.some(s => /ケルベンの部屋だった/.test(s)), 200); ok('隊長の会話', await E(() => TX.some(s => /ケルベンの部屋だった/.test(s)))); await p.close();
  })(), (async () => {
    const { p, E, until, idle } = await mk(844, 390); await E(() => { S.turn = 17; emit({ t: 'end' }); }); await until(() => { const l = $('modal').lastElementChild; if (l && /終え/.test(l.innerText)) l.querySelector('button').click(); return TX.some(s => /飛び出してきた/.test(s)); }); ok('鐘なら扉が開いて飛び出す', await E(() => TX.some(s => /飛び出してきた/.test(s)) && !TX.some(s => /詰所だった/.test(s)))); await p.screenshot({ path: 'room-bell.png' }); await idle(); ok('隠す幕が残らない（鐘）', await E(() => !V.veil && field('e').every(seen))); await p.close();
  })()]); await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
