// 用事を割り当てる自動プレイ。 node strategy.js 章(1始まり、外伝は9と10。3章と7章は strategy-3-7.js) 方針 [normal|hard|ファイル]
// 環境変数: REP=回数  FL=縁の指定（例 people=6,goz=1）  V=1で1回ごとの結果
const fs=require('fs');const src=fs.readFileSync(__dirname+'/sim.js','utf8');require(__dirname+'/load.js');
const cut=src.slice(src.indexOf('const N='),src.indexOf('for(let g=0;g<N'));
new Function('require','process',cut+';Object.assign(globalThis,{human,danger,playerTurn,prep,ev,checkDead,side,act})')(require,{argv:[0,0,1,'n'],env:{}});
const [,,chN,POL,...F]=process.argv,n=+chN-1,files=(F.length?F:['normal']).flatMap(f=>f==='normal'||f==='hard'?[0,1].map(i=>__dirname+`/data/${f}-${i}.json`):[f]);
const A=(id,k=1)=>({k,act:id}),K=(tag,k=2)=>({k,kill:tag}),V_=(x,y)=>({k:1,at:[x,y]}),C=(i,k=1)=>({k,cart:i}),P=(x,y)=>({k:1,stand:[x,y]});
const E={0:{plain:[],horn:[K('horn',2)],tax:[K('tax',3)],both:[K('tax',2),K('horn',2)]},
1:{plain:[],rocks:[K('rock',3),A('rock',3)],look:[K('looke',2),K('lookw',2)],vill:[V_(3,3),V_(16,3),V_(13,11)],east:[V_(13,11),K('looke',3),K('rock',3),A('rock',3)]},
3:{plain:[],lamps:[A('lampA',2),A('lampB',3),A('lampC',3)],caller:[K('caller',3)],all:[A('lampA',3),K('caller',3),A('lampB',2),A('lampC',3)]},
4:{plain:[],cut:[A('brn'),A('brs')],fire:[A('fire',2)],flag:[K('flag',3)],mix:[A('brn'),A('brs'),A('fire',1)]},
5:{plain:[],west:[A('gate',4)],east:[A('draw',4),A('jail',4)],both:[A('gate',4),A('draw',4),A('jail',3)]},
8:{plain:[],chase:[C(0,2),C(1,2),C(2,2),C(3,1)],block:[P(4,4),P(3,4),C(0,2),C(3,1)],rock:[A('rk'),C(0,2),C(1,1),C(3,1)]},
9:{near:[A('jl2',3),A('jl0',4)],all:[A('jl0',3),A('jl1',2),A('jl2',2)],drain:[A('dr',2),A('jl0',2),A('jl1',2),A('jl2',2)],flood:[A('jl0',3),A('jl1',2),A('jl2',2),A('fw'),A('fe')],fight:[]},
7:{plain:[],altars:[A('alW',3),A('alE',3),A('alC',2)],gates:[A('gw',2),A('ge',2)],all:[A('gw',2),A('ge',2),A('alC',2),A('alW',3),A('alE',3)]}}[n][POL];
const free=f=>{const m=S.map;S.map=S.map.map(q=>q.replace(/D/g,'_'));const r=f();S.map=m;return r};
const pt=e=>{if(e.cart!==undefined){const t=carts0[e.cart]&&U(carts0[e.cart]);return t&&t.on&&!t.by&&t.side==='e'?{x:t.x,y:t.y,adj:1,t}:null}if(e.stand)return carts().some(u=>u.on)?{x:e.stand[0],y:e.stand[1],stay:1}:null;if((e.act==='fw'||e.act==='fe')&&!(HOSTS.every(h=>{const u=S.units.find(q=>q.id===h);return !u.on||(u.y>9)||u.by})&&!field('p').some(u=>u.y<10)))return null;if(e.act){const a=chap().acts.find(a=>a.id===e.act);return actDone(a.id)?null:{x:a.x,y:a.y,a}}if(e.kill){const t=S.units.find(u=>u.on&&!u.by&&u.tag===e.kill);return t?{x:t.x,y:t.y,adj:1,t}:null}return 'V'.includes(ter(...e.at))?{x:e.at[0],y:e.at[1],v:1}:null};
let asg;
function errands(){ // 用事のある者を先に動かす
 if(S.turn<=0)return;for(const [i,e] of E.entries()){const g=pt(e);if(!g){asg[i]=[];continue}
  asg[i]=(asg[i]||[]).filter(id=>{const u=U(id);return u&&u.on&&!u.by&&u.hp>u.st.hp*.35});const busy=new Set(Object.values(asg).flat());
  if(asg[i].length<e.k&&busy.size<field('p').length-3){const c=field('p').filter(u=>u.id!=='yuris'&&!busy.has(u.uid)&&eqw(u)&&u.hp>u.st.hp*.6&&!hasSk(u,'dance')).map(u=>({u,c:free(()=>{const r=reach(u,300,{ghost:true});let m=1e9;for(const [a,b] of g.adj?DIRS:[[0,0]]){const q=r.get(key(g.x+a,g.y+b));if(q)m=Math.min(m,q.c/mvOf(u))}return m})-u.st.hp/80})).filter(q=>q.c<900).sort((a,b)=>a.c-b.c);for(const q of c.slice(0,e.k-asg[i].length))asg[i].push(q.u.uid)}
  for(const id of asg[i]){const u=U(id);if(!u||!u.on||u.act||!pt(e))continue;for(const[x,y]of adjTerrain(u,'D'))setTer(x,y,'_');
   const pot=u.it.find(i=>it(i).fx==='heal'&&it(i).k==='i');if(pot&&u.hp<u.st.hp*.5){useItem(u,pot);u.act=true;continue}
   const tk=talkTargets(u).filter(q=>!q.t.hint)[0];if(tk){S.fired['talk'+tk.i]=1;recruit(tk.o,tk.t);continue}
   const r=reach(u),f=r.get(key(g.x,g.y));if(!g.adj&&f&&canStop(u,g.x,g.y)&&(!g.a||(actOn(g.a)))){u.x=g.x;u.y=g.y;u.act=true;if(g.a){runAct(u,g.a);T.a++}else if(g.stay){const b=bestAttack(u,new Map([[key(u.x,u.y),{x:u.x,y:u.y,c:0,p:null}]]));if(b)fight(u,b.d,b.w)}else{const v=chap().visits[u.x+','+u.y];setTer(u.x,u.y,'v');if(v.item)addItem(u,mkItem(v.item));if(v.gold)S.gold+=v.gold;T.v++}hook('act');continue}
   const b=human(u,r);const tgt=g.t&&b&&b.d===g.t;if(b&&(tgt||b.s>4||(b.s>-8&&Math.abs(b.d.x-u.x)+Math.abs(b.d.y-u.y)<3))){u.x=b.x;u.y=b.y;fight(u,b.d,b.w);u.act=true;hook('act');if(checkEnd())return;continue}
   const m=free(()=>marchTo(u,[g],r));if(m&&stepCost(u,...m)<99&&danger(u,...m)<u.hp*1.1){u.x=m[0];u.y=m[1]}else if(m){let bs=null;for(const t of r.values()){if(!canStop(u,t.x,t.y))continue;const q=danger(u,t.x,t.y)*1.5+Math.abs(t.x-m[0])+Math.abs(t.y-m[1]);if(!bs||q<bs.q)bs={q,t}}if(bs){u.x=bs.t.x;u.y=bs.t.y}}
   if(u.on&&ter(u.x,u.y)==='C'){const v=chap().chests[u.x+','+u.y];setTer(u.x,u.y,'o');addItem(u,mkItem(v))}
   for(const[x,y]of adjTerrain(u,'D'))setTer(x,y,'_');u.act=true;hook('act');if(checkEnd())return}}}
