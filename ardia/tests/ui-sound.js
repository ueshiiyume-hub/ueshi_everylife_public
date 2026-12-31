// 録音の効果音：全部届いて鳴る。使っている名前に抜けがない。環境音の輪と川の音。届かないときは合成の音に代わる。画面を離れると消える
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..'), U = process.env.ARDIA_URL || 'http://localhost:8123/ardia/', { begin } = require('./scenes.js');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), ok = (n, v, x = '') => console.log(v ? 'ok' : 'NG', n, v ? '' : JSON.stringify(x)), w = ms => new Promise(r => setTimeout(r, ms));
  const till = async (p, f) => { for (let i = 0; i < 200; i++) { if (await p.evaluate(f)) return true; await w(50); } return false; };
  const src = ['js', 'art'].flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(root, d, f), 'utf8'))).join('\n'), have = new Set(fs.readdirSync(path.join(root, 'sfx')).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)));
  const used = new Set([...src.matchAll(/Snd\.se\('(\w+)'\)/g), ...src.matchAll(/^@se (\w+)/gm), ...src.matchAll(/Snd\.se\([^()]*\? '(\w+)' : '(\w+)'\)/g)].flatMap(m => m.slice(1).filter(Boolean))), jing = [...src.matchAll(/Snd\.jingle\('(\w+)'\)/g)].map(m => 'j-' + m[1]);
  ok(`使っている音 ${used.size}種と合図に、録音がある`, [...used, ...jing].every(k => have.has(k)), [...used, ...jing].filter(k => !have.has(k)));
  const open = async cut => { const p = await b.newPage({ viewport: { width: 640, height: 400 } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.route('**/music/*', r => r.fulfill({ status: 404 })); if (cut) await p.route('**/sfx/*', r => r.fulfill({ status: 404 }));
    await p.addInitScript(() => { window.N = { buf: 0, osc: 0, loop: 0 }; const s = AudioBufferSourceNode.prototype.start, o = OscillatorNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { N[this.loop ? 'loop' : 'buf']++; return s.apply(this, a); }; OscillatorNode.prototype.start = function (...a) { N.osc++; return o.apply(this, a); }; }); await p.goto(U); await p.waitForSelector('[data-a=new]'); await p.evaluate(() => { OPT.bgm = 0; OPT.se = 6; Snd.init(); }); return p; };
  const full = async () => {
    const p = await open(), n = [...have].filter(f => !f.startsWith('a-')).length; ok(`録音が全部届く`, await till(p, `Snd.pack[0]===${n}&&!Snd.pack[1]`), [n, await p.evaluate(() => Snd.pack)]);
    const r = await p.evaluate(async l => { const bad = []; for (const k of l) { const o = { ...N }; Snd.se(k); if (N.buf !== o.buf + 1 || N.osc !== o.osc) bad.push(k); await new Promise(r => setTimeout(r, 35)); } return bad; }, [...used]); ok('どの音も、録音で一つだけ鳴る', !r.length, r);
    ok('同じ音を同時に重ねない', await p.evaluate(() => { const o = N.buf; for (let i = 0; i < 5; i++) Snd.se('light'); return N.buf <= o + 1; })); ok('合図も録音', await p.evaluate(() => { const o = N.buf; Snd.jingle('win'); return N.buf === o + 1; }));
    await begin(p, 4, 10, 5); await p.evaluate(() => Snd.amb(mapAmb())); ok('川が見えると、川の音が大きくなる', await till(p, () => Snd.river > 0.15), await p.evaluate(() => Snd.river)); ok('環境音が回る', await till(p, () => N.loop >= 2)); await p.evaluate(() => resetUI()); await p.evaluate(() => titleScreen()); ok('題字に戻ると、川の音は消える', await till(p, () => !Snd.river));
    await p.evaluate(() => { OPT.se = 0; Snd.vol(); }); ok('効果音0なら鳴らない', await p.evaluate(() => { const o = N.buf + N.osc; Snd.se('hit'); Snd.jingle('win'); return N.buf + N.osc === o; })); await p.close();
  };
  const cut = async () => { const p = await open(1); await till(p, () => Snd.pack[1] > 80); const r = await p.evaluate(async l => { const bad = []; for (const k of l) { const o = N.buf + N.osc; Snd.se(k); if (N.buf + N.osc === o) bad.push(k); await new Promise(r => setTimeout(r, 20)); } Snd.amb('fire'); return bad; }, [...used]); ok('届かないときは、合成の音で鳴る', !r.length, r); await p.close(); };
  await Promise.all([full(), cut()]); await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
