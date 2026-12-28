// キーボード操作
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('requestfailed',r=>console.log('読込失敗（書体なら問題なし）',r.url().slice(0,80)));const E=(f)=>p.evaluate(f);
await p.addInitScript(()=>localStorage.setItem('ardia.opt',JSON.stringify({bgm:0,se:0,anim:'map',spd:20,zoom:0,autoend:0})));await p.goto(process.env.ARDIA_URL||'http://localhost:8123/ardia/');await p.waitForTimeout(500);
await E(()=>{resetUI();newGame({casual:1});setupChapter(0);S.phase='story';runChapter()});for(let i=0;i<120&&!(await E(()=>!!waiter&&!$('hud').hidden));i++){await E(()=>{if(!$('talk').hidden)$('tskip').click();const t=document.querySelector('.tcard');if(t)t.click()});await p.waitForTimeout(60)}
const k=async(x,t=200)=>{await p.keyboard.press(x);await p.waitForTimeout(t)};const ok=(n,v,d)=>console.log(v?'ok ':'NG ',n,d??'');
await k('Tab');const a=await E(()=>JSON.stringify(V.cur));await k('z',300);const n=await E(()=>V.sel&&V.move?V.move.size:0);ok('Zで選択',n>0,n);
await k('ArrowRight');const c=await E(()=>JSON.stringify(V.cur));ok('矢印でカーソル',c!==a,a+'→'+c);
await k('z',900);const m=await E(()=>$('cmd').hidden?'':$('cmd').innerText.replace(/\n+/g,'/'));ok('Zで移動してメニュー',/待機/.test(m),m);
await k('x',300);ok('Xで戻る',await E(()=>$('cmd').hidden));await k('x',300);
await k('d',300);const d=await E(()=>V.danger?V.danger.size:0);ok('Dで敵範囲',d>0,d);
await k('e',400);ok('Eでターン終了の確認',await E(()=>/ターンを終えますか/.test($('modal').innerText)));await b.close()})();