function leave9(){const hs=S.units.filter(u=>HOSTS.includes(u.id)),open=!caged().length;if(!(open||S.turn>=13||(POL==='near'&&['jl0','jl2'].every(actDone))))return;const E9=[{x:1,y:15},{x:2,y:15}];const wait=hs.some(u=>u.on&&!u.safe);
 for(const u of field('p').sort((a,b)=>(a.id==='yuris')-(b.id==='yuris'))){if(u.act)continue;const r=reach(u),others=field('p').filter(o=>o!==u).length;const b=human(u,r);if(b&&b.s>12&&u.id!=='yuris'){u.x=b.x;u.y=b.y;fight(u,b.d,b.w);u.act=true;continue}
  if(u.id==='yuris'&&(others||wait)&&S.turn<30&&!(danger(u,u.x,u.y)>u.hp&&Math.abs(u.x-1)+Math.abs(u.y-15)<5)){const m=marchTo(u,[{x:3,y:15}],r);if(m){u.x=m[0];u.y=m[1]}u.act=true;continue}
  if(wait&&u.y>=10&&u.id!=='yuris'&&S.turn<22&&b&&b.s>-5){u.x=b.x;u.y=b.y;fight(u,b.d,b.w);u.act=true;continue}
  const m=marchTo(u,E9,r);if(m){u.x=m[0];u.y=m[1];if(ter(...m)==='E'&&(u.id==='yuris'||!wait||S.turn>18)){escaped(u);if(u.id==='yuris')return}}u.act=true}}
