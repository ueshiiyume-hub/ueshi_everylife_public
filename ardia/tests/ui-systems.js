// 準備画面・店・捕獲・担ぐ・乗り降りなど、共通のしくみ
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});let n=0;
p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,400)));
await p.addInitScript(()=>{if(!localStorage['ardia.opt'])localStorage.setItem('ardia.opt',JSON.stringify({bgm:0,se:0,anim:'full',spd:4,zoom:0,autoend:0}))});
await p.goto(process.env.ARDIA_URL||'http://localhost:8123/ardia/');await p.waitForTimeout(700);
const ok=(k,v)=>console.log(v?'ok  ':'NG  ',k,v===true?'':JSON.stringify(v));const w=ms=>p.waitForTimeout(ms);const shot=k=>p.screenshot({path:'f_'+k+'.png'});
const E=(f,a)=>p.evaluate(f,a);
const until=async(f,t=9000)=>{const s=Date.now();while(Date.now()-s<t){if(await E(f))return true;await E(()=>{if(!$('talk').hidden)$('tskip').click()});await w(60)}return false};
const btn=async(sel,re)=>E(([sel,re])=>{const q=[...document.querySelectorAll(sel+' button:not(:disabled)')].find(z=>new RegExp(re).test(z.innerText));if(!q)return false;q.click();return true},[sel,re]);
const tap=(x,y)=>E(([x,y])=>emit({t:'tap',x,y}),[x,y]);
await shot('title');
await E(()=>{resetUI();newGame({casual:1});S.rng=99;for(const id of ['yuris','gareth','miley','orgh','elna','rent','nagi','vict','rosetta','bram','fana','isane','theod','therese'])joinAt(id);S.gold=30000;setupChapter(3);S.phase='prep';runChapter()});
ok('準備画面',await until(()=>!!document.querySelector('[data-t=go]')));await w(300);await shot('prep');
await E(()=>document.querySelector('[data-t=items]').click());await w(200);await shot('items');
await E(()=>document.querySelector('[data-t=shop]').click());await w(400);await shot('shop');
const g0=await E(()=>S.gold);await E(()=>{document.querySelectorAll('#pS [data-to]')[1].click()});await w(120);await E(()=>document.querySelector('#pS [data-i="1"]').click());await w(200);ok('押しただけでは買わず、違いが出る',await E(g=>S.gold===g&&/比べて|使えません/.test(document.querySelector('#pS .buy').innerText),g0));await shot('shop2');
const n0=await E(()=>Uc('yuris').it.length+S.convoy.length);await E(()=>document.querySelector('#pS [data-ok]').click());await w(300);ok('店で購入 G '+g0+'→',await E(([g,n])=>S.gold<g&&Uc('yuris').it.length+S.convoy.length===n+1&&S.gold,[g0,n0]));
await E(()=>document.querySelector('#pS [data-bs=sell]').click());await w(120);const g1=await E(()=>S.gold);await E(()=>document.querySelector('#pS [data-i="0"]').click());await w(120);await E(()=>document.querySelector('#pS [data-ok]').click());await w(300);ok('店で売る G '+g1+'→',await E(g=>S.gold>g&&S.gold,g1));
await E(()=>document.querySelector('[data-t=sortie]').click());await w(150);const on0=await E(()=>roster().filter(u=>u.on).length);await E(()=>document.querySelectorAll('#pS .urow [data-u]')[2].click());await w(150);ok('編成で出撃を切り替え',await E(n=>roster().filter(u=>u.on).length===n+1,on0));await E(()=>document.querySelectorAll('#pS [data-inf]')[2].click());await w(200);ok('編成から能力を見る',await E(()=>!!document.querySelector('.st')&&document.querySelector('.st h2').textContent));
await E(()=>document.querySelector('.st [data-tab=b]').click());await E(()=>document.querySelector('.st [data-s="1"]').click());await w(100);ok('人を替えても同じ面のまま',await E(()=>document.querySelector('.st').dataset.at==='b'));await E(()=>document.querySelector('.st [data-s="0"]').click());await w(120);
await E(()=>{for(let i=0;i<4;i++){const l=$('modal').lastElementChild;if(!l)break;const q=[...l.querySelectorAll('button')].find(z=>/閉じる|出る|戻る|やめる/.test(z.innerText))||l.querySelector('[data-x]');q&&q.click()}});await w(300);
await E(()=>document.querySelector('[data-t=save]').click());await w(300);await shot('save');await E(()=>{const l=$('modal').lastElementChild;l.querySelector('button').click()});await w(500);await E(()=>{const l=$('modal').lastElementChild;if(l){const q=[...l.querySelectorAll('button')].find(z=>/記録|上書|閉じる|戻る/.test(z.innerText));q&&q.click()}});ok('記録',await E(()=>Object.keys(localStorage).filter(k=>/ardia/.test(k))));
await E(()=>{resetUI()});
// 実験場：4章で並べる
await E(()=>{S.units.filter(u=>u.side==='p').forEach(u=>u.on=false);const P=(id,x,y)=>{const u=Uc(id);u.on=true;u.x=x;u.y=y;u.act=false;u.hp=u.st.hp;return u};
 const Y=S.map.findIndex((r,y)=>y>3&&r.includes('.....'));window.TY=0;window.TX=0;outer:for(let y=1;y<S.map.length-1;y++)for(let x=1;x<S.map[0].length-6;x++){if([0,1].every(j=>[0,1,2,3,4,5].every(i=>'.,'.includes(ter(x+i,y+j))))){TX=x;TY=y;break outer}}
 for(const e of S.units)if(e.side!=='p')e.on=false;const e=spawn([['soldier',1,TX+2,TY,['ironlance','vuln'],'stay']]);const f=S.units.find(u=>u.on&&u.side==='e');f.hp=1;f.st.spd=0;f.st.bld=3;f.st.lck=0;
 const e2=spawn([['bandit',3,TX+4,TY+1,['ironaxe'],'stay']]);
 P('nagi',TX+1,TY);P('yuris',TX+2,TY+1);P('gareth',TX+1,TY+1);P('orgh',TX,TY);P('elna',TX,TY+1);Uc('elna').it.unshift(mkItem('heal'));Uc('orgh').hp=6;Uc('nagi').st.spd=20;Uc('yuris').st.skl=20;Uc('yuris').st.bld=12;S.phase='p';S.turn=2;S.obj={k:'boss',s:'試験',l:'-'};const z=spawn([['cav',1,0,0,['ironlance'],'stay',{boss:1}]]);$('page').hidden=true;resetUI();S.phase='p';window.dr=battleMain().catch(e=>console.error(e))});
