// 全8章を画面なしで通す自動プレイ。 node sim.js 回数 [n|hard]
// SNAP=ファイル を付けると、章ごとの開始時点を保存する（data/ はこれで作った）
require(__dirname+'/load.js');
const N=+process.argv[2]||10, HARD=process.argv[3]==='hard', CAS=true;
const stat=CH.map(()=>({win:0,lose:0,lost:0,turn:0,lv:0,n:0,to:0,why:{}}));
function act(u,plan){[u.x,u.y]=plan.path[plan.path.length-1];const a=plan.act;if(!a)return;
 if(a.k==='fight'){const t=U(a.t);fight(u,t,u.it[a.i],false)}
 else if(a.k==='staff')useStaff(u,u.it[a.i],U(a.t));else if(a.k==='raze')setTer(u.x,u.y,'x');else if(a.k==='leave'){u.on=false;S.saved++}}
function danger(u,x,y){const ox=u.x,oy=u.y;u.x=x;u.y=y;let t=0,n=0;for(const e of S.units){if(!e.on||e.by||e.side!=='e'||e.stt)continue;const w=weaponsOf(e)[0];if(!w)continue;const D0=Math.abs(e.x-x)+Math.abs(e.y-y);const rg=it(w).g[1];const mv=['hold','wait'].includes(e.ai)?0:mvOf(e);if(D0<=mv*.85+rg){const c=calc(e,u,w,eqw(u));t+=c.dmg*c.hit/100*(c.as-c.das>=4?2:1);n++}}u.x=ox;u.y=oy;return t}
function human(u,r){let best=null;const soft=u.id==='yuris'?1.6:1;
 for(const d of S.units){if(!d.on||d.by||d.safe||d.side!=='e'||d.ai==='wait')continue;for(const w of weaponsOf(u))for(const t of r.values()){if(!inRange(it(w),Math.abs(t.x-d.x)+Math.abs(t.y-d.y))||!canStop(u,t.x,t.y))continue;
  let s=evalAttack(u,d,w,t.x,t.y);const dg=danger(u,t.x,t.y)*soft;const ox=u.x,oy=u.y;u.x=t.x;u.y=t.y;const f=forecast(u,d,w,false);u.x=ox;u.y=oy;const kill=f.a.dmg*f.a.n>=d.hp?f.a.hit/100:0;
  if(dg>=u.hp*(u.id==='yuris'?.6:1))s-=(u.id==='yuris'?120:30)+Math.max(0,dg-u.hp);else s-=dg*.3;s+=kill*15; if(!best||s>best.s)best={s,x:t.x,y:t.y,d,w}}}
 return best}
