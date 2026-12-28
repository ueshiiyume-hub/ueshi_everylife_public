// 3章と7章の、攻め方別の自動プレイ。 node strategy-3-7.js 3|7 方針 [normal|hard|ファイル]
const fs=require('fs');const src=fs.readFileSync(__dirname+'/sim.js','utf8');const cut=src.slice(0,src.indexOf('for(let g=0;g<N')).replace("e.side!=='e'||e.stt)","e.side!=='e'||e.stt||['truce','guard','idle'].includes(e.ai))");
(0,eval)(cut.replace("require(__dirname+'/load.js');","").replace(/^const (N|stat)/gm,'var $1')&&'0');require(__dirname+'/load.js');
new Function('require','process',cut.replace("require(__dirname+'/load.js');",'')+';Object.assign(globalThis,{act,danger,human,prep,ev,checkDead})')(require,process);
const [,,chN,POL,...F]=process.argv;const files=(F.length?F:['normal']).flatMap(f=>f==='normal'||f==='hard'?[0,1].map(i=>__dirname+`/data/${f}-${i}.json`):[f]);const n=+chN-1;
const near=(u,o)=>Math.abs(u.x-o.x)+Math.abs(u.y-o.y);
const say=process.env.V?console.log:()=>{};
function pot(u){const p=u.it.find(i=>it(i).fx==='heal'&&it(i).k==='i');if(p&&u.hp<u.st.hp*.5){useItem(u,p);u.act=true;return true}}
function heal(u){for(const i of stavesOf(u)){if(it(i).fx!=='heal')continue;const r=reach(u);let b=null;for(const o of field('p'))if(o!==u&&o.hp<o.st.hp*.7)for(const t of r.values())if(canStop(u,t.x,t.y)&&inRange(it(i),Math.abs(t.x-o.x)+Math.abs(t.y-o.y))){const q=danger(u,t.x,t.y);if(!b||q<b.q)b={q,t,o,i}}if(b&&b.q<u.hp){u.x=b.t.x;u.y=b.t.y;useStaff(u,b.i,b.o);u.act=true;return true}}}
function openD(u,no){for(const[x,y]of adjTerrain(u,'D')){if(no&&no.has(x+','+y))continue;const k=keyItem(u,'door');if(k){spend(u,k);setTer(x,y,'_');stat7.doors=(stat7.doors||0)+1;return true}}}
function chest(u){if(ter(u.x,u.y)==='C'){const k=keyItem(u,'chest');if(k){spend(u,k);setTer(u.x,u.y,'o');addItem(u,mkItem(chap().chests[u.x+','+u.y]));T.chest++}}}
function talkIf(u){const q=talkTargets(u).find(q=>!q.t.hint);if(q){S.fired['talk'+q.i]=1;recruit(q.o,q.t);T.rec.push(q.t.join);if(q.t.join==='ragnar')T.rt=S.turn+(S.stg===1?.0:100);return true}}
let T,stat7={};{const k0=kill;kill=function(u,by,l){if(u.id==='yuris')T.k=(by&&by.n)+' '+(by&&by.cls)+' '+((by&&eqw(by))||{}).id+'@T'+S.turn+' '+u.x+','+u.y+' 相'+(by&&by.x+','+by.y);return k0(u,by,l)}}
function step(u,goals,bad,lim){const r=reach(u);let m;if(bad){const f=new Map([...r].filter(([k])=>!bad.has(k)));if(!f.has(key(u.x,u.y))&&!f.size)return;m=marchTo(u,goals,f)}else m=marchTo(u,goals,lim?reach(u,Math.min(lim,mvOf(u))):r);if(m){u.x=m[0];u.y=m[1]}return m}
/* ---------------- 3章 */
const NO=new Set(['11,12','12,12','12,3']);
function kill3(g,used){ // 一番のうちに仕留められるなら実行
  const others=watchers().filter(w=>w!==g).map(w=>sightOf(w));const bad=k=>others.some(s=>s.has(k))||false;
  let hp=g.hp,plan=[],taken=new Set();const us=field('p').filter(u=>!u.act&&!u.carry&&weaponsOf(u).length);
  const opts=[];for(const u of us){const r=reach(u);let b=null;for(const w of weaponsOf(u))for(const t of r.values()){if(!canStop(u,t.x,t.y)||bad(key(t.x,t.y))||!inRange(it(w),Math.abs(t.x-g.x)+Math.abs(t.y-g.y)))continue;const ox=u.x,oy=u.y;u.x=t.x;u.y=t.y;const f=forecast(u,g,w,false);u.x=ox;u.y=oy;const e=f.a.dmg*f.a.hit/100*f.a.n;opts.push({u,w,t,e})}}
  opts.sort((a,b)=>b.e-a.e);for(const o of opts){if(plan.some(p=>p.u===o.u)||taken.has(key(o.t.x,o.t.y)))continue;plan.push(o);taken.add(key(o.t.x,o.t.y))}
  const sum=plan.reduce((s,o)=>s+o.e,0);if(sum<hp*(S.turn>10?1.15:1.6))return false;
  for(const o of plan){if(!g.on)break;if(unitAt(o.t.x,o.t.y)&&unitAt(o.t.x,o.t.y)!==o.u)continue;o.u.x=o.t.x;o.u.y=o.t.y;fight(o.u,g,o.w,false);o.u.act=true}
  T.silent+=g.on?0:1;return true}