await w(900);console.log(await E(()=>[TX,TY,field('p').map(u=>u.id),field('e').map(u=>u.cls),$('hud').hidden,!!waiter].join()));
const open=async id=>{const q=await E(id=>{const u=Uc(id);return[u.x,u.y]},id);await until(()=>!!waiter);await tap(...q);await w(250);await tap(...q);await until(()=>!$('cmd').hidden,3000);return E(()=>[...$('cmd').querySelectorAll('button')].map(b=>b.innerText.replace(/\n/g,' ')).join('/'))};
console.log('ナギ',await open('nagi'));await shot('menu');ok('盗む',await btn('#cmd','盗む'));await w(300);await E(()=>{if(V.tgt&&V.tgt.cur&&waiter)emit({t:'tap',x:V.tgt.cur.x,y:V.tgt.cur.y})});await w(400);await shot('steal');await btn('#cmd','.');await until(()=>Uc('nagi').act);ok('盗んだ品',await E(()=>Uc('nagi').it.map(i=>i.id)));
console.log('エルナ',await open('elna'));ok('杖',await btn('#cmd','杖'));await w(400);await btn('#cmd','ライブ|癒|.');await w(400);await E(()=>{if(V.tgt&&V.tgt.cur&&waiter)emit({t:'tap',x:V.tgt.cur.x,y:V.tgt.cur.y})});await until(()=>Uc('elna').act);ok('回復 6→',await E(()=>Uc('orgh').hp));
console.log('ユリス',await open('yuris'));ok('捕獲',await btn('#cmd','捕獲'));await until(()=>!$('fc').hidden);await w(200);await shot('fc');await E(()=>$('fc').querySelector('[data-a=ok]').click());await until(()=>!$('battle').hidden);await w(700);await shot('battle1');await until(()=>Uc('yuris').act||Uc('yuris').hp<=0,15000);ok('担いだ捕虜',await E(()=>{const c=Uc('yuris').carry;return c?U(c).n:'なし（倒しきれず）'}));
console.log('ガレス',await open('gareth'));const mt=await E(()=>Uc('gareth').mt);ok('乗降',await btn('#cmd','降りる|乗る'));await w(500);ok('騎乗 '+mt+'→',String(await E(()=>Uc('gareth').mt)));await shot('mount');
if(await btn('#cmd','引き取る')){await w(300);await E(()=>{if(V.tgt&&waiter)emit({t:'tap',x:V.tgt.cur.x,y:V.tgt.cur.y})});await w(400);ok('引き取る',await E(()=>!!Uc('gareth').carry));if(await btn('#cmd','捕虜から奪う')){await w(400);await shot('loot');await E(()=>{const q=$('modal').lastElementChild.querySelectorAll('button');[...q].find(z=>/閉じる|終える|戻る|決定/.test(z.innerText)).click()});await w(300)}}
console.log('続き',await E(()=>$('cmd').innerText.replace(/\n+/g,'/')));if(await btn('#cmd','捕虜を放す')){await w(300);await btn('#modal','放す');await w(1300);ok('放した',await E(()=>!Uc('gareth').carry))}
await btn('#cmd','待機');await w(500);
// 敵フェイズ → 巻き戻し/メニュー
await until(()=>!!waiter);await E(()=>emit({t:'menu'}));await w(300);await shot('sysmenu');ok('メニュー',await E(()=>($('modal').innerText||$('cmd').innerText).replace(/\n+/g,'/').slice(0,120)));
await b.close()})();