function doorsNear(u){for(const[x,y]of adjTerrain(u,'D'))setTer(x,y,'_')}
function ev(side){for(const{e,i}of dueEvents(side)){S.fired['ev'+i]=1;if(e.run)e.run();(e.join||[]).forEach(j=>joinAt(j[0],j[1],j[2]));if(e.spawn)spawn(e.spawn)}}
function equipBest(u,d){}
function playerTurn(){
 const us=field('p').sort((a,b)=>(a.id==='yuris')-(b.id==='yuris')||(hasSk(a,'dance'))-(hasSk(b,'dance')));
 for(const u of us){ if(!u.on||u.act||u.hp<=0)continue; doorsNear(u);
  const talks=talkTargets(u).filter(q=>!q.t.hint);if(talks[0]){const q=talks[0];S.fired['talk'+q.i]=1;recruit(q.o,q.t);continue}
  const pot=u.it.find(i=>it(i).fx==='heal'&&it(i).k==='i');
  if(pot&&u.hp<u.st.hp*.45){useItem(u,pot);u.act=true;continue}
  const bossLeft=S.units.some(o=>o.on&&o.boss&&o.side==='e');
  let goals=null;
  if(u.id==='yuris'&&S.obj.k==='seize'&&!bossLeft){let g;S.map.forEach((r,y)=>[...r].forEach((c,x)=>{if('GT'.includes(c))g={x,y}}));const r=reach(u);const m=marchTo(u,[g],r);if(m){[u.x,u.y]=m;if('GT'.includes(ter(...m))){S.flags.seized=S.ch;return}u.act=true;continue}}
  if(S.obj.k==='escape'&&S.fired.talk0&&S.fired.talk1&&S.fired.talk2){let g;S.map.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='E')g={x,y}}));const others=field('p').length>1;if(u.id!=='yuris'||!others||S.turn>25){const r=reach(u);const b=bestAttack(u,r);const m=marchTo(u,[g],r);if(m){[u.x,u.y]=m;if(ter(...m)==='E'){u.on=false;u.esc=1;if(u.id==='yuris')return;}else{const b=bestAttack(u,new Map([[key(u.x,u.y),{x:u.x,y:u.y,c:0,p:null}]]));if(b)fight(u,b.d,b.w)}u.act=true;continue}}}
  u.ai='atk';const save=u.ai;
  // 慎重：敵が射程にいなければ、遅い味方に合わせる
  const r=reach(u);const b=human(u,r);let plan=aiPlan(u);
  if(!plan.act||plan.act.k==='fight'){plan=b&&b.s>-8?{path:pathTo(r,b.x,b.y),act:{k:'fight',i:u.it.indexOf(b.w),t:b.d.uid}}:{path:[[u.x,u.y]],act:null}}
  if(!plan.act&&(S.obj.k==='defend')){plan={path:[[u.x,u.y]],act:null}}
  if(!plan.act){ // 集団行動: 移動4まで
    let tgt=null;
    if(S.obj.k==='escape')tgt=S.units.filter(o=>o.on&&o.safe&&o.side==='n').map(o=>({x:o.x,y:o.y,adj:1}));
    // 民兵ナギ
    const r2=reach(u,Math.min(4,mvOf(u)));
    let g=tgt&&tgt.length?tgt:S.units.filter(o=>o.on&&!o.by&&hostile(o,u)).map(o=>({x:o.x,y:o.y,adj:1}));
    // 扉は透過とみなす
    const m0=S.map;S.map=S.map.map(q=>q.replace(/D/g,'_'));let m=marchTo(u,g,r2);S.map=m0;
    // 危険なら最も安全な近くのマスへ
    const cur=m||[u.x,u.y];const lim=u.id==='yuris'?.55:.9;if(danger(u,...cur)>u.hp*lim){let bs=null;for(const t of r.values()){if(!canStop(u,t.x,t.y))continue;const dg=danger(u,t.x,t.y);const q=dg*2+Math.abs(t.x-cur[0])+Math.abs(t.y-cur[1]);if(!bs||q<bs.q)bs={q,p:[t.x,t.y]}}m=bs.p}
    if(m&&(u.id!=='yuris'||S.turn%2)&&!(weaponsOf(u).length===0&&S.turn<2))plan={path:[m],act:null};else plan={path:[[u.x,u.y]],act:null};
  }
  if(stepCost(u,...plan.path[plan.path.length-1])>=99)plan.path=[[u.x,u.y]];
  act(u,plan);u.act=true;delete u.ai; if(u.on)doorsNear(u);
  if(u.on&&S.map[u.y][u.x]==='V'){const v=chap().visits[u.x+','+u.y];if(v){setTer(u.x,u.y,'v');if(v.item)addItem(u,mkItem(v.item));if(v.gold)S.gold+=v.gold;if(v.join)joinAt(v.join,u.x,u.y)}}
  checkDead();if(checkEnd())return;
 }}
