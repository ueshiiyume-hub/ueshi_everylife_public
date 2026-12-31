// 胴の絵の左右の端を高さ16段で測り、rig.js の RIG.edges に入れる表を出す（胴のねじりに使う）
// 絵や切り抜きを変えたら、ardia/ で  node proto-art/edges.js  を実行し、出た行で rig.js の RIG.edges の行を置き換える
// 遊ぶ最中に画素を読むと、index.html を直接開いたときにブラウザーに止められるので、前もって測っておく
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
(async () => {
  const sv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }).listen(0); await new Promise(k => sv.once('listening', k));
  const b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://localhost:${sv.address().port}/`);
  console.log('RIG.edges=' + await p.evaluate(async () => {
    await ART.load(); const o = {}, n = 48, W = 256;
    for (const id in RIGS) {
      const A = RIGS[id], r = A.map && A.map.body, D = RIG[id]; if (!r || !D || D.mount || D.key) continue;
      const c = document.createElement('canvas'); c.width = W; c.height = n; const g = c.getContext('2d'); g.drawImage(A.img, r[0], r[1], r[2], r[3], 0, 0, W, n); const d = g.getImageData(0, 0, W, n).data, L = [];
      for (let j = 0; j < n; j++) { let a = W, z = -1; for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 110) { a = Math.min(a, i); z = i; } L.push(z < a ? null : [a / W, (z + 1) / W]); }
      if (!L.some(v => v)) { continue; /* 盾だけの絵 */ }
      for (let j = 0; j < n; j++) if (!L[j]) L[j] = L[j - 1] || L.find(v => v);
      // 縁の飾りで端がぶれないよう、上下をならしてから16段にまとめる（胴の絵の幅を100とする）
      o[id] = [0, 1].map(k => [...Array(16)].map((_, i) => { let t = 0; for (let q = -3; q <= 3; q++) t += L[Math.max(0, Math.min(n - 1, i * 3 + 1 + q))][k]; return Math.round(t / 7 * 100); }));
    }
    return JSON.stringify(o).replace(/"(\w+)":/g, '$1:');
  }) + ';'); await b.close(); sv.close();
})();
