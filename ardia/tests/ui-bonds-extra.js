// 縁の細かな条件（麦・徴税官・外伝での置き去り）
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const run=async(name,setup,check)=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(()=>localStorage.setItem('ardia.opt',JSON.stringify({bgm:0,se:0,anim:'map',spd:20,zoom:0,autoend:0})));await p.goto(process.env.ARDIA_URL||'http://localhost:8123/ardia/');await p.waitForTimeout(500);
await p.evaluate(()=>{window.TX=[];const t0=talk;talk=(s,o)=>{TX.push(s);return t0(s,o)};resetUI();newGame({casual:1});S.rng=3;S.gid=1;for(const id of ['yuris','gareth','miley','orgh','elna','rent','nagi','vict','rosetta','bram','fana','isane','theod','therese'])joinAt(id)});
await p.evaluate(setup);let r=null;const t=Date.now();while(Date.now()-t<30000){r=await p.evaluate(check);if(r)break;await p.evaluate(()=>{if(!$('talk').hidden)$('tskip').click();else if(document.querySelector('.tcard'))document.querySelector('.tcard').click();else if(!$('modal').hidden){const q=$('modal').lastElementChild?.querySelector('button');if(q)q.click()}});await p.waitForTimeout(50)}
console.log(r?'ok ':'NG ',name,r||await p.evaluate(()=>JSON.stringify([S.ch,S.phase,S.flags,TX.slice(-1)]).slice(0,300)));await p.close()};
const win=()=>{};
await Promise.all([
run('麦3台→5章で疲労0',()=>{for(const u of S.units)u.ft=9;S.flags.grain=3;setupChapter(4);S.phase='story';runChapter()},()=>S.phase==='prep'&&TX.some(t=>/焼きたてのパン/.test(t))&&roster().every(u=>!u.ft)&&'全員0'),
run('麦2台→5章で変化なし',()=>{for(const u of S.units)u.ft=9;S.flags.grain=2;setupChapter(4);S.phase='story';runChapter()},()=>S.phase==='prep'&&!TX.some(t=>/焼きたてのパン/.test(t))&&roster().some(u=>u.ft===9)&&'疲労9のまま'),
run('徴税官を倒す→決着の縁',()=>{S.flags.tax=1;setupChapter(4);autoDeploy();S.phase='p';spawn(chap().events.find(e=>e.spawn&&/taxman/.test(String(e.s))).spawn);const t=S.units.find(u=>u.tag==='tax');kill(t,Uc('yuris'));victory()},()=>S.flags.tax===2&&S.ch===5&&bondsOn().some(b=>b.id==='tax2')&&!bondsOn().some(b=>b.id==='tax')&&'決着'),
run('外伝2の置き去り→7章では戻らない',()=>{setupChapter(9);S.phase='p';autoDeploy();const o=Uc('orgh');for(const u of field('p'))if(u!==o){u.on=false;u.esc=1}victory()},()=>S.ch===6&&S.phase==='prep'&&Uc('orgh').away===2&&'王都に囚われ'),
run('終章で救出される',()=>{Uc('orgh').away=2;setupChapter(7);S.phase='story';runChapter()},()=>S.ch===7&&S.phase==='prep'&&!Uc('orgh').away&&TX.some(t=>/王都の地下牢から/.test(t))&&'復帰')]);await b.close()})();
