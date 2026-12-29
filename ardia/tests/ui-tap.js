// 地図の上の窓とボタンが、駒を押す邪魔をしないこと。全員の行動が済んだら、必ずターンを終えられること。 node ui-tap.js
const { chromium } = require('playwright'); let bad = 0; const ng = (...a) => { bad = 1; console.log('NG', ...a); };
const URL_ = process.env.ARDIA_URL || 'http://localhost:8123/ardia/';
(async () => {
  const b = await chromium.launch();
  const open = async (nm, w, h, dpr, opt) => { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); p.on('pageerror', e => ng(nm, (e.stack || e.message).slice(0, 300))); await p.addInitScript(o => localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'map', spd: 20, zoom: 0, autoend: 0, art: 1, ...o })), opt || {}); await p.goto(URL_); await p.waitForFunction(() => document.querySelector('[data-a=new]')); return p; };
  const start = (p, ch) => p.evaluate(ch => { resetUI(); $('fade').classList.remove('on'); newGame({ casual: 1 }); S.rng = 5; for (const i of D.playable) if (!Uc(i) && i !== 'ragnar') joinAt(i); setupChapter(ch); autoDeploy(); commitDeploy(); S.turn = 1; S.phase = 'p'; for (const i of ['story', 'talk', 'page']) $(i).hidden = true; }, ch);
  /* 1. 全章・全部の升。押す前（情報窓は左下に出たまま）に指で動かして見える所へ出せるか、選んだあとに隠れないか */
  const tiles = async (nm, w, h, dpr) => {
    const p = await open(nm, w, h, dpr), n = await p.evaluate(() => D.chapters ? D.chapters.length : 10); let cnt = 0;
    for (let ch = 0; ch < n; ch++) {
      await start(p, ch);
      const r = await p.evaluate(async () => {
        V.on = true; hudOn(); resize(); const out = [], u = field('p')[0], A = $('app').getBoundingClientRect(); V.cur = { x: u.x, y: u.y }; showInfo(); tipOn('全員の行動が済みました', 'ターン終了', 1); const T = ts() / V.dpr;
        const boxes = () => ['hudL', 'hudR', 'info', 'tip'].filter(i => !$(i).hidden && !$('hud').hidden).map(i => [i, $(i).getBoundingClientRect()]);
        const hit = (x, y, bx) => { const X = (x * ts() - V.x) / V.dpr, Y = (y * ts() - V.y) / V.dpr; if (X < -1 || Y < -1 || X + T > A.width + 1 || Y + T > A.height + 1) return '画面の外'; const q = bx.find(([, r]) => X + T > r.left + 2 && X < r.right - 2 && Y + T > r.top + 2 && Y < r.bottom - 2); return q ? q[0] : ''; };
        const bx = boxes(); let n = 0;
        for (let y = 0; y < S.map.length; y++) for (let x = 0; x < S.map[0].length; x++) { let ok = 0, why; for (let i = 0; i <= 60 && !ok; i++) { const f = i / 60; V.x = x * ts() + ts() / 2 - V.W / 2; V.y = -1e6; clampCam(); const a = V.y; V.y = 1e6; clampCam(); V.y = a + (V.y - a) * f; why = hit(x, y, bx); if (!why) ok = 1; } if (!ok) out.push(`動かせない ${x},${y} ${why}`); n++; }
        tipOff();
        for (let y = 0; y < S.map.length; y += S.map.length - 1) for (let x = 0; x < S.map[0].length; x++) for (const top of [0, 1]) { V.x = top ? -1e6 : x * ts() + ts() / 2 - V.W / 2; V.y = top ? -1e6 : 1e6; clampCam(); if (hit(x, y, []) === '画面の外') continue; V.cur = { x, y }; showInfo(); for (let i = 0, q = NaN; i < 30 && q !== V.y; i++) { q = V.y; await new Promise(r => setTimeout(r, 40)); } const r = $('info').getBoundingClientRect(), w = hit(x, y, [['info', r]]); if (w === 'info') out.push(`選んだ升を情報窓が隠す ${x},${y}`); }
        return { n, out };
      }); cnt += r.n; if (r.out.length) ng(nm, ch + 1 + '番目の章', r.out.length + '升', r.out.slice(0, 4).join(' / '));
    } console.log('ok 押せる升', nm, cnt); await p.close();
  };
  /* 2. 捕獲・再移動・全員行動済みのあと、敵の番へ進めるか */
  const st = p => p.evaluate(() => ({ turn: S.turn, ph: S.phase, tip: $('tip').hidden ? '' : $('tip').innerText, on: $('bEnd').classList.contains('on'), wait: !!waiter, cmd: !$('cmd').hidden }));
  const until = async (p, nm, f, ms = 12000) => { const t = Date.now(); let s; while (Date.now() - t < ms) { s = await st(p); if (f(s)) return s; await p.waitForTimeout(40); } ng(nm, '進まない', JSON.stringify(s)); return null; };
  const cap = async (id, autoend, how) => {
    const nm = `捕獲 ${id} ${autoend ? '自動' : '手動'} ${how}`, p = await open(nm, 693, 645, 2, { autoend }); await start(p, 1);
    await p.evaluate(id => { const u = Uc(id); u.on = true; for (const o of field('p')) { o.act = o !== u; o.ms = 0; } const e = field('e').find(o => !o.boss), q = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [u.x + a, u.y + b]).find(([x, y]) => inMap(x, y) && !unitAt(x, y) && stepCost(e, x, y) < 9); [e.x, e.y] = q; e.hp = 1; e.st.def = 0; e.st.spd = 0; e.st.con = 1; e.it = []; u.st.str = 30; u.st.skl = 60; battleMain(); }, id);
    await until(p, nm, s => s.wait && s.ph === 'p'); const tap = () => p.evaluate(id => { const u = Uc(id); emit({ t: 'tap', x: u.x, y: u.y }); }, id);
    for (let i = 0; i < 20 && !(await st(p)).cmd; i++) { await tap(); await p.waitForTimeout(150); }
    await p.locator('#cmd button', { hasText: '捕獲' }).first().click(); await p.waitForTimeout(150); await p.click('#fc [data-a=ok]');
    if (how !== 'そのまま') { const s = await until(p, nm, s => /ここで待機/.test(s.tip) || s.turn > 1); if (!s || s.turn > 1) { if (s) ng(nm, '再移動の案内が出ない'); await p.close(); return; }
      if (how === '外を押す') { await p.evaluate(() => emit({ t: 'tap', x: 0, y: 0 })); await until(p, nm, s => /外です/.test(s.tip)); }
      if (how === 'ターン終了') await p.click('#bEnd'); else await p.click('#tipB'); }
    if (!autoend && how !== 'ターン終了') { await until(p, nm, s => /全員の行動が済みました/.test(s.tip) && s.on); await p.waitForTimeout(100); await p.click('#tipB'); }
    if (await until(p, nm, s => s.turn > 1 || s.ph !== 'p')) console.log('ok', nm); await p.close();
  };
  await Promise.all([tiles('折りたたみ', 693, 645, 2), tiles('縦', 390, 844, 2), tiles('横', 844, 390, 2), tiles('PC', 1280, 720, 1),
    (async () => { for (const a of [['orgh', 1, 'そのまま'], ['gareth', 1, '待機'], ['rent', 1, 'ターン終了']]) await cap(...a); })(), (async () => { for (const a of [['orgh', 0, 'そのまま'], ['gareth', 0, '外を押す'], ['rent', 0, 'ターン終了']]) await cap(...a); })()]);
  await b.close(); process.exit(bad);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
