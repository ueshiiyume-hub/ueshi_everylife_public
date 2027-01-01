// まとめて検証する。 node run.js [--full] [名前の一部...]
// 配信用サーバーを自分で立て、終わったら閉じる。やり直しても失敗したものがあれば終了コード1。
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const root = path.resolve(__dirname, '..'), out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const args = process.argv.slice(2), full = args.includes('--full'), pick = args.filter(a => a !== '--full'), LIMIT = 3;
const jobs = [
  ['validate', 'validate.js'], ['systems', 'ui-systems.js'], ['save', 'ui-save.js'], ['keyboard', 'ui-keyboard.js'], ['oldsave', 'ui-oldsave.js'],
  ['ch3-ch7', 'ui-ch3-ch7.js'], ['chapters', 'ui-chapters.js'], ['bonds-1', 'ui-bonds.js', 'abc'], ['bonds-2', 'ui-bonds.js', 'def'], ['bonds-extra', 'ui-bonds-extra.js'], ['pairs', 'ui-pairs.js'],
  ['art', 'ui-art.js'], ['battle', 'ui-battle.js'], ['tap', 'ui-tap.js'], ['music', 'ui-music.js'], ['sound', 'ui-sound.js'], ['place', 'ui-place.js'], ['pose', 'ui-pose.js'], ['stage', 'ui-stage.js'], ['show-1', 'ui-show.js', 0], ['show-2', 'ui-show.js', 1], ['show-calm-1', 'ui-show.js', 0, 'calm'], ['show-calm-2', 'ui-show.js', 1, 'calm'], ['reach', 'ui-reach.js'], ['join', 'ui-join.js'], ['rooms', 'ui-rooms.js'], ['fatigue', 'ui-fatigue.js'], ['recruits', 'ui-recruits.js'], ['walk', 'ui-walk.js'], ['pick-look', 'ui-pick.js', 'look'], ['pick-good', 'ui-pick.js', 'good'], ['pick-bad', 'ui-pick.js', 'bad'], ['mobile-tall', 'ui-mobile.js', 'tall', 390, 844], ['mobile-wide', 'ui-mobile.js', 'wide', 844, 390],
  ...(full ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ['bot-' + n, 'bot.js', n, n, 'map', 1, 75000]) : []),
].filter(j => !pick.length || pick.some(p => j[0].includes(p)));
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const run = ([name, file, ...a], again) => new Promise(done => {
  const t = Date.now(), p = spawn(process.execPath, [path.join(__dirname, file), ...a.map(String)], { cwd: out, env: { ...process.env, ARDIA_URL: url, BOOST: '1' } });
  let s = '', late = false; const k = setTimeout(() => { late = true; p.kill(); }, 120000);
  p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d);
  p.on('close', code => {
    clearTimeout(k); fs.writeFileSync(path.join(out, name + '.txt'), s);
    const bad = s.split('\n').filter(l => /^\s*(NG|ERR|CON|FAIL|RUN|STALL|DUMP)\b|\bNG\b|待ち切れ|横はみ出し|終わらない|STOP (title|timeout)/.test(l));
    const cleared = file !== 'bot.js' || / clear$/m.test(s) || /STOP end/.test(s);
    const ok = !code && !late && !bad.length && cleared && s.trim();
    console.log(`${ok ? (again ? '不安定（単独のやり直しで合格）' : '合格') : again ? '失敗' : '失敗（最後に単独でやり直す）'}  ${name}  ${((Date.now() - t) / 1000).toFixed(0)}秒${late ? '  時間切れ' : ''}`);
    if (!ok) console.log((bad.length ? bad : s.trim().split('\n').slice(-6)).slice(0, 8).map(l => '      ' + l.slice(0, 260)).join('\n'));
    done(ok);
  });
});
let url; srv.listen(0, '127.0.0.1', async () => {
  url = `http://127.0.0.1:${srv.address().port}/`; const q = [...jobs], res = [], redo = [];
  if (!q.length) { console.log('該当する検証がありません'); process.exitCode = 1; return srv.close(); }
  await Promise.all(Array.from({ length: LIMIT }, async () => { while (q.length) { const j = q.shift(); if (await run(j)) res.push(true); else redo.push(j); } }));
  for (const j of redo) res.push(await run(j, true)); // 時々だけ起きる失敗と、必ず起きる失敗を分ける
  const ng = res.filter(x => !x).length; console.log(ng ? `${ng}件失敗（詳しくは tests/out/）` : `${res.length}件すべて合格${redo.length ? `（うち不安定 ${redo.length}件）` : ''}`); process.exitCode = ng ? 1 : 0; srv.close(); srv.closeAllConnections?.();
});
