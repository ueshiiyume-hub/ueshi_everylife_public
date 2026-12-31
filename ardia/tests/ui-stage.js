// 山場の演出：会話の合図で曲と色が変わり、終わると戻る。村が焼かれる・守る、仲間の加入、別れ。途中で離れても残らない
const { chromium } = require('playwright'), U = process.env.ARDIA_URL || 'http://localhost:8123/ardia/';
(async () => {
  const b = await chromium.launch(), ok = (n, v, x = '') => console.log(v ? 'ok' : 'NG', n, v ? '' : JSON.stringify(x));
  const open = async (w, h) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log('ERR', (e.stack || e.message).slice(0, 300))); p.E = (f, a) => p.evaluate(f, a);
    p.till = async (f, ms = 8000) => { for (let i = 0; i < ms / 40; i++) { if (await p.E(f)) return true; await p.waitForTimeout(40); } return false; };
    await p.addInitScript(() => localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 5, se: 5, anim: 'full', spd: 1, zoom: 0, autoend: 0 }))); await p.route('**/music/*', r => r.fulfill({ status: 404 })); await p.goto(U); await p.waitForSelector('[data-a=new]');
    await p.E(async () => { await ART.load(); Snd.init(); resetUI(); newGame({ casual: 1 }); for (const i of ['yuris', 'gareth', 'miley', 'nagi']) joinAt(i); setupChapter(1); S.turn = 2; S.phase = 'p'; $('page').hidden = true; V.on = true; [['yuris', 9, 10], ['gareth', 10, 10], ['miley', 9, 8], ['nagi', 11, 9]].forEach(([i, x, y]) => Object.assign(Uc(i), { x, y, on: true })); resize(); centerOn(9, 7); $('fade').classList.remove('on'); Snd.bgm('field1'); });
    return p;
  };
  const map = async (w, h) => {
    const p = await open(w, h), n = w + ' ';
    await p.E(() => { const v = []; S.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'V') v.push([x, y]); })); window.vl = v; window.pr = burnVillage(...v[0]).then(() => window.done = 1); });
    ok(n + '燃える間は曲が消え、地図が寄る', await p.till(() => V.burn && V.burn.k > 0.9 && Snd.quiet && /scale/.test($('map').style.transform))); await p.waitForTimeout(250); await p.screenshot({ path: `stage-burn-${w}.png` });
    ok(n + '燃え終わると元に戻る', await p.till(() => window.done && !V.burn && !Snd.quiet && !$('map').style.transform && Snd.now === 'field1' && ter(...vl[0]) === 'x' && ruins().length === 1)); await p.waitForTimeout(400); await p.screenshot({ path: `stage-ruin-${w}.png` });
    await p.E(() => { window.done = 0; thankVillages().then(() => window.done = 1); }); ok(n + '守った村に明かり', await p.till(() => V.lit && V.lit.length === 2 && V.lit[0][2].k === 1 && !$('toast').hidden)); await p.screenshot({ path: `stage-thank-${w}.png` }); ok(n + '明かりの場面が終わる', await p.till(() => window.done));
    await p.E(() => { V.lit = null; window.done = 0; joinCard('vict').then(() => window.done = 1); }); await p.waitForTimeout(650); ok(n + '加入の札が収まる', await p.E(() => { const e = document.querySelector('.jcard .jb'), q = [...e.querySelectorAll('canvas,h1,p')].map(z => z.getBoundingClientRect()); return q.every(r => r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight); })); await p.screenshot({ path: `stage-join-${w}.png` }); await p.E(() => document.querySelector('.jcard').click()); ok(n + '押すと閉じる', await p.till(() => window.done && !document.querySelector('.jcard')));
    await p.E(() => { window.done = 0; const u = Uc('miley'); u.on = false; farewell(u, LAST.miley, 'ミレイは力尽きた。').then(() => window.done = 1); }); ok(n + '別れの曲と灯', await p.till(() => !$('talk').hidden && V.mourn && V.mourn.k === 1 && Snd.now === 'sad')); await p.waitForTimeout(900); await p.screenshot({ path: `stage-bye-${w}.png` });
    await p.E(() => $('tskip').click()); ok(n + '灯が消える', await p.till(() => V.mourn && V.mourn.l === 0 && !$('talk').hidden && Snd.quiet)); await p.screenshot({ path: `stage-bye2-${w}.png` }); await p.E(() => $('tskip').click()); ok(n + '別れのあと元に戻る', await p.till(() => window.done && !V.mourn && !V.ghosts.length && !V.off.size && Snd.now === 'field1' && !Snd.quiet));
    await p.E(() => { burnVillage(...vl[1]); farewell(Uc('nagi'), LAST.nagi, 'x'); joinCard('vict'); }); await p.waitForTimeout(500); ok(n + '途中で離れても残らない', await p.E(() => { resetUI(); return !V.burn && !V.mourn && !document.querySelector('.jcard') && !$('map').style.transform && !Snd.quiet && !Snd.bed; })); await p.close();
  };
  const words = async () => {
    const p = await open(1280, 720); const step = () => p.E(() => { $('talk').click(); $('talk').click(); });
    await p.E(() => { window.done = 0; Snd.bgm('prep'); talk(CH[5].pre, { bg: 'castle' }).then(() => window.done = 1); }); let red = 0, bed = 0, sad = 0; for (let i = 0; i < 60 && !await p.E(() => window.done); i++) { const s = await p.E(() => [$('sbg').className, Snd.bed, Snd.now]); if (s[0] === 'look-red' && !red) { red = 1; await p.waitForTimeout(1000); await p.screenshot({ path: 'stage-red.png' }); } bed |= s[1] === 'fire'; sad |= s[2] === 'sad'; await step(); await p.waitForTimeout(30); }
    ok('回想は色と音と曲が変わる', red && bed && sad, [red, bed, sad]); ok('会話が終わると戻る', await p.till(() => window.done && Snd.now === 'prep' && Snd.bed === (mapAmb() || '') && !Snd.quiet));
    await p.E(() => { window.done = 0; talk('*|一\n@quiet\n@wait 600\n*|二', { bg: 'camp' }).then(() => window.done = 1); }); await step(); ok('間の間は枠が消える', await p.till(() => $('talk').classList.contains('hush') && Snd.quiet === 1, 1000)); ok('間のあと、ひとりでに進む', await p.till(() => !$('talk').classList.contains('hush') && $('ttext').textContent.includes('二'))); await p.E(() => $('tskip').click()); ok('飛ばすと音が戻る', await p.till(() => window.done && !Snd.quiet && Snd.bed === (mapAmb() || '')));
    await p.E(() => { window.done = 0; S.phase = 'story'; Snd.bgm('prep'); talk(CH[0].pre, { bg: 'dusk' }).then(() => window.done = 1); }); for (let i = 0; i < 60 && !await p.E(() => window.done); i++) { await step(); await p.waitForTimeout(20); } ok('第一章は、決意の曲のまま戦場へ', await p.E(() => Snd.now === CH[0].bgm)); await p.close();
  };
  await Promise.all([map(1280, 720), map(390, 844), map(844, 390), words()]); await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
