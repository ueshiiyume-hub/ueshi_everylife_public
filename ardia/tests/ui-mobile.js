// node mob.js 名前 幅 高さ
const {chromium}=require('playwright');const [,,nm,W,H]=process.argv;(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:+W,height:+H},hasTouch:+W<1000,isMobile:+W<1000});const p=await c.newPage();let i=0;
p.on('pageerror',e=>console.log(nm,'ERR',e.message,(e.stack||'').slice(0,400)));
await p.addInitScript(()=>{if(!localStorage['ardia.opt'])localStorage.setItem('ardia.opt',JSON.stringify({bgm:0,se:0,anim:'full',spd:1,zoom:0,autoend:0}))});
const w=ms=>p.waitForTimeout(ms),E=(f,a)=>p.evaluate(f,a);const shot=async k=>{await p.screenshot({path:`m_${nm}_${k}.png`});const o=await E(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)console.log(nm,k,'横はみ出し',o)};
const until=async(f,t=9000)=>{const s=Date.now();while(Date.now()-s<t){if(await E(f))return true;await w(50)}console.log(nm,'待ち切れ',String(f).slice(0,80));return false};
await p.goto(process.env.ARDIA_URL||'http://localhost:8123/ardia/');await w(900);await shot('1title');
await E(()=>{resetUI();newGame({casual:1});S.rng=5;for(const id of D.playable)if(!Uc(id)&&id!=='ragnar')joinAt(id);S.gold=9000;setupChapter(4);S.phase='prep';runChapter()});
await until(()=>!!document.querySelector('[data-t=go]'));await w(300);await shot('2prep');await E(()=>document.querySelector('[data-t=items]').click());await w(500);await shot('3items');
await E(()=>{status(Uc('yuris'),roster())});await w(400);await shot('4status');await E(()=>resetUI());
await E(()=>{const S0=S;autoDeploy();commitDeploy();S.phase='p';S.turn=0;$('page').hidden=true;battleMain().catch(e=>console.error(e))});
await until(()=>{if(!$('talk').hidden)$('tskip').click();return !!waiter&&!$('hud').hidden},14000);await w(400);
await E(()=>{const y=Uc('yuris');emit({t:'tap',x:y.x,y:y.y})});await w(400);await shot('5map');
await E(()=>{const y=Uc('yuris');emit({t:'tap',x:y.x,y:y.y})});await w(400);await shot('6cmd');
await E(()=>{resetUI();const y=Uc('yuris'),e=field('e')[0];y.x=e.x-1;y.y=e.y;y.it=[mkItem('steelsword')];y.wr.sword=4;y.st.skl=20;y.st.spd=20;y.st.str=20;y.x=e.x;e.x=y.x+1;S.fired.k=1;const f=eqw(y);window.done=0;doFight(y,e,f,false).then(()=>done=1)});
await until(()=>{if(!$('talk').hidden)$('tskip').click();return !$('battle').hidden});for(const t of [500,700,700]){await w(t);await shot('7bat'+(i++))}
await until(()=>window.done,14000);await w(200);
await E(()=>{resetUI();talk('yuris|灯りが見える。あれが、リュートの町か。\nelna|ええ。今夜はあそこで休みましょう。',{bg:'dusk'})});await w(1200);await shot('8talk');
await E(()=>{resetUI();$('talk').hidden=true;$('story').hidden=true;const y=Uc('yuris');let r=addExp(y,100);xpUI(r)});await w(1500);await shot('9lv');
await E(()=>{resetUI();const y=Uc('gareth').cls==='paladin'?Uc('rent'):Uc('gareth');y.lv=12;promoUI(y,promote(y))});await w(1500);await shot('Apromo');
await E(()=>{resetUI();helpUI()});await w(400);await shot('Bhelp');console.log('ok ',nm,'最後まで表示');
await b.close()})();
