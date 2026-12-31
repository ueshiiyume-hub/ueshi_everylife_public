// 戦闘の人物の体つきと姿勢：頭身がそろっている・足が地面に着いている・武器が枠から切れない・打つときに前へ体重が乗る・手本の動きが途中で崩れない
const { chromium } = require('playwright'), U = process.env.ARDIA_URL || 'http://localhost:8123/ardia/';
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', (e.stack || e.message).slice(0, 300)));
  await p.goto(U); await p.waitForSelector('[data-a=new]');
  const r = await p.evaluate(async () => {
    await ART.load(); const W = 760, H = 560, A = { cx: 270, gy: 500, s: .285 * 1.14 }, out = { feet: [], cut: [], head: [], shift: [], clip: [], back: [], n: 0 };
    const kind = R => R.bow ? 'bow' : R.cast ? 'magic' : R.staff ? 'staff' : null;
    const box = c => { const a = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data; let t = H, d = 0, edge = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a[(y * W + x) * 4 + 3] > 120) { if (y < t) t = y; d = y; if (!y || !x || x === W - 1) edge = 1; } return { t, d, edge }; };
    for (const id in RIG) {
      const R = RIG[id]; if (!R || !R.parts || R.key || R.mount || !R.hip || !RIG.has(id) || !R.kn) continue; out.n++;
      const g = GRIP[id], k = kind(R) || (g ? g[0] : 'sword'), M = MOVE[k], st = k === 'sword' ? STY[id] || {} : {}, draw = (n, q = {}) => { const c = document.createElement('canvas'); c.width = W; c.height = H; RIG.draw(c, id, { ...M.i, ...st, ...(M[n] || MOVE[n]), ...(n === 'i' ? st : {}), wk: k, t: 0, ...q }, A); return box(c); };
      // 立ち姿：一番低い所が地面（靴の底の厚みぶんまで）
      const i = draw('i'); if (Math.abs(i.d - A.gy) > 6) out.feet.push([id, i.d - A.gy]);
      for (const n of ['w', 's', 'f', 'w2', 's2', 'f2', 'hit', 'dodge', 'guard']) if (M[n] || MOVE[n]) { const z = draw(n); if (z.edge) out.cut.push([id, n]); }
      if (!RIG.edges[id]) out.clip.push([id, '胴の端の表がない（proto-art/edges.js）']);
      // 手本の動き：どのコマも枠から切れず、足が地面から大きく離れず、最後は自分の構えに戻る
      const of = RIG.of, u = { u: { id, mt: 0 }, k }; RIG.of = () => id;
      for (const c of k === 'sword' ? ['up', 'down'] : ['lance', 'axe'].includes(k) ? [k] : []) {
        const C = MOVE.cut[c]; for (let t = C.from; t <= C.end; t += 3) { const q = MOVE.clip(u, c, t); if (Object.values(q).flat().some(v => typeof v === 'number' && !isFinite(v))) { out.clip.push([id, c, t, '数でない']); continue; } const z = draw(null, q); if (z.edge || z.d - A.gy > 10 || z.d - A.gy < -8) out.clip.push([id, c, +t.toFixed(1), z.edge ? '切れた' : z.d - A.gy]); }
        const e = MOVE.clip(u, c, C.end), I = { ...M.i, ...st }, df = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180); if (Math.abs(e.ys) > 1 || Math.abs(e.yh) > 1 || df(e.wa, I.wa) > 2 || df(e.arm, I.arm) > 2) out.back.push([id, c]);
      } RIG.of = of;
      // 頭身：背丈 ÷ 頭（頭頂からあごまで）。若い人6.2、大人6.7、体の大きな人7くらい
      const B = RIG.build(id), hd = R.parts.head.poly.map(v => v[1]), top = RIGS[id].map.head[5], chin = R.neck[1], h = (chin - top) * B.h, all = R.foot[1] - chin + h + (R.ank[1][1] - R.hip[1]) * (B.l - 1), v = all / h; if (v < 5.9 || v > 7.8) out.head.push([id, +v.toFixed(1)]);
      if (['sword', 'lance', 'axe'].includes(k) && !(M.s.hx > (st.hx ?? M.i.hx) && M.w.hx < 0)) out.shift.push(id);
    }
    return out;
  });
  const ok = (n, v) => console.log(!v.length ? 'ok' : 'NG', n, v.length ? JSON.stringify(v) : '');
  ok('絵がそろっている ' + r.n, r.n >= 20 ? [] : [r.n]); ok('頭身がそろっている', r.head); ok('足が地面に着いている', r.feet); ok('どの姿も枠から切れない', r.cut); ok('打つときは前、振りかぶるときは後ろに体重が乗る', r.shift);
  ok('手本の動きが途中で崩れない', r.clip); ok('打ち終わると自分の構えに戻る', r.back);
  await b.close(); process.exit([r.clip, r.back, r.head, r.feet, r.cut, r.shift].some(v => v.length) ? 1 : 0);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