function quiet3(full){
  const {now,nx}=sightSets();const bad=new Set([...now,...nx]);
  const E=[{x:22,y:1}];const cells=[...(POL==='greedy'?[[5,15]]:[]),[2,3],[5,3],[8,3],...(full?[[17,3]]:[])];
  const caps=['cal','tobi'].map(i=>S.units.find(u=>u.on&&!u.by&&u.id===i)).filter(Boolean);
  const nr=S.units.filter(u=>u.on&&u.safe&&['vict','rosetta'].includes(u.id));
  for(const k in T.asg){const a=Uc(T.asg[k]);if(!a||!a.on||a.carry)delete T.asg[k]}
  const left=cells.filter(([x,y])=>ter(x,y)==='D');
  for(const u of field('p')){talkIf(u)}
  // 見張りを消す：北の巡回、出口の見張り
  const gs=watchers().filter(g=>g.ai==='patrol'||(g.x===19&&g.y===4));for(const g of gs)kill3(g);
  const od=u=>POL==='loot'&&u.id!=='nagi'&&u.x>15?1:0;const us=field('p').filter(u=>!u.act).sort((a,b)=>od(b)-od(a)||(a.id==='yuris')-(b.id==='yuris')||(b.id==='nagi')-(a.id==='nagi'));
  for(const u of us){if(!u.on||u.act)continue;const s2=sightSets();const bd=new Set([...s2.now,...s2.nx]);
    if(pot(u))continue;let g=null;
    const nc=u.id==='nagi'&&full&&(ter(7,13)==='C'&&ter(5,15)!=='D'?[{x:7,y:13}]:ter(17,3)!=='D'?[[16,1],[19,1]].filter(([x,y])=>ter(x,y)==='C').map(([x,y])=>({x,y})):[]);
    if(nc&&nc.length)g=nc;else if(u.id==='nagi'&&left.length)g=[{x:left[0][0],y:left[0][1],adj:1}];
    else if(u.id==='nagi'&&full){const c=[];for(const [x,y] of [[7,13],[16,1],[19,1]])if(ter(x,y)==='C'&&(y===13?ter(5,15)!=='D':ter(17,3)!=='D'))c.push({x,y});if(c.length)g=c}
    if(!g&&!u.carry&&u.id!=='yuris'&&u.id!=='nagi'&&caps.length&&carryPower(u)>5&&ter(8,3)!=='D'){const c=caps.find(c=>!T.asg[c.id]||T.asg[c.id]===u.id);if(c){T.asg[c.id]=u.id;g=[{x:c.x,y:c.y,adj:1}]}}
    if(!g&&nr.some(o=>o.on)&&u.id!=='yuris'&&!u.carry){const o=nr.find(o=>o.on&&(ter(o.x+1,3)!=='D'));if(o)g=[{x:o.x,y:o.y,adj:1}]}
    const done=!left.length&&!caps.some(c=>c.on&&!c.by)&&!nr.some(o=>o.on);
    const lootLeft=full&&['17,3'].some(()=>ter(16,1)==='C'||ter(19,1)==='C');const egd=S.units.some(o=>o.on&&!o.by&&o.x===19&&o.y===4&&o.side==='e');if(u.id!=='nagi'&&full){bd.add(key(17,4));bd.add(key(16,4))}if(!g)g=done&&(!lootLeft||(!egd&&u.id!=='yuris'))?E:u.carry||(full&&ter(8,3)!=='D'&&!caps.some(c=>!c.by))?[{x:14,y:4}]:[{x:2,y:6}];
    // 離脱はユリス最後
    if(u.id==='yuris'&&done&&field('p').length>1&&S.turn<13)g=[{x:21,y:2}];
    const m0=S.map;S.map=S.map.map(q=>q);const r=reach(u);if(g===E&&r.has(key(22,1))&&canStop(u,22,1)&&(u.id!=='yuris'||field('p').length<2||S.turn>=13)){u.x=22;u.y=1;escaped(u);if(u.id==='yuris')return;continue}
    step(u,g,bd);chest(u);if(talkIf(u)){u.act=true;continue}if(u.id==='nagi'||keyItem(u,'door'))openD(u,NO);
    for(const c of caps)if(!u.carry&&c.on&&!c.by&&near(u,c)===1&&canHold(u,c)&&u.id!=='yuris')rescue(u,c);
    u.act=true;}
}
function loud3(){
  const E=[{x:22,y:1}];const nr=S.units.filter(u=>u.on&&!u.by&&u.safe&&!['cal','tobi'].includes(u.id));const caps=['cal','tobi'].map(i=>S.units.find(u=>u.on&&!u.by&&u.id===i)).filter(Boolean);
  const boss=alive('kelben');const us=field('p').sort((a,b)=>(a.id==='yuris')-(b.id==='yuris'));
  const D=[];S.map.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='D'&&!NO.has(x+','+y))D.push({x,y,adj:1})}));const calm=field('e').filter(e=>e.ai==='atk').length<3;
  const fin=!nr.length&&!caps.length&&!boss;
  for(const u of us){if(!u.on||u.act)continue;if(talkIf(u))continue;if(pot(u)||heal(u))continue;const r=reach(u);
    if((fin||S.turn>26)&&(u.id!=='yuris'||field('p').length<2||S.turn>32)&&r.has(key(22,1))&&canStop(u,22,1)){u.x=22;u.y=1;escaped(u);if(u.id==='yuris')return;continue}
    const b=human(u,r);if(b&&b.s>-8&&!u.carry){u.x=b.x;u.y=b.y;fight(u,b.d,b.w);u.act=true;if(checkEnd())return;continue}
    let g=null;if((u.id==='nagi'||keyItem(u,'door'))&&D.length&&(calm||S.turn>8))g=D;else if(calm&&caps.length&&!u.carry&&u.id!=='yuris'&&carryPower(u)>5&&ter(8,3)!=='D')g=caps.map(c=>({x:c.x,y:c.y,adj:1}));else if(nr.some(o=>reach(u,300,{ghost:true}).has(key(o.x,o.y+1)))&&calm)g=nr.map(o=>({x:o.x,y:o.y,adj:1}));
    if(!g&&(fin||S.turn>26))g=E;if(!g){const m0=S.map;g=field('e').filter(o=>!['idle','hold'].includes(o.ai)).map(o=>({x:o.x,y:o.y,adj:1}));if(g.length<3&&boss)g=field('e').filter(o=>o.id==='kelben'&&o.ai!=='idle').map(o=>({x:o.x,y:o.y,adj:1})).concat(g);if(!g.length)g=[{x:12,y:3,adj:1}]}
    const m0=[u.x,u.y];step(u,g,null,4);if(danger(u,u.x,u.y)>u.hp*(u.id==='yuris'?.5:.9)){[u.x,u.y]=m0}
    if(talkIf(u)){u.act=true;continue}openD(u,NO);chest(u);for(const c of caps)if(!u.carry&&c.on&&!c.by&&near(u,c)===1&&canHold(u,c)&&u.id!=='yuris'&&calm)rescue(u,c);u.act=true;if(!field('e').some(o=>o.ai!=='idle')&&near(u,{x:12,y:3})===1){setTer(12,3,'_')}}
}
/* ---------------- 7章 */
function turn7(){
  const tr=field('e').some(o=>o.id==='ragnar');const m0=S.map;const block=()=>{if(tr&&S.units.some(o=>o.id==='ragnar'&&o.ai==='truce'))S.map=S.map.map((r,y)=>y===8?r.slice(0,13)+'~'+r.slice(14):r)};
  const cap=alive('cap'),st2=S.stg===2,ready=ragReady();const watch=field('e').filter(o=>o.tag==='watch');
  const us=field('p').sort((a,b)=>(a.id==='yuris')-(b.id==='yuris')||hasSk(a,'dance')-hasSk(b,'dance'));
  for(const u of us){if(!u.on||u.act)continue;if(talkIf(u))continue;if(pot(u)||heal(u))continue;
    const hold=POL==='block'&&u.id==='gareth'&&S.turn<=3;
    if(hold){step(u,[{x:0,y:8}]);const b=human(u,new Map([[key(u.x,u.y),{x:u.x,y:u.y,c:0,p:null}]]));if(b)fight(u,b.d,b.w);u.act=true;continue}
    const sv=S.units.filter(o=>o.ai==='truce');sv.forEach(o=>o.safe=1);if((POL==='rag'||st2))watch.forEach(o=>{if(o.ai==='wait')o.ai='hold'});
    const r=reach(u);const F=r.get(key(22,8));if(!st2&&F&&canStop(u,22,8)&&!u.carry){u.x=22;u.y=8;sv.forEach(o=>o.safe=0);u.act=true;hook('act');T.t2=S.turn;continue}
    const b=human(u,r);sv.forEach(o=>o.safe=0);if(b&&b.s>-8){u.x=b.x;u.y=b.y;fight(u,b.d,b.w);u.act=true;if(checkEnd())return;continue}
    let g=null;const fort=[{x:22,y:8,adj:0},{x:21,y:8,adj:1}];
    if(ready&&S.units.some(o=>o.on&&o.id==='ragnar'&&o.side==='e')&&['gareth','yuris'].includes(u.id)){const q=S.units.find(o=>o.id==='ragnar');g=[{x:q.x,y:q.y,adj:1}]}
    else if(st2)g=field('e').filter(o=>o.ai!=='away'&&o.ai!=='truce').map(o=>({x:o.x,y:o.y,adj:1}));
    else if(POL==='fight'&&S.turn<14&&(S.turn<4||cap))g=S.turn<4?[{x:6,y:8}]:field('e').filter(o=>o.tag==='chase'||o.tag==='cap').map(o=>({x:o.x,y:o.y,adj:1}));
    else if(POL==='rag'&&watch.length&&['foot','fly','mage'].includes(mtype(u)))g=watch.map(o=>({x:o.x,y:o.y,adj:1}));
    else if(POL==='rag'&&watch.length)g=[{x:9,y:7}];
    else g=fort;
    if(POL==='vill'&&S.turn<=4&&!st2){const vs=[[4,2],[3,12]].filter(([x,y])=>ter(x,y)==='V');const who={vict:0,bram:1,theod:0,rosetta:1}[u.id];if(vs.length&&who!==undefined&&!T.vv?.[who]){const v=[[4,2],[3,12]][who];if(ter(...v)==='V')g=[{x:v[0],y:v[1]}]}}
    if(!g.length)g=fort;const p0=[u.x,u.y];block();step(u,g,null,POL==='rush'&&!st2?6:st2?4:5);S.map=m0;
    const lim=u.id==='yuris'?.5:.9;if(danger(u,u.x,u.y)>u.hp*lim){const r2=reach(Object.assign({},u,{x:p0[0],y:p0[1]}));let bs=null;const cx=u.x,cy=u.y;[u.x,u.y]=p0;for(const t of r.values()){if(!canStop(u,t.x,t.y))continue;const q=danger(u,t.x,t.y)*2+Math.abs(t.x-cx)+Math.abs(t.y-cy);if(!bs||q<bs.q)bs={q,t}}if(bs){u.x=bs.t.x;u.y=bs.t.y}}
    if(talkIf(u)){u.act=true;continue}
    if(ter(u.x,u.y)==='V'){const v=chap().visits[u.x+','+u.y];setTer(u.x,u.y,'v');if(v.item)addItem(u,mkItem(v.item));T.vis++}
    u.act=true;hook('act');if(checkEnd())return}
}
function play(){T={chest:0,rec:[],silent:0,asg:{},vis:0};setupChapter(n);prep();if(n===2){if(!Uc('nagi'))joinAt('nagi');for(const id of['orgh','gareth','yuris'])if(Uc(id)&&Uc(id).it.length<7)Uc(id).it.push(mkItem('doorkey'))}autoDeploy();commitDeploy();const L0=S.log.lost.length;let res=null;
 for(S.turn=1;S.turn<=45&&!res;S.turn++){beginPhase('p');ev('p');hook('p');if(res=checkEnd())break;
  if(n===2){if(S.alarm||POL==='loud')loud3();else{quiet3(POL==='greedy'||POL==='loot');if(process.env.V==2)say('T'+S.turn,field('p').map(u=>u.id.slice(0,4)+u.x+','+u.y+(u.carry?'*':'')).join(' '),'| 巡回',field('e').filter(o=>o.ai==='patrol').map(o=>o.x+','+o.y+' hp'+o.hp).join(),'出口',!!S.units.find(o=>o.on&&!o.by&&o.x===19&&o.y===4))}}else turn7();
  if(res=checkEnd())break;checkDead();ev('e');{const f=hook('e');if(process.env.V==2)f.filter(q=>q.k==='alarm').forEach(q=>say('ALARM',q.why,q.x,q.y))}if(res=checkEnd())break;const nx=['e','n'];for(const sd of nx){beginPhase(sd);for(const u of S.units.filter(o=>o.on&&!o.by&&o.side===sd)){if(!u.on||u.by||u.side!==sd)continue;const p=aiPlan(u);[u.x,u.y]=p.path[p.path.length-1];const a=p.act;if(a&&a.k==='fight')fight(u,U(a.t),u.it[a.i],false);else if(a&&a.k==='staff')useStaff(u,u.it[a.i],U(a.t));else if(a&&a.k==='raze'){setTer(u.x,u.y,'x');T.raze=(T.raze||0)+1}else if(a&&a.k==='leave')u.on=false;hook('act');if(res=checkEnd())break}if(res)break;if(sd==='e'){const f=hook('eend');if(process.env.V==2)f.filter(q=>q.k==='alarm').forEach(q=>say('ALARM後',q.why,q.x,q.y))}}}
 T.rg=T.rec.includes('ragnar');return{res:res||'timeout',turn:S.turn,lost:S.log.lost.length-L0,left:field('p').length,alarm:S.alarm,by:S.fired&&T}}