let T;function play(){setupChapter(n);(chap().join||[]).forEach(id=>joinAt(id));if(n>1)prep();autoDeploy();if(!chap().noprep)commitDeploy();asg={};T={a:0,v:0,sp:0,g0:0};globalThis.carts0=S.units.filter(u=>u.tag==='cart').map(u=>u.uid);const L=S.log.lost.length;const n0=S.units.length;
 for(S.turn=1;S.turn<=45;S.turn++){beginPhase('p');ev('p');hook('p');if(checkEnd())break;errands();if(checkEnd())break;if(n===7&&S.turn<=4)Uc('yuris').act=true;if(n===9)leave9();if(checkEnd())break;playerTurn();hook('act');if(checkEnd())break;checkDead();ev('e');hook('e');if(checkEnd())break;beginPhase('e');side('e');hook('eend');if(checkEnd())break;beginPhase('n');side('n');if(checkEnd())break}
 const res=checkEnd()||'timeout';return{res,turn:S.turn,lost:S.log.lost.length-L,wave:Object.values((S.wv||{n:{}}).n).reduce((a,b)=>a+b,0),a:T.a,v:T.v,burn:S.map.join('').split('x').length-1,rw:chap().reward?chap().reward().map(w=>w.s.slice(0,8)+(w.item||w.gold)):[],k:globalThis.LK,sv:n===8?cartState().got:S.saved||0,yo:!!S.units.find(u=>u.id==='yona'&&u.side==='p'),tg:['tax','horn','flag','caller','looke','lookw'].filter(t=>S.units.some(u=>u.tag===t&&u.dead))}}
const R=[],reps=+(process.env.REP||3);for(const f of files)for(const s0 of JSON.parse(fs.readFileSync(f))[{8:2,9:6}[n]??n])for(let k=0;k<reps;k++){S=JSON.parse(s0);S.rng+=k*7919;if(n===8)S.flags.valley=1;if(n===9)S.flags.knights=3;for(const f of (process.env.FL||'').split(',').filter(Boolean)){const[a,b]=f.split('=');S.flags[a]=+b}const r=play();R.push(r);if(process.env.V)console.log(JSON.stringify(r))}
const w=R.filter(r=>r.res==='win'),av=(a,f)=>a.length?(a.reduce((s,r)=>s+(+f(r)||0),0)/a.length).toFixed(1):'-';const cnt={};w.forEach(r=>[...r.rw,...r.tg.map(t=>t+'討')].forEach(x=>cnt[x]=(cnt[x]||0)+1));
console.log(`${chN}章 ${POL.padEnd(6)} 勝${w.length}/${R.length} 敗${R.filter(r=>r.res==='lose').length} 時${R.filter(r=>r.res==='timeout').length} T${av(w,r=>r.turn)} 倒${av(w,r=>r.lost)} 増援${av(w,r=>r.wave)} 仕掛${av(w,r=>r.a)} 村${av(w,r=>r.v)} 救/止${av(w,r=>r.sv)} ヨナ${w.filter(r=>r.yo).length} | ${Object.entries(cnt).map(([k,v])=>k+Math.round(v/w.length*100)+'%').join(' ')}`);
