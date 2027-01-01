// 二人の語らい：深まる条件、野営での表示、一章に一本、強さ、古い記録、離脱、結末
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),T=[];
const ok=(k,v)=>console.log(v?'ok ':'NG ',k);
const open=async(w=1280,h=720)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(()=>localStorage.getItem('ardia.opt')||localStorage.setItem('ardia.opt',JSON.stringify({bgm:0,se:0,anim:'map',spd:20,zoom:0,autoend:0})));await p.goto(process.env.ARDIA_URL||'http://localhost:8123/ardia/');await p.waitForSelector('[data-a=new]');
await p.evaluate(()=>{window.TX=[];const t0=talk;talk=(s,o)=>{TX.push(s);return t0(s,o)};window.start=(ch,ids)=>{resetUI();newGame({casual:1});S.rng=3;S.gid=1;for(const id of ids)joinAt(id);setupChapter(ch)};window.prep=()=>{S.phase='story';turnStack=[];runChapter().catch(oops)};window.P1=id=>PAIRS.find(q=>q.id===id)});return p};
const until=async(p,f,t=15000)=>{const s=Date.now();while(Date.now()-s<t){const r=await p.evaluate(f);if(r)return r;await p.evaluate(()=>{if(!$('talk').hidden)$('tskip').click();else if(document.querySelector('.tcard'))document.querySelector('.tcard').click();else if(!$('modal').hidden){const q=$('modal').lastElementChild.querySelector('.acts button');if(q)q.click()}});await p.waitForTimeout(40)}console.log('待ち切れ',String(f).slice(0,100));return null};
const base=p=>p.click('[data-t=base]').then(()=>p.waitForTimeout(80)).then(()=>p.evaluate(()=>$('pS').innerText));
// 章と外伝の台詞（途中で組み立てる文は除く）
const LINES=['chapters','gaiden'].flatMap(f=>[...require('fs').readFileSync(require('path').join(__dirname,'../js',f+'.js'),'utf8').replace(/\\n/g,'\n').matchAll(/(?:^|[`'])((?:[a-z][A-Za-z0-9]*|\*)\|[^\n`']+)/gm)].map(m=>m[1])).filter(l=>!l.includes('$'));
const ALL=['yuris','gareth','miley','orgh','elna','rent','nagi','vict','rosetta','bram','fana','isane','theod','therese'];
await Promise.all([(async()=>{const p=await open();
 // 規則：距離、担がれた者、番の数
 ok('3マス以内で1つ深まる・4マスでは深まらない・担がれていれば深まらない',await p.evaluate(ALL=>{start(4,ALL);autoDeploy();S.phase='p';const n=Uc('nagi'),r=Uc('rosetta');for(const u of field('p'))if(![n,r].includes(u))u.on=false;const c=()=>pairRec(P1('nagi-rosetta')).t;n.on=r.on=true;n.x=5;n.y=5;r.x=6;r.y=7;pairTick();const a=c();r.y=8;pairTick();const d=c();r.y=5;r.by=n.uid;pairTick();r.by=0;return a===1&&d===1&&c()===1},ALL));
 ok('ちょうど足りた番だけ知らせる',await p.evaluate(()=>{Uc('rosetta').x=6;Uc('rosetta').y=5;const l=[pairTick(),pairTick(),pairTick()].map(q=>q.length);return l.join()==='0,1,0'}));
 // 本物の番の終わりで数える
 await p.evaluate(ALL=>{start(4,ALL);S.pair={'nagi-rosetta':{t:2,lv:0,at:-1}};autoDeploy();S.phase='p';S.turn=1;const n=Uc('nagi'),r=Uc('rosetta'),d=chap().deploy;for(const u of field('p'))if(u.id!=='yuris'&&u!==n&&u!==r)u.on=false;[n.x,n.y]=d.find(q=>!unitAt(...q)||unitAt(...q)===n);n.on=true;[r.x,r.y]=d.filter(q=>!unitAt(...q)).sort((a,b)=>dist({x:a[0],y:a[1]},n)-dist({x:b[0],y:b[1]},n))[0];r.on=true;$('page').hidden=true;runChapter().catch(oops)},ALL);
 await until(p,()=>!!waiter&&!$('hud').hidden&&S.phase==='p');await p.evaluate(()=>emit({t:'end'}));await p.waitForTimeout(150);await p.evaluate(()=>{const q=[...document.querySelectorAll('#modal button')].find(z=>/終/.test(z.innerText));if(q)q.click()});
 ok('番を終えると数が増える',await until(p,()=>pairRec(P1('nagi-rosetta')).t===3));await p.close()})(),
(async()=>{const p=await open();
 // 野営：1本目 → 同じ章では2本目が出ない → 次の章で2本目 → 強さ
 await p.evaluate(ALL=>{start(4,ALL);S.pair={'nagi-rosetta':{t:9,lv:0,at:-1},'bram-fana':{t:1,lv:0,at:-1}};prep()},ALL);await until(p,()=>S.phase==='prep'&&!$('page').hidden&&!!$('pN'));
 let t=await base(p);ok('1本目が選べ、ほかの組は残りが見える',/ナギとロゼッタ.*読めない札/.test(t)&&/ブラムとファナ\s*近くで戦って、あと2ターン/.test(t)&&!/レントとラグナル/.test(t));await p.screenshot({path:'pairs-camp.png'});
 await p.click('[data-pt="nagi-rosetta"]');ok('会話が出る',await until(p,()=>TX.some(s=>/その壺、中身は油よ/.test(s))&&!$('page').hidden));
 t=await base(p);ok('同じ章では2本目は出ない',/続きは、次の章で/.test(t)&&!(await p.$('[data-pt]')));
 await p.evaluate(()=>{const s=S.pair;setupChapter(5);prep()});await until(p,()=>S.ch===5&&S.phase==='prep'&&!!$('pN')&&!$('page').hidden);
 await base(p);await p.click('[data-pt="nagi-rosetta"]');await until(p,()=>TX.some(s=>/給料、もらっとく/.test(s))&&!$('page').hidden);
 ok('次の章で2本目、語り終える',await p.evaluate(()=>pairDone(P1('nagi-rosetta'))));
 ok('近くの二人だけ命中・回避+5、必殺は不変',await p.evaluate(()=>{autoDeploy();S.phase='p';const n=Uc('nagi'),r=Uc('rosetta'),o=Uc('bram');for(const u of field('p'))u.on=false;n.on=r.on=o.on=true;n.x=5;n.y=5;r.x=6;r.y=6;o.x=5;o.y=6;const a=[pairSup(n),pairSup(r),pairSup(o)].join();r.x=9;return a==='5,5,0'&&pairSup(n)===0&&supportOf(n)===D.chars.nagi.sup.bram}));
 await p.evaluate(()=>{Uc('rosetta').x=6;status(Uc('nagi'),[Uc('nagi')])});ok('能力の画面に出る',await p.evaluate(()=>/二人の語らい[\s\S]*ロゼッタ[\s\S]*語り終えた/.test($('modal').innerText)));await p.waitForTimeout(100);await p.screenshot({path:'pairs-status.png'});await p.close()})(),
(async()=>{const p=await open(390,844);
 // 古い記録、捕らえられた者、最後の夜、結末
 await p.evaluate(ALL=>{start(7,ALL.concat('ragnar'));delete S.pair;prep()},ALL);await until(p,()=>S.phase==='prep'&&!!$('pN')&&!$('page').hidden);
 let t=await base(p);ok('記録がなくても開け、レントとラグナルは話せる',/レントとラグナル.*兄弟子/.test(t));ok('もう進まない組は出さない',!/ナギとロゼッタ/.test(t));
 ok('横にはみ出さない',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.evaluate(()=>{S.pair={'gareth-nagi':{t:8,lv:0,at:-1}}});await base(p);await p.click('[data-pt="gareth-nagi"]');await until(p,()=>TX.some(s=>/余っておるのだ/.test(s))&&!$('page').hidden);
 await base(p);await p.click('[data-pt="gareth-nagi"]');ok('最後の夜は続けて話せる',await until(p,()=>TX.some(s=>/上から二段目の棚/.test(s))&&!$('page').hidden));
 await base(p);await p.click('[data-pt="rent-ragnar"]');await until(p,()=>pairDone(P1('rent-ragnar'))&&!$('page').hidden);
 ok('保存して読み直しても残る',await p.evaluate(()=>{const o=JSON.parse(pack());return o.S.pair['gareth-nagi'].lv===2}));
 ok('捕らえられた者とは話せない',await p.evaluate(()=>{S.pair['bram-fana']={t:9,lv:0,at:-1};const a=pairReady(P1('bram-fana'));Uc('fana').away=1;const c=pairReady(P1('bram-fana'));Uc('fana').away=0;return a&&!c}));
 await p.evaluate(()=>{Uc('rent').dead=1;endingScreen()});await until(p,()=>/二人のその後/.test($('page').innerText));t=await p.evaluate(()=>$('page').innerText);
 ok('結末：語り終えて生き残った組だけ',/つい眠ってしまってな/.test(t)&&!/書き出しは、いつも/.test(t)&&!/読めなくても笑わないこと/.test(t));await p.evaluate(()=>{[...document.querySelectorAll('.bond')].pop().scrollIntoView({block:'center'})});await p.waitForTimeout(150);await p.screenshot({path:'pairs-end.png'});await p.close()})(),
...[[390,844],[844,390]].map(async([w,h])=>{const p=await open(w,h);
 // 全部の会話を最後まで送り、文字が枠からあふれないこと、顔が二人とも出ること
 const r=await p.evaluate(async LINES=>{await ART.load();resetUI();newGame({casual:1});$('fade').classList.remove('on');const over=l=>{const d=talk(l,{bg:'camp'});$('talk').click();const b=$('tbox').getBoundingClientRect(),x=document.createRange();x.selectNodeContents($('ttext'));const q=x.getBoundingClientRect(),full=$('ttext').textContent.length===l.split('|')[1].length,o=!full||q.bottom>b.bottom-4||q.right>b.right||b.bottom>innerHeight+1||b.height>innerHeight*.45;$('tskip').click();return o};
  const bad=[];let n=0;for(const q of PAIRS)for(const t of q.talk){n++;for(const l of t.s.split('\n'))if(over(l))bad.push(t.n+':'+l.slice(0,24))}let m=0;const bad2=[];for(const l of LINES){m++;if(over(l))bad2.push(l.slice(0,28))}// 条件で変わる台詞：旗の組み合わせごとに組み立てて確かめる
let dyn=0;for(const g of [{grain:2},{cal:1,quiet:1,grain:4,valley:1,hostage:3,people:7},{tobi:1,loud:1,grain:1,hostage:1,people:4},{cal:1,tobi:1,grain:3,hostage:2}])for(let c=0;c<CH.length;c++){resetUI();newGame({casual:1});if(g.grain===4)joinAt('yona');Object.assign(S.flags,g);setupChapter(c);S.alarm=g.loud?3:0;const w=[CH[c].post,CH[c].pre,CH[c].gift,...(CH[c].events||[]).map(e=>e.s),...(CH[c].talks||[]).map(e=>e.s)].filter(z=>typeof z==='function');for(const z of w)for(const l of z().split('\n')){if(!l||/^@[a-z]/.test(l))continue;/* 空の行と演出の合図 */dyn++;const q=l.replace(/^@A\|/,'yuris|');if(/undefined|\$\{/.test(l)||l&&!l.includes('|')||over(q))bad2.push('条件:'+l.slice(0,28))}}
for(const [k,v] of Object.entries(LAST)){if(over(k+'|'+v))bad2.push(v)}for(const k of D.playable)if(!LAST[k])bad2.push('倒れたときの台詞がない '+k);
return{n,bad,m,dyn,bad2,self:over('yuris|'+'あ'.repeat(400))}},LINES);
 ok('長すぎる文は見つけられる',r.self);
 ok(`${w}x${h} 会話${r.n}本があふれない ${r.bad.slice(0,4)}`,r.n===31&&!r.bad.length);
 ok(`${w}x${h} 章の会話${r.m}行と条件で変わる${r.dyn}行があふれない ${r.bad2.slice(0,4)}`,r.m>300&&r.dyn>60&&!r.bad2.length);
 if(w<h){await p.evaluate(ALL=>{start(7,ALL.concat('ragnar','yona'));S.pair={};for(const q of PAIRS)S.pair[q.id]={t:20,lv:q.talk.length,at:6};S.pair['rent-vict']={t:20,lv:1,at:6};endingScreen()},ALL);await until(p,()=>/二人のその後/.test($('page').innerText));ok('結末に15組ぶん並ぶ',await p.evaluate(()=>PAIRS.filter(q=>$('page').innerText.includes(q.e)).length===15&&document.documentElement.scrollWidth<=innerWidth))}
 else{await p.evaluate(ALL=>{start(6,ALL.concat('yona'));S.pair={};PAIRS.forEach((q,i)=>S.pair[q.id]={t:i%9,lv:i%4===3?q.talk.length:0,at:-1});prep()},ALL);await until(p,()=>S.phase==='prep'&&!!$('pN')&&!$('page').hidden);await base(p);await p.screenshot({path:'pairs-many.png',fullPage:true});ok('組が多くても横にはみ出さない',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
 await p.close()})]);
await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
