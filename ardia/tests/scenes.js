// 章ごとの見せ場の一覧。shot-stage.js（撮影）と ui-show.js（検査）が使う
/* 名前: [章, 主人公の升, 準備と実行の文, 撮る長さ] */
const act = (id, pre = '') => `${pre};const u=Uc('yuris'),a=chap().acts.find(a=>a.id==='${id}');Object.assign(u,{x:a.x,y:a.y});centerOn(a.x,a.y);await sleep(500);await playFx(runAct(u,a).filter(f=>f.k!=='talk'&&f.k!=='obj'))`;
const L = {
  boss1: [0, [3, 8], `await bossIntro(S.units.find(u=>u.boss));await panTo(3,8,true)`, 2600],
  rocks2: [1, [12, 3], act('rock'), 4800],
  rockshit: [1, [9, 3], `S.fired={};const fx=hook('e');await playFx(fx.filter(f=>f.k!=='talk'))`, 3600],
  cart: [8, [3, 11], `const c=carts()[1];c.on=false;c.dead=1;await playFx(hook('act').filter(f=>f.k!=='talk'))`, 2600],
  rockroad: [8, [14, 5], act('rk'), 4200],
  alarm3: [2, [3, 9], `const g=field('e').find(u=>u.ai==='patrol'||u.ai==='guard');centerOn(g.x,g.y);await sleep(400);const f={k:'alarm',open:shutRooms(),x:g.x,y:g.y};S.alarm=S.turn;await alarmScene(f);await banner('警鐘','見つかった！','#a8402c')`, 4600],
  lamp1: [3, [3, 8], act('lampA'), 4200],
  lamp3: [3, [11, 3], act('lampC', `S.lit=2;S.fired.alampA=S.fired.alampB=1`), 5000],
  fogin: [3, [5, 9], `await playFx([{k:'show',s:'fogin'}])`, 2200],
  noro5: [4, [7, 1], act('fire'), 4200],
  wings5: [4, [9, 4], `S.fired.afire=1;S.flags.noro=1;S.turn=4;await sleep(300);await playFx(hook('p').filter(f=>f.k!=='talk'))`, 5000],
  gate6: [5, [1, 11], act('gate'), 5000],
  bridge6: [5, [20, 11], act('draw'), 4600],
  jail6: [5, [19, 8], act('jail'), 3600],
  water: [9, [3, 10], act('fw'), 4600],
  drain: [9, [12, 10], act('dr'), 4600],
  altar1: [7, [3, 6], act('alW'), 4600],
  altar3: [7, [22, 13], act('alC', `S.fired.aalW=S.fired.aalE=1`), 3800],
  dawn8: [7, [12, 4], `S.fired.aalW=S.fired.aalE=S.fired.aalC=1;await sleep(400);await dawnBreak();await banner('勝利','18ターンで達成','#b8862c')`, 5000],
  // 敵将との戦い：名乗りと、とどめ
  boss: [0, [3, 8], `OPT.anim='full';const u=Uc('yuris'),b=S.units.find(o=>o.boss);b.cry='';b.death='';b.on=true;Object.assign(u,{x:b.x,y:b.y+1});Object.assign(u.st,{skl:70,spd:40});b.hp=14;b.st.lck=0;b.st.spd=1;VIS=null;centerOn(b.x,b.y);await sleep(200);await doFight(u,b,weaponsOf(u)[0])`, 9500],
  bossmap: [5, [3, 8], `const u=Uc('yuris'),b=S.units.find(o=>o.boss);b.cry='';b.death='';b.on=true;Object.assign(u,{x:b.x,y:b.y+1});Object.assign(u.st,{skl:70,spd:40});b.hp=1;b.st.lck=0;b.st.spd=1;VIS=null;centerOn(b.x,b.y);await sleep(200);await doFight(u,b,weaponsOf(u)[0])`, 5500],
  // 夜の窓明かり（四章はともっている。終章は暗い）
  night4: [3, [3, 4], `centerOn(4,4);await sleep(2500)`, 2500],
  night8: [7, [3, 13], `centerOn(3,14);S.fired['v1,12']=1;await sleep(2500)`, 2500],
  // 結末の空
  end: [7, [12, 4], `$('story').hidden=false;V.on=false;const s=chap().post,w=talk(s.slice(s.indexOf('@se toll')),{bg:'dawn'});skyTalk();SUN.p=.5;SUN.lamp=.001;const m=setInterval(()=>$('talk').click(),1500);await w;clearInterval(m);await endingScreen();const p=$('page');for(let i=0;i<=60;i++){p.scrollTop=(p.scrollHeight-p.clientHeight)*i/60;await sleep(100)}await sleep(3500);resetUI();titleScreen()`, 26000],
  sword7: [6, [5, 9], `window.S&&0;const s=chap().post;await talk(s.slice(s.indexOf('gareth|殿下。この剣')),{bg:'plain'})`, 6500],
};
/* その章を始めて、主人公を升に立たせる */
const begin = (p, ch, x, y) => p.evaluate(async ([ch, x, y]) => { await ART.load(); await ART.keys; resetUI(); trialGame(ch, { good: 1, hard: 0, story: 0 }); S.turn = 2; S.phase = 'p'; commitDeploy(); $('page').hidden = true; V.on = true; const u = Uc('yuris'), o = unitAt(x, y); if (o) o.on = false; Object.assign(u, { x, y, on: true }); resize(); centerOn(x, y); VIS = null; hudOn(); }, [ch, x, y]);
module.exports = { L, begin };