function checkDead(){(chap().events||[]).forEach((e,i)=>{if(e.dead&&!S.fired['ev'+i]&&!S.units.some(u=>u.on&&u.id===e.dead)){S.fired['ev'+i]=1;spawn(e.spawn)}})}
{const k0=kill;kill=function(u,by,l){if(u.id==='yuris')globalThis.LK=by&&(by.n||'')+by.cls+' '+(eqw(by)||{}).id+'@T'+S.turn;return k0(u,by,l)}}
function side(sd){for(const u of S.units.filter(o=>o.on&&!o.by&&o.side===sd)){if(!u.on||u.by)continue;if(checkEnd())return;act(u,aiPlan(u))}}
function prep(){ // 装備を買い足す
 for(const u of roster()){for(const i of S.convoy.slice())if(it(i).k==='b'&&u.it.length<6&&!hasBook(u)){u.it.push(i);S.convoy.splice(S.convoy.indexOf(i),1);break}
  if(canPromo(u)&&S.ch>=4){const c=S.convoy.findIndex(i=>i.id==='crest');if(c>=0||S.gold>=5000){if(c>=0)S.convoy.splice(c,1);else S.gold-=5000;promote(u)}}
  const sh=chap().shop||[];
  const need=t=>{const best=sh.filter(k=>D.items[k].t===t&&D.items[k].r<=u.wr[t]&&D.items[k].k!=='x'&&(D.items[k].g[1]<4||D.items[k].k==='s')).sort((a,b)=>(D.items[b].m||D.items[b].v||0)-(D.items[a].m||D.items[a].v||0)).filter(k=>D.items[k].w<=u.st.bld+3)[0];return best};
  const t=wtypes(u).filter(t=>u.wr[t]!==undefined)[0];if(t){const k=need(t);const cur=eqw(u);if(k&&S.gold>D.items[k].p&&!u.it.some(i=>i.id===k)&&u.it.length<6&&(!cur||(D.items[k].m||0)>it(cur).m||D.items[k].k==='s'||cur.u<10)){S.gold-=D.items[k].p;u.it.unshift(mkItem(k))}}
  if(!u.it.some(i=>i.id==='vuln')&&S.gold>250&&u.it.length<7){S.gold-=250;u.it.push(mkItem('vuln'))}
 }}
function playCh(n){let c=CH[n];setupChapter(n);(c.join||[]).forEach(id=>joinAt(id));if(n>1)prep();autoDeploy();if(!c.noprep)commitDeploy();
 for(S.turn=1;S.turn<=60;S.turn++){beginPhase('p');ev('p');hook('p');if(checkEnd())break;playerTurn();if(checkEnd())break;checkDead();ev('e');hook('e');if(checkEnd())break;beginPhase('e');side('e');hook('eend');if(checkEnd())break;beginPhase('n');side('n');if(checkEnd())break}
 return checkEnd()||'timeout'}
for(let g=0;g<N;g++){newGame({casual:CAS,hard:HARD});S.rng=(g+(+process.env.SEED||0))*7919+13;
 for(let n=0;n<8;n++){let res;const s0=JSON.stringify(S);let tries=0;if(process.env.SNAP)((globalThis.SN=globalThis.SN||{})[n]=globalThis.SN[n]||[]).push(s0);
  do{S=JSON.parse(s0);S.rng+=tries*999+tries;const L0=S.log.lost.length;res=playCh(n);const st=stat[n];st.n++;if(process.env.TR==n)console.log(res,'T',S.turn,'p',field('p').length,'e',field('e').length,'boss',field('e').filter(o=>o.boss).map(o=>o.id+o.hp).join(),'yu',(y=>y.x+','+y.y+' lv'+plv(y)+' hp'+y.st.hp+' df'+y.st.def+' sp'+y.st.spd)(S.units.find(o=>o.id==='yuris')),'by',globalThis.LK);st.why[res]=(st.why[res]||0)+1;st.lost+=S.log.lost.length-L0;if(res==='win')st.turn+=S.turn;tries++}while(res!=='win'&&tries<5);
  if(res!=='win'){S=JSON.parse(s0);setupChapter(n);(CH[n].join||[]).forEach(id=>joinAt(id));if(n===2)['vict','rosetta','bram'].forEach(i=>joinAt(i));if(n===4)joinAt('therese');for(const u of roster())for(let k=0;k<1;k++){const r=addExp(u,100)}}
  finishChapter();S.gold+=(CH[n].fund||0);
  if(n===6){joinAt('ragnar');const y=Uc('yuris');addItem(y,mkItem('regalia'));y.cls='lord';const c=y.lv;promote(y);y.lv=1}
  for(const u of S.units)u.away=0;
  const r=roster();stat[n].lv+=r.reduce((a,u)=>a+plv(u),0)/r.length;
  if(g===0&&process.argv[4])console.log(n+1,res,'T',S.turn,'G',S.gold,r.map(u=>u.n+plv(u)+'/'+u.ft).join(' '));
 }
 // ability
 JSON.stringify(S);
}
stat.forEach((s,i)=>console.log(i+1,JSON.stringify(s.why),'losses/run',(s.lost/s.n).toFixed(1),'turns',(s.turn/(s.why.win||1)).toFixed(1),'avgLv',(s.lv/N).toFixed(1)));
if(process.env.SNAP)require('fs').writeFileSync(process.env.SNAP,JSON.stringify(SN));
