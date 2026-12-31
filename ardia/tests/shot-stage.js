// 章ごとの見せ場を撮る。 node shot-stage.js 出力先 [幅 高さ] [名前...]　連続写真（名前.png）を作る。VIDEO=1 で動画（名前.webm）も残す
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
const [out, w = 1280, h = 720, ...pick] = process.argv.slice(2), W = +w, H = +h, MT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const { L, begin } = require('./scenes.js');
(async () => {
  const sv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0); await new Promise(k => sv.once('listening', k)); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), q = Object.keys(L).filter(k => !pick.length || pick.some(p => k.startsWith(p)));
  const one = async n => {
    const [ch, [x, y], code, ms] = L[n], c = await b.newContext({ viewport: { width: W, height: H }, ...(process.env.VIDEO ? { recordVideo: { dir: out, size: { width: W, height: H } } } : {}) }), p = await c.newPage(), v0 = Date.now(); p.on('pageerror', e => console.log(n, 'エラー', (e.stack || e.message).slice(0, 400)));
    await p.addInitScript(() => localStorage.setItem('ardia.opt', JSON.stringify({ bgm: 0, se: 0, anim: 'map', spd: 1, zoom: 0, autoend: 0 }))); await p.goto(`http://localhost:${sv.address().port}/`); await p.waitForSelector('[data-a=new]');
    await begin(p, ch, x, y); await p.waitForTimeout(900);
    if (process.env.VIDEO) fs.writeFileSync(path.join(out, n + '.txt'), String((Date.now() - v0) / 1000 - 0.4));
    const run = p.evaluate(`(async()=>{window.fin=0;try{${code}}catch(e){console.error(e);window.err=e.stack}window.fin=1})()`); run.catch(() => {}); const t0 = Date.now(), im = []; if (n === 'sword7') setTimeout(() => p.evaluate(() => { $('talk').click(); $('talk').click(); }), 700);
    while (Date.now() - t0 < ms * (process.env.VIDEO ? 1.25 : 1)) { if (process.env.VIDEO) await p.waitForTimeout(200); else { im.push([Date.now() - t0, await p.screenshot({ type: 'jpeg', quality: 70 })]); await p.waitForTimeout(120); } }
    const e = await p.evaluate(() => [window.err, window.fin, V.layer.length, V.off.size]); if (e[0] || n !== 'sword7' && !e[1]) console.log(n, '終わらない', e); if (n !== 'dawn8' && (e[2] || e[3])) console.log(n, '残り', e);
    if (im.length) { const k = 12, l = Array.from({ length: k }, (_, i) => im[Math.round(i * (im.length - 1) / (k - 1))]), s = await b.newPage({ viewport: { width: 1600, height: Math.ceil(k / 4) * Math.round(400 * H / W) } }); await s.setContent(`<style>*{margin:0}body{display:grid;grid-template-columns:repeat(4,400px);background:#000}div{position:relative}img{width:400px;display:block}b{position:absolute;left:4px;top:2px;color:#ff0;font:14px sans-serif;text-shadow:0 0 3px #000}</style>` + l.map(([t, d]) => `<div><img src="data:image/jpeg;base64,${d.toString('base64')}"><b>${(t / 1000).toFixed(1)}</b></div>`).join('')); await s.screenshot({ path: path.join(out, n + '.png') }); await s.close(); }
    const v = p.video(); await c.close(); if (v) fs.renameSync(await v.path(), path.join(out, n + '.webm')); console.log(n, im.length || '');
  };
  await Promise.all((process.env.VIDEO ? [0, 1] : [0, 1, 2]).map(async () => { while (q.length) await one(q.shift()); })); await b.close(); sv.close();
})();
