// 歩く間のカメラ：壁ぎわでも足が止まらず、画面がとばず、歩く人が見出しや情報窓に隠れない
const { chromium } = require('playwright'), U = process.env.ARDIA_URL || 'http://localhost:8123/ardia/';
(async () => {
  const b = await chromium.launch(), ok = (n, v, x = '') => console.log(v ? 'ok' : 'NG', n, JSON.stringify(x));
  const run = async (w, h) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log('ERR', (e.stack || e.message).slice(0, 300)));
    await p.addInitScript(() => localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'map', spd: 1, zoom: 0, autoend: 0 }))); await p.goto(U); await p.waitForSelector('[data-a=new]');
    await p.evaluate(async () => { await ART.load(); });
    for (const [n, ch, path] of [['三章の左の壁沿い', 2, [[1, 13], [1, 3]]], ['三章の左の壁沿い（下へ）', 2, [[1, 4], [1, 15]]], ['三章の右の壁沿い', 2, [[22, 15], [22, 4]]], ['三章の下の壁沿い', 2, [[2, 15], [21, 15]]], ['五章を横切る', 4, [[1, 5], [9, 5]]]]) {
      const r = await p.evaluate(async ([ch, [[x0, y0], [x1, y1]]]) => {
        resetUI(); newGame({ casual: 1 }); for (const i of ['yuris', 'elna']) joinAt(i); setupChapter(ch); S.turn = 2; S.phase = 'p'; $('page').hidden = true; V.on = true; const u = Uc('yuris'); for (const o of S.units) o.on = false; Object.assign(u, { x: x0, y: y0, on: true }); resize(); hudOn(); centerOn(x0, y0);
        const path = [[x0, y0]]; while (path[path.length - 1].join() !== [x1, y1].join()) { const [a, c] = path[path.length - 1]; path.push([a + Math.sign(x1 - a), c + Math.sign(y1 - c)]); }
        await new Promise(r => setTimeout(r, 120)); const l = []; let live = 1; const f = t => { const o = V.off.get(u.uid) || u, T = ts(); l.push([t, o.x, o.y, V.x, V.y, o.x * T - V.x, o.y * T - V.y]); if (live) requestAnimationFrame(f); }; requestAnimationFrame(f);
        const t0 = performance.now(); await walkSafe(u, path); const ms = performance.now() - t0; live = 0; let stall = 0, s0 = null, jump = 0; const T = ts(), pd = pads(), end = l.findIndex(q => q[1] === x1 && q[2] === y1);
        l.forEach((q, i) => { if (!i) return; const z = l[i - 1], dt = Math.max(8, q[0] - z[0]); if (i <= end || end < 0) { if (q[1] === z[1] && q[2] === z[2]) { s0 ??= z[0]; stall = Math.max(stall, q[0] - s0); } else s0 = null; } if (dt < 40) jump = Math.max(jump, Math.hypot(q[3] - z[3], q[4] - z[4]) / dt * 16.7 / T); });
        const hid = l.filter(q => q[5] < -1 || q[5] > V.W - T + 1 || q[6] < pd.t - T * 0.5 || q[6] > V.H - T + 1).length; return { steps: path.length - 1, ms: Math.round(ms), stall: Math.round(stall), jump: +jump.toFixed(2), hid };
      }, [ch, path]);
      ok(`${w} ${n}`, r.stall < 90 && r.jump < 0.6 && !r.hid && r.ms < r.steps * 130 + 400, r);
    } await p.close();
  };
  await Promise.all([run(1280, 720), run(390, 844), run(844, 390)]); await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
