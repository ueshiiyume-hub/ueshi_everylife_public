// 戦闘の場面を、仲間15人×5通りの流れで早送り再生する（全兵種・全武器・特技・捕獲・破損）。途中で止まらず、エラーが出ないこと。 node ui-battle.js
const { chromium } = require('playwright'); let bad = 0;
(async () => {
  const b = await chromium.launch();
  await Promise.all([0, 1, 2, 3].map(async part => {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => { bad = 1; console.log('ERR', part, (e.stack || e.message).slice(0, 400)); });
    await p.addInitScript(() => localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'full', spd: 1, zoom: 0, autoend: 0 }))); await p.goto(process.env.ARDIA_URL || 'http://localhost:8123/ardia/'); await p.waitForFunction(() => document.querySelector('[data-a=new]'));
    const n = await p.evaluate(async part => {
      await ART.load(); await ART.keys; resetUI(); newGame({ casual: 1 }); S.rng = 5; for (const i of D.playable) if (!Uc(i) && i !== 'ragnar') joinAt(i); setupChapter(4);
      const arms = ['ironsword', 'ironlance', 'ironaxe', 'ironbow', 'fire'], cl = Object.keys(D.classes); let n = 0; const T = setInterval(() => { if (B.on) ffwd = true; }, 5);
      for (const id of D.playable.filter(i => Uc(i)).filter((_, k) => k % 4 === part)) for (let v = 0; v < 5; v++) {
        const a = Uc(id), d = field('e')[0]; d.cls = cl[(n * 7 + part) % cl.length]; d.mt = D.classes[d.cls].hs ? 1 : 0; d.hp = 20; if (D.classes[a.cls].hs) a.mt = v !== 4;
        const w = eqw(a) || a.it[0], wd = arms[n % 5], E = o => ({ a: 1, hit: 1, dmg: 5, sk: [], hpA: a.hp, hpD: 10, ...o });
        const ev = [[E({ sk: ['adept'] }), E(), E({ a: 0, sk: ['shield'], dmg: 0 })], [E({ sk: ['astra'], dmg: 2 }), E({ sk: ['astra'], crit: 1 }), E({ a: 0, hit: 0, sk: ['miracle'], hpA: 1 })], [E({ dmg: 0 }), E({ a: 0, heal: 4, psn: 1 })], [E({ sk: ['wrath'], crit: 1, hpD: 0 })], [E({ sk: ['luna'], broke: '剣' })]][v];
        const log = { wa: w && D.items[w.id].t ? w.id : 'ironsword', wd, hpA: a.hp, hpD: 20, n: 1 + n % 2, ev, killed: v === 3 ? d.uid : 0, captured: v === 4 ? 1 : 0, charge: v === 1 ? 0 : undefined, vantage: v === 2 ? 1 : 0, instant: v === 0 && n % 3 === 0 ? 1 : 0 };
        await Promise.race([battleScene(log, a, d, { a: { hit: 1, dmg: 1, crit: 1 }, d: { hit: 1, dmg: 1, crit: 1 } }), new Promise((_, r) => setTimeout(() => r(new Error(`終わらない ${id} ${v} ${d.cls} ${log.wa}/${wd}`)), 20000))]); n++;
      } clearInterval(T); return n;
    }, part); console.log('ok 組', part, n + '戦');
  }));
  await b.close(); process.exit(bad);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
