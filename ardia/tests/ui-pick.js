// node ui-pick.js [good|bad|look]
// 章を選んで始める：全章が頭からも準備からも始まる。仲間・武器・レベルがそろう。本来の記録を上書きしない
const { chromium } = require('playwright'), U = process.env.ARDIA_URL || 'http://localhost:8123/ardia/';
(async () => {
  const b = await chromium.launch(), ok = (n, v, x = '') => console.log(v ? 'ok' : 'NG', n, v ? '' : JSON.stringify(x));
  const open = async (w, h) => { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log('ERR', (e.stack || e.message).slice(0, 300))); p.E = (f, a) => p.evaluate(f, a); p.till = async (f, ms = 9000) => { for (let i = 0; i < ms / 40; i++) { if (await p.E(f)) return true; await p.waitForTimeout(40); } return false; }; await p.addInitScript(() => localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'map', spd: 20, zoom: 0, autoend: 0 }))); await p.route('**/music/*', r => r.fulfill({ status: 404 })); await p.goto(U); await p.waitForSelector('[data-a=pick]'); return p; };
  const look = async (w, h) => {
    const p = await open(w, h), n = w + ' '; await p.E(() => { const q = JSON.stringify({ t: 1, S: { v: 1, ch: 7, phase: 'p', turn: 12 } }); localStorage.setItem('ardia.auto', q); localStorage.setItem('ardia.t.auto', q); }); await p.reload(); await p.waitForSelector('[data-a=cont]'); await p.waitForTimeout(500); await p.screenshot({ path: `pick-title-${w}.png` });
    ok(n + '題字のボタンが収まる', await p.E(() => [...document.querySelectorAll('.title .btn')].every(q => { const r = q.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; })));
    await p.click('[data-a=pick]'); await p.waitForSelector('.pick'); await p.waitForTimeout(150); await p.screenshot({ path: `pick-${w}.png` });
    ok(n + '横にはみ出さず、閉じるが見える', await p.E(() => { const m = document.querySelector('#modal .w'), x = m.querySelector('[data-x]').getBoundingClientRect(); return m.querySelector('.wb').scrollWidth <= m.querySelector('.wb').clientWidth + 1 && x.bottom <= innerHeight && x.top > 0 && [...m.querySelectorAll('.irow,.seg')].every(q => q.scrollWidth <= q.clientWidth + 1); })); await p.close();
  };
  const all = async (good) => {
    const p = await open(1280, 720), t = good ? '縁あり ' : '縁なし ';
    await p.E(() => { localStorage.setItem('ardia.auto', JSON.stringify({ t: 1, S: { v: 1, ch: 4, phase: 'prep', real: 1 } })); }); await p.reload(); await p.waitForSelector('[data-a=pick]');
    for (const [i, c] of [0, 1, 8, 2, 3, 4, 5, 9, 6, 7].entries()) {
      await p.click('[data-a=pick]'); await p.waitForSelector('.pick'); await p.click(`[data-k=good][data-v="${good}"]`); await p.click(`[data-k=story][data-v="${i % 2 === good ? 1 : 0}"]`); await p.click(`.list [data-n="${c}"]`);
      for (let k = 0; k < 120 && !await p.E(() => S && (S.phase === 'prep' && !!document.querySelector('.prep') || S.ch === 0 && V.on)); k++) { await p.E(() => { if (!$('talk').hidden) $('tskip').click(); const q = document.querySelector('.tcard,.jcard'); if (q) q.click(); }); await p.waitForTimeout(40); }
      if (c && !await p.E(() => !!document.querySelector('.prep'))) { ok(t + c + '章が始まる', 0); break; } const s = await p.E(() => ({ ch: S.ch, on: S.ch ? !!document.querySelector('.prep') : V.on, n: roster().length, un: roster().filter(u => !u.it.some(i => canUse(u, i))).map(u => u.id), bag: roster().every(u => u.it.length <= MAXITEM), st: roster().every(u => D.STATS.every(k => Number.isFinite(u.st[k]) && u.st[k] <= D.CAP[k]) && u.hp === u.st.hp), lv: roster().map(u => u.id + ':' + u.cls + u.lv).join(' '), gold: S.gold, bonds: bondsOn().map(q => q.id).join(), auto: JSON.parse(localStorage.getItem('ardia.auto')).S.real === 1, mine: (JSON.parse(localStorage.getItem('ardia.t.auto')) || { S }).S.ch }));
      ok(t + c + '章', s.ch === c && s.on && !s.un.length && s.bag && s.st && s.auto && s.mine === c && s.auto && s.n >= [5, 6, 7, 7, 10, 13, 14, 14, 14, 15][i], s); console.log('  ', s.n + '人', s.gold + 'G', s.bonds, s.lv);
      await p.E(() => titleScreen()); await p.waitForSelector('[data-a=pick]');
    }
    await p.click('[data-a=pick]'); await p.waitForSelector('[data-n=last]'); await p.click('[data-n=last]'); ok(t + '前に選んだ章のつづき', await p.till(() => S && S.ch === 7 && S.trial === 1 && !!document.querySelector('.prep'))); await p.close();
  };
  const m = process.argv[2]; if (m === 'good') await all(1); else if (m === 'bad') await all(0); else await Promise.all([look(1280, 720), look(390, 844), look(844, 390), look(360, 640)]); await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
