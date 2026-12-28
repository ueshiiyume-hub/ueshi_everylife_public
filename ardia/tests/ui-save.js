// 保存→再読込→つづきから、巻き戻し、敗北、扉の再描画時間
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,400)));
await p.addInitScript(()=>{localStorage.setItem('ardia.opt',JSON.stringify({bgm:0.5,se:0.5,anim:'map',spd:20,zoom:0,autoend:0}))});const w=ms=>p.waitForTimeout(ms),E=(f,a)=>p.evaluate(f,a);
const until=async(f,t=9000)=>{const s=Date.now();while(Date.now()-s<t){if(await E(f))return true;await E(()=>{if(!$('talk').hidden)$('tskip').click();const t=document.querySelector('.tcard');if(t)t.click()});await w(50)}console.log('待ち切れ',String(f).slice(0,90));return false};
const idle=()=>until(()=>!!waiter&&!$('hud').hidden&&S.phase==='p');const click=async(sel,re)=>E(([s,re])=>{const q=[...document.querySelectorAll(s+' button:not(:disabled)')].find(z=>new RegExp(re).test(z.innerText));if(q)q.click();return !!q},[sel,re]);const ok=(k,v)=>console.log(v?'ok ':'NG ',k);
await p.goto(process.env.ARDIA_URL||'http://localhost:8123/ardia/');await w(600);
// 本物のクリックで開始
await p.click('text=はじめから');await w(300);for(let k=0;k<3;k++){await w(250);const q=await E(()=>{const l=$('modal').lastElementChild;if(!l)return'';const b=l.querySelector('button');const t=l.innerText.slice(0,12);b.click();return t});if(q)console.log('問い',q.replace(/\n/g,'/'))}
await idle();ok('はじめから→1章の自分の番',true);console.log('音楽',await E(()=>Snd.now));
for(let i=0;i<2;i++){await E(()=>emit({t:'end'}));await w(200);await click('#modal','終了|終える');await w(200);await idle()}
const a=await E(()=>({t:S.turn,p:field('p').map(u=>u.id+u.x+','+u.y+','+u.hp).join()}));console.log(a.t,'ターン目');
await p.reload();await w(700);ok('つづきから表示',await click('.title','つづきから'));await idle();const c=await E(()=>({t:S.turn,p:field('p').map(u=>u.id+u.x+','+u.y+','+u.hp).join()}));ok('再読込で同じ盤面 '+c.t,JSON.stringify(a)===JSON.stringify(c));
await E(()=>emit({t:'menu'}));await w(200);ok('巻き戻し',await click('#cmd','巻き戻し'));await w(300);await click('#modal','ターン目');await w(500);await idle();ok('ターンが戻る '+await E(()=>S.turn)+' 残り'+await E(()=>S.rew),(await E(()=>S.turn))<c.t);
await E(()=>{const y=Uc('yuris');y.hp=1;y.st.spd=0;y.st.lck=0;y.st.def=0;const e=field('e')[0];const f=eqw(e);window.kk=setInterval(()=>{},1e6);for(const [dx,dy] of DIRS){const x=y.x+dx,z=y.y+dy;if(inMap(x,z)&&!unitAt(x,z)){e.x=x;e.y=z;e.ai='atk';e.st.skl=20;e.st.str=20;break}}emit({t:'end'})});await w(200);await click('#modal','終了|終える');
await until(()=>/灯は、まだ/.test($('modal').innerText));ok('敗北画面',await E(()=>/灯は、まだ/.test($('modal').innerText)));console.log(await E(()=>$('modal').innerText.replace(/\n+/g,'/')));await p.screenshot({path:'f_lose.png'});await click('#modal','やり直す');await w(800);await idle();ok('章のやり直し '+await E(()=>S.turn),(await E(()=>S.turn))===1);
console.log('地形の描き直しms',await E(()=>{resetUI();setupChapter(5);const f=S.map.findIndex(r=>r.includes('D')),x=S.map[f].indexOf('D');const t=performance.now();setTer(x,f,'_');if(typeof rebuild==='function')rebuild();return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(Math.round(performance.now()-t)))))}));
await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
