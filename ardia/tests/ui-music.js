// 曲のファイル：流れる・続きから戻る・頭へ戻る・届かないときは合成の曲になる・直接開いても鳴る
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const U = process.env.ARDIA_URL, root = path.resolve(__dirname, '..'), have = fs.existsSync(path.join(root, 'music/title.mp3'));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), ok = (n, v, x = '') => console.log(v ? 'ok' : 'NG', n, x), w = t => new Promise(r => setTimeout(r, t));
  const open = async (url, cut) => { const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); if (cut) await p.route('**/music/*', r => r.abort()); await p.goto(url); await p.waitForSelector('[data-a=new]'); await p.evaluate(() => Snd.init()); return p; };
  const till = (p, f, a) => p.waitForFunction(f, a, { timeout: 25000 }).then(() => 1, () => 0);
  const srv = async () => {
    const p = await open(U); ok('題字の曲', await till(p, () => Snd.src === 'title' && Snd.at > .3));
    await p.evaluate(() => Snd.bgm('field1')); ok('戦場の曲', await till(p, () => Snd.src === 'field1' && Snd.at > 2));
    await p.evaluate(() => Snd.bgm('enemy')); await w(300); ok('敵の番は合成の曲', await p.evaluate(() => Snd.src === 'synth'));
    await p.evaluate(() => Snd.bgm('field1')); ok('続きから戻る', await till(p, () => Snd.src === 'field1') && await p.evaluate(() => Snd.at > 1.8));
    await p.evaluate(() => { Snd.bgm('prep'); }); await till(p, () => Snd.src === 'camp' && Snd.at > 1); await p.evaluate(() => Snd.bgm('camp')); ok('準備と野営は同じ曲のまま', await p.evaluate(() => Snd.now === 'camp' && Snd.at > .9));
    await p.evaluate(() => { Snd.bgm(null); Snd.bgm('field1'); }); await till(p, () => Snd.src === 'field1'); ok('章が変われば頭から', await p.evaluate(() => Snd.at < 1));
    // 曲の長さだけ縮めて、頭へ戻ることを見る
    await p.evaluate(() => { Snd.bgm(null); const f = AudioContext.prototype.decodeAudioData; AudioContext.prototype.decodeAudioData = function (a, y, n) { return f.call(this, a, q => { const c = this.createBuffer(q.numberOfChannels, q.sampleRate * 3, q.sampleRate); y(c); }, n); }; Snd.bgm('title'); }); await till(p, () => Snd.src === 'title');
    const v = []; for (let i = 0; i < 24; i++) { v.push(await p.evaluate(() => Snd.at)); await w(300); } ok('終わると頭へ戻る', v.some((x, i) => i && x < v[i - 1]) && Snd_ok(v), v.map(x => x.toFixed(1)).join(' ')); await p.close();
  };
  const Snd_ok = v => Math.max(...v) < 6;
  const cut = async () => { const p = await open(U, 1); ok('届かないときは合成の曲', await till(p, () => Snd.src === 'synth' && Snd.now === 'title')); await p.close(); };
  const file = async () => { const p = await open('file://' + path.join(root, 'index.html')); ok('直接開いたとき', await till(p, h => Snd.src === (h ? 'title' : 'synth'), have)); await p.evaluate(() => { OPT.bgm = 0; Snd.vol(); Snd.bgm(null); }); await p.close(); };
  if (!have) console.log('曲のファイルがないので、合成の曲だけを確かめる'); await Promise.all([have && srv(), cut(), file()]); await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