const R=[];const reps=+(process.env.REP||3);for(const f of files)for(const s0 of JSON.parse(fs.readFileSync(f))[n])for(let k=0;k<reps;k++){S=JSON.parse(s0);S.rng+=k*7919;S.flags={};for(const f of (process.env.FL||'').split(',').filter(Boolean)){const[a,b]=f.split('=');S.flags[a]=+b}const r=play();const y=S.units.find(u=>u.id==='yuris');R.push({...r,spawned:Object.entries((S.wv||{n:{}}).n).reduce((a,[k,v])=>a+v,0),rag:S.units.some(u=>u.id==='ragnar'&&u.side==='p'),t7:S.flags.t7,fl:(S.flags.cal||0)+(S.flags.tobi||0),yu:[y.x,y.y]});say(JSON.stringify(R[R.length-1]))}
const w=R.filter(r=>r.res==='win'),av=(a,f)=>a.length?(a.reduce((s,r)=>s+(+f(r)||0),0)/a.length).toFixed(1):'-';
console.log(`${chN}章 ${POL.padEnd(6)} ${/hard/.test(files[0])?'難関':'通常'} 勝${w.length}/${R.length} (敗${R.filter(r=>r.res==='lose').length} 時${R.filter(r=>r.res==='timeout').length}) ターン${av(w,r=>r.turn)} 倒れた${av(w,r=>r.lost)} 増援${av(w,r=>r.spawned)}`+(n===2?` 発覚率${av(w,r=>r.alarm?100:0)}% 加入${av(w,r=>r.by.rec.length)} 救出${av(w,r=>r.fl)} 宝${av(w,r=>r.by.chest)} 静殺${av(w,r=>r.by.silent)}`:` ラグナル${av(w,r=>r.rag?100:0)}%（うち第一幕${w.filter(r=>r.by.rt<100).length}人、T${av(w.filter(r=>r.by.rt<100),r=>r.by.rt)}） 第二幕T${av(w,r=>r.t7)} 焼けた村${av(w,r=>r.by.raze)}`));
