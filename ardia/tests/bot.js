// 画面操作だけで遊ぶボット。 node bot.js 開始章 終了章(0始まり、外伝は8と9) 戦闘表示(map|full) 種 制限ミリ秒
// 環境変数: BOOST=1 で味方を強化（最後まで進めるかの確認用。難しさの確認には使わない）
const {chromium}=require('playwright');const fs=require('fs');
const ch0=+process.argv[2]||0, chN=+(process.argv[3]||ch0), anim=process.argv[4]||'map', seed=+(process.argv[5]||1), LIM=+(process.argv[6]||55000);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});let errs=0;p.on('console',m=>/DUMP/.test(m.text())&&console.log(m.text()));p.on('pageerror',e=>{errs++;console.log('ERR',e.message,(e.stack||'').slice(0,600))});p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&(errs++,console.log('CON',m.text().slice(0,500))));
await p.addInitScript(([a,seed])=>{let z=seed*2654435769>>>0;Math.random=()=>{z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);z=z+0x6d2b79f5>>>0;return((z^z>>>14)>>>0)/4294967296};localStorage.setItem('ardia.opt',JSON.stringify({bgm:0,se:0,anim:a,spd:60,zoom:0,autoend:0}))},[anim,seed]);
await p.goto(process.env.ARDIA_URL||'http://localhost:8123/ardia/');await p.waitForTimeout(700);
await p.evaluate(([ch0,seed,boost])=>{
  const RC=ch0;ch0={8:2,9:6}[ch0]??ch0;resetUI();newGame({casual:1});S.rng=seed*7717;S.gid=1;
  for(const id of D.playable){const at={yuris:0,gareth:0,miley:0,orgh:0,elna:0,rent:0,nagi:1,vict:2,rosetta:2,bram:2,fana:3,isane:3,theod:4,therese:4,ragnar:6,yona:9,cal:4,marta:4,goz:4}[id];if(at<ch0||(ch0===0&&false)){const u=joinAt(id);const tgt=[1,3,5,6,8,9,11,13][ch0];while(u.lv+(cls(u).adv?10:0)<tgt)addExp(u,100);if(canPromo(u)&&ch0>5)promote(u);if(ch0>2)u.it.unshift(mkItem({sword:'steelsword',lance:'steellance',axe:'steelaxe',bow:'steelbow',fire:'thunder',light:'light',staff:'mend',dark:'shadow'}[wtypes(u)[0]]))}}
  if(ch0===7){addItem(Uc('yuris'),mkItem('regalia'));promote(Uc('yuris'))}
  if(boost)for(const u of S.units){Object.assign(u.st,{hp:60,def:20,str:20,mag:20,spd:20,skl:20});u.hp=60} S.gold=20000;if(RC===8)S.flags.valley=1;if(RC===9)S.flags.knights=3;setupChapter(RC);S.phase='story';runChapter().catch(e=>console.error('RUN',e.message,e.stack));
  window.bot={log:[],acts:{},last:null,stall:0,wins:0,chs:[]};
  const cnt=k=>bot.acts[k]=(bot.acts[k]||0)+1;
  const vis=id=>!$(id).hidden; const click=e=>{e.click()};
  bot.step=()=>{
    if(!S)return 'title';
    if(vis('talk')){cnt('talk');$('tskip').click();return}
    if(document.querySelector('.tcard')){document.querySelector('.tcard').click();return}
    if(vis('modal')){const l=$('modal').lastElementChild;const bs=[...l.querySelectorAll('button:not(:disabled)')];const t=l.innerText;
      if(/灯は、まだ/.test(t)){bot.lost=(bot.lost||0)+1;const z=bs.find(q=>/やり直す/.test(q.innerText));cnt('defeat');z.click();return}
      if(/まだ動ける/.test(t)){bs[0].click();return}
      if(/ユリスが離脱すると/.test(t)&&(S.turn>=28||field('p').length===1)){bs[0].click();return}
      const x=l.querySelector('.hot')||l.querySelector('[data-x]')||bs[0];cnt('modal');x.click();return}
    if(vis('tip')&&S.phase==='prep'&&$('plGo')){cnt('place');$('plGo').click();return}
    if(vis('page')){if(document.querySelector('.end'))return 'end';const go=document.querySelector('[data-t=go]');if(go){const st=bot.pst=(bot.pst||0)+1;if(st%4===1){document.querySelector('[data-t=items]').click();return}if(st%4===2){document.querySelector('[data-t=base]').click();return}if(st%4===3){const q=document.querySelector('[data-bt]');if(q){q.click();bot.pst=1;return}}bot.pst=0;go.click();return}return 'title'}
    if(vis('fc')){cnt('fight');$('fc').querySelector('[data-a=ok]').click();return}
    if(vis('cmd')){const bs=[...$('cmd').querySelectorAll('button:not(:disabled)')];const tx=q=>q.childNodes[0].textContent.trim();const u=V.sel;
      const pri=['制圧','話す','訪ねる','宝箱を開ける','扉を開ける','捕獲','攻撃','杖','舞う','盗む','担ぐ','離脱','待機'];
      if(bot.sub){bot.sub=0;bs[0].click();return}
      for(const k of pri){const q=bs.find(z=>tx(z)===k||z.innerText.trim().startsWith(k));if(!q)continue;
        if(k==='捕獲'){const t=captureTargets(u)[0];const f=t&&forecast(u,t,weaponsOf(u).find(w=>inRange(it(w),1)),true);if(!f||!(f.instant||(f.a.dmg*f.a.n>=t.hp&&f.a.hit>45&&u.id!=='yuris')))continue}
        if(k==='担ぐ'){if(Math.random()>.03)continue}
        if(k==='離脱'){const lord=u.id==='yuris'||(u.carry&&U(u.carry).id==='yuris'),others=field('p').some(o=>o!==u);if(lord&&others&&S.turn<28)continue;if(S.turn<=20&&field('n').some(o=>o.safe))continue}
        if(k==='攻撃'&&u.hp<u.st.hp*.3&&Math.random()<.5)continue;
        cnt(k);if(k==='杖'||k==='盗む')bot.sub=1;q.click();if($('cmd').hidden||$('cmd').innerText.indexOf('待機')>=0)bot.sub=0;return}
      const d=bs.find(z=>/^降ろす/.test(z.innerText));if(d){cnt('降ろす');d.click();return}
      bs[bs.length-1].click();return}
    if(!waiter)return;
    if(V.tiles){cnt('tile');const k=[...V.tiles][0];emit({t:'tap',x:k%64,y:k>>6});return}
    if(V.tgt&&V.tgt.cur){cnt('pick');emit({t:'tap',x:V.tgt.cur.x,y:V.tgt.cur.y});return}
    if(!vis('hud')||S.phase!=='p')return;
    if(V.sel&&V.move&&V.sel.side==='p'&&!V.sel.act){ // 移動先
      const u=V.sel;if(vis('tip')){cnt('canto');emit({t:'cancel'});return}
      const pl=bot.plan(u);emit({t:'tap',x:pl.x,y:pl.y});return}
    const u=field('p').filter(u=>!u.act&&!(u.stt&&u.stt.k==='sleep')).sort((a,b)=>(a.id==='yuris')-(b.id==='yuris')||hasSk(a,'dance')-hasSk(b,'dance'))[0];
    if(!u||S.turn>70){if(S.turn>70){console.warn('DUMP '+field('p').map(u=>u.id+u.x+','+u.y+(u.act?'済':'')+(u.carry?'*':'')).join(' ')+' | '+JSON.stringify(S.obj)+' 警'+S.alarm+' 残 '+S.units.filter(o=>o.on&&o.side!=='p').map(o=>o.id+o.x+','+o.y).join());return 'timeout'};cnt('end');emit({t:'end'});return}
    emit({t:'tap',x:u.x,y:u.y});
  };
  const danger=(u,x,y)=>{const ox=u.x,oy=u.y;u.x=x;u.y=y;let t=0;for(const e of field('e')){const w=weaponsOf(e)[0];if(!w)continue;const D0=Math.abs(e.x-x)+Math.abs(e.y-y);const mv=['hold','wait'].includes(e.ai)?0:mvOf(e);if(D0<=mv*.85+it(w).g[1]){const c=calc(e,u,w,eqw(u));t+=c.dmg*c.hit/100*(c.as-c.das>=4?2:1)}}u.x=ox;u.y=oy;return t};
  bot.plan=u=>{const r=reach(u);const ok=[...r.values()].filter(n=>canStop(u,n.x,n.y));const find=c=>{const o=[];S.map.forEach((q,y)=>[...q].forEach((z,x)=>{if(c.includes(z))o.push({x,y})}));return o};
    const boss=S.units.some(o=>o.on&&o.boss&&o.side==='e'&&!o.capd);const to=(gs)=>{const m0=S.map;const m=marchTo(u,gs,r);return m&&{x:m[0],y:m[1]}};
    if(u.id==='yuris'&&S.obj.k==='seize'&&!boss){const m=to(find('GT'));if(m)return m}
    const tk=(chap().talks||[]).map((t,i)=>({t,i})).filter(({t,i})=>!S.fired['talk'+i]&&(t.a==='*'||t.a.includes(u.id))).map(({t})=>S.units.find(o=>o.on&&o.id===t.b&&o.side!=='p')).filter(Boolean);
    for(const o of tk){const n=ok.find(n=>Math.abs(n.x-o.x)+Math.abs(n.y-o.y)===1);if(n)return n}
    const v=ok.find(n=>ter(n.x,n.y)==='V'&&u.hp>u.st.hp*.4);if(v)return v;
    if(hasSk(u,'steal')||u.it.some(i=>['door','chest'].includes(it(i).fx))){const dr=ok.find(n=>DIRS.some(([a,b])=>inMap(n.x+a,n.y+b)&&ter(n.x+a,n.y+b)==='D')&&keyItem(u,'door'));if(dr)return dr;const c=ok.find(n=>ter(n.x,n.y)==='C'&&keyItem(u,'chest'));if(c)return c;}
    if(S.obj.k==='escape'&&(S.turn>20||!S.units.some(o=>o.on&&o.safe))){const m=to(find('E'));if(m&&(u.id!=='yuris'||field('p').length<2||S.turn>=28))return m}
    let best=null;for(const d of field('e')){if(!seen(d)||d.ai==='wait')continue;for(const w of weaponsOf(u))for(const n of ok){if(!inRange(it(w),Math.abs(n.x-d.x)+Math.abs(n.y-d.y)))continue;let s=evalAttack(u,d,w,n.x,n.y);const dg=danger(u,n.x,n.y)*(u.id==='yuris'?1.6:1);s-=dg>=u.hp?30:dg*.3;if(!best||s>best.s)best={s,x:n.x,y:n.y}}}
    if(best&&best.s>-8)return best;
    for(const i of stavesOf(u)){if(it(i).fx!=='heal')continue;for(const o of field('p'))if(o!==u&&o.hp<o.st.hp*.75){const n=ok.find(n=>inRange(it(i),Math.abs(n.x-o.x)+Math.abs(n.y-o.y)));if(n)return n}}
    if(S.obj.k==='defend')return{x:u.x,y:u.y};
    let g=S.obj.k==='escape'?S.units.filter(o=>o.on&&o.safe).map(o=>({x:o.x,y:o.y,adj:1})):[];if(!g.length)g=field('e').filter(o=>o.ai!=='wait').map(o=>({x:o.x,y:o.y,adj:1}));const r2=reach(u,Math.min(4,mvOf(u)));
    let m=marchTo(u,g,r2);if(!m){const ds=find('D').map(q=>({...q,adj:1}));m=marchTo(u,ds,r2)}
    if(!m)return{x:u.x,y:u.y};if(danger(u,...m)>u.hp*(u.id==='yuris'?.55:.9)){let bs=null;for(const n of ok){const q=danger(u,n.x,n.y)*2+Math.abs(n.x-m[0])+Math.abs(n.y-m[1]);if(!bs||q<bs.q)bs={q,x:n.x,y:n.y}}return bs}
    return{x:m[0],y:m[1]}};
  // ボット用：扉が鍵なしで詰まらないように全員に鍵
  for(const u of roster())if(u.it.length<6&&S.indoor)u.it.push(mkItem('doorkey'));
},[ch0,seed,process.env.BOOST?1:0]);
const t0=Date.now();let lastCh=ch0,r;let sig='',same=0;
while(Date.now()-t0<LIM){r=await p.evaluate(()=>{let r;for(let i=0;i<4;i++){r=bot.step();if(r)break}return{r,ch:S&&S.ch,turn:S&&S.turn,ph:S&&S.phase,rng:S&&S.rng,a:JSON.stringify(bot.acts),n:S&&field('p').length+'/'+field('e').length,ui:['modal','cmd','fc','page','talk','battle','tip','hud'].filter(i=>!$(i).hidden).join()}});
 if(r.r==='title'||r.r==='end'||r.r==='timeout'){console.log('STOP',r.r);break}
 if(r.ch!==lastCh){console.log('ch',lastCh+1,'clear');lastCh=r.ch;if(lastCh>chN){break}await p.evaluate(()=>{for(const u of roster())if(u.it.length<6&&S.indoor)u.it.push(mkItem('doorkey'))})}
 const s=r.rng+r.a+r.ui+r.turn;if(s===sig){if(++same>220){console.log('STALL',JSON.stringify(r));await p.screenshot({path:'stall'+ch0+'.png'});break}}else{same=0;sig=s}
 await p.waitForTimeout(12)}
console.log('['+(ch0+1)+'] end ch',r.ch+1,'turn',r.turn,r.ph,r.n,r.a,'errs',errs,((Date.now()-t0)/1000|0)+'s');await p.screenshot({path:'bot'+ch0+'.png'});await b.close()})();
