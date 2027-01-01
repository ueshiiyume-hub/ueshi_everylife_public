// 仲間になる相手の手がかり：話せる印と名前・戦う前の知らせ・章を終える前の確かめ・話しかけ損ねた者の合流・会話のヒント
const { chromium } = require('playwright'), U = process.env.ARDIA_URL || 'http://localhost:8123/ardia/';
(async () => {
  const b = await chromium.launch(), ok = (n, v, x = '') => console.log(v ? 'ok' : 'NG', n, v ? '' : JSON.stringify(x));
  const mk = async (ch, w = 390, h = 844, ids = ['nagi', 'vict', 'rosetta', 'bram']) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }), E = (f, a) => p.evaluate(f, a); p.on('pageerror', e => console.log('ERR', ch, (e.stack || e.message).slice(0, 300)));
    await p.addInitScript(() => { window.TX = []; window.AK = []; localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'map', spd: 20, zoom: 0, autoend: 0 })); }); await p.goto(U); await p.waitForSelector('[data-a=new]');
    await E(([ch, ids]) => { const t0 = talk, a0 = ask; talk = (s, o) => { TX.push(s); return t0(s, o); }; ask = (h, l, o) => { AK.push(h); return window.ANS === undefined ? a0(h, l, o) : Promise.resolve(ANS); }; resetUI(); newGame({ casual: 1 }); S.gid = 1; for (const i of ['yuris', 'gareth', 'miley', 'orgh', 'elna', 'rent', ...ids]) joinAt(i); setupChapter(ch); autoDeploy(); commitDeploy(); S.phase = 'p'; S.turn = 1; S.started = 1; V.on = true; $('page').hidden = true; for (const [i, e] of (chap().events || []).entries()) if (e.t === 1) S.fired['ev' + i] = 1; resize(); battleMain(); }, [ch, ids]);
    const until = async f => { for (let i = 0; i < 200; i++) { if (await E(f)) return true; await E(() => { if (!$('talk').hidden) $('tskip').click(); }); await p.waitForTimeout(40); } return false; };
    await until(() => !!waiter && !$('hud').hidden); return { p, E, until, t: n => p.waitForTimeout(n) };
  };
  const box = E => E(() => { const r = $('info').getBoundingClientRect(); return !$('info').hidden && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && [...$('info').querySelectorAll('span')].every(q => q.scrollWidth <= q.clientWidth + 1 || getComputedStyle(q).display === 'inline'); });
  const c3 = async () => {
    const { p, E, t } = await mk(2, 390, 844, ['nagi']);
    ok('三章：牢の三人は誰でも話せる', await E(() => ['vict', 'rosetta', 'bram'].every(i => joinTalkers(S.units.find(u => u.id === i)) === '*') && joinTalkers(S.units.find(u => u.id === 'cal')) === null));
    await E(() => { const u = S.units.find(o => o.id === 'bram'); centerOn(u.x, u.y); setCur(u.x, u.y); showInfo(); }); await t(250); ok('三章：名前の札に「話せる」', await E(() => /話せる：誰でも/.test($('info').textContent)) && await box(E)); await p.screenshot({ path: 'join-3.png' });
    await E(() => { window.ANS = 1; const y = Uc('yuris'); for (const o of S.units) if (o.side === 'e') { o.on = false; } y.x = 22; y.y = 1; actions(y, {}); }); await t(300); ok('三章：離脱が選べる', await E(() => { const q = [...document.querySelectorAll('button')].find(z => z.textContent.trim() === '離脱'); if (q) q.click(); return !!q; })); await t(300);
    ok('三章：残っている人を知らせる', await E(() => AK.some(h => /まだ助けていない人：ヴィクト、ロゼッタ、カル、トビ、ブラム|まだ助けていない人/.test(h) && /ヴィクト/.test(h) && /ブラム/.test(h))), await E(() => AK));
    const r = await E(() => { S.units.find(o => o.id === 'rosetta').on = false; const g = finishChapter(); return [g.late, ['vict', 'rosetta', 'bram'].map(i => S.units.filter(u => u.id === i && u.side === 'p').length)]; }); ok('三章：ヴィクトとロゼッタは章の終わりに加わる', r[0].join() === 'vict,rosetta' && r[1].join() === '1,1,0', r);
    ok('合流の会話がある', await E(() => [{}, { gozin: 1 }, { tobi: 1 }].every(f => CH.every(c => (S.flags = f, lateOf(c)).every(i => LATE[i] && val(LATE[i]).split('\n').every(l => l[0] === '*' || D.chars[l.split('|')[0]])))))); await p.close();
  };
  const c4 = async (w, h) => {
    const { p, E, t, until } = await mk(3, w, h); await E(() => { S.fog = 0; const u = S.units.find(o => o.id === 'isane'); centerOn(u.x, u.y); setCur(u.x, u.y); showInfo(); }); await t(250);
    ok(`四章 ${w}：イサネと話せる人`, await E(() => /話せる：ヴィクト、ユリス/.test($('info').textContent)) && await box(E)); await p.screenshot({ path: `join-4-${w}.png` });
    await E(() => { const i = S.units.find(o => o.id === 'isane'), g = Uc('gareth'); g.x = i.x; g.y = i.y + 1; centerOn(i.x, i.y); forecastUI(g, weaponsOf(g).filter(q => inRange(it(q), 1)), () => [i], false, i); }); await t(250);
    ok(`四章 ${w}：戦う前に知らせる`, await E(() => /話せば仲間になりそう：ヴィクト、ユリス/.test($('fc').textContent) && (r => r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight)($('fc').getBoundingClientRect()))); await p.screenshot({ path: `join-fc-${w}.png` }); await E(() => $('fc').querySelector('[data-a=x]').click());
    if (w === 390) {
      ok('四章：残りがあるか', await E(() => { const a = unmet().lost; S.fired['v16,7'] = 1; const b_ = unmet().lost; S.units.find(o => o.id === 'isane').on = false; const c = unmet().lost; delete S.fired['v16,7']; return a && b_ && !c && unmet().lost; }));
      await E(() => { window.ANS = 1; for (const o of S.units) if (o.boss) o.on = false; const y = Uc('yuris'); y.x = 16; y.y = 1; actions(y, {}); }); await t(300); await E(() => [...document.querySelectorAll('button')].find(z => z.textContent.trim() === '制圧').click()); await t(300); ok('四章：制圧の前に確かめる', await E(() => AK.some(h => /まだ仲間になる人がいます/.test(h)) && !S.flags.seized), await E(() => AK));
      ok('四章：二ターン目のヒント', await E(() => { S.turn = 2; return dueEvents('p').some(({ e }) => /鈴の音/.test(e.s)); }));
    } await p.close();
  };
  const rest = async () => {
    const { p, E } = await mk(6); ok('七章：ラグナルと話せる人・竜騎兵のあとのヒント', await E(() => { const r = S.units.find(u => u.id === 'ragnar'); const g = joinTalkers(r); S.stg = 1; const y = Uc('yuris'); y.x = 22; y.y = 8; for (const u of S.units) if (u !== y && u.x === 22 && u.y === 8) u.on = false; const fx = []; chap().hook('act', fx); return g.join() === 'gareth,yuris' && fx.some(f => f.k === 'talk' && /その前に、ガレスかユリスが/.test(f.s)); }));
    ok('外伝：ヨナのヒント', await E(() => /隣まで行って/.test(CH[8].events[0].s))); await p.close();
  };
  await Promise.all([c3(), c4(390, 844), c4(844, 390), c4(1280, 720), rest()]); await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
