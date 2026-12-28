// 地図の画面を撮る。 node shot-map.js '[[章の番号(0始まり),幅,高さ],...]' → l番号.png（要サーバー）
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();await Promise.all(JSON.parse(process.argv[2]).map(async([n,w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,300)));
await p.addInitScript(()=>localStorage.setItem('ardia.opt',JSON.stringify({bgm:0,se:0,anim:'map',spd:20,zoom:0,autoend:0})));await p.goto(process.env.ARDIA_URL||'http://localhost:8123/ardia/');await p.waitForTimeout(500);
await p.evaluate(n=>{resetUI();newGame({casual:1});S.rng=3;for(const id of ['yuris','gareth','miley','orgh','elna','rent','nagi',...(n>3?['vict','rosetta','bram','fana','isane','theod','therese']:[])])joinAt(id);setupChapter(n);autoDeploy();S.phase='p';S.seen.wave=1;battleMain().catch(e=>console.error(e))},n);
for(let i=0;i<90&&!(await p.evaluate(()=>!!waiter&&!$('hud').hidden&&S.phase==='p'));i++){await p.evaluate(()=>{if(!$('talk').hidden)$('tskip').click()});await p.waitForTimeout(60)}

await p.evaluate(()=>{V.showCur=false;const w=S.map[0].length,h=S.map.length;V.k=Math.max(1,Math.min(Math.floor(innerWidth/(w*32)),Math.floor((innerHeight-90)/(h*32))));clampCam()});await p.waitForTimeout(300);await p.screenshot({path:`l${n}.png`})}));await b.close()})();
