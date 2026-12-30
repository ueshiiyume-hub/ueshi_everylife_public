/* 顔・地図の駒・戦闘の人物・背景を、新しい絵に差し替える（入れ替えは swap.js と load.js） */
let artBattle;
(()=>{const P0=portrait,M0=mapSprite,B0=battleSprite,S0=scene,D0=drawMap,mc=cv2;
const shrink=(s,w,h)=>{let q=s;while(q.width>w*2){const n=mc(q.width>>1,q.height>>1),g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q,0,0,n.width,n.height);q=n}const o=mc(w,h),g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q,0,0,w,h);return o};
/* 背景と地図の色を、紙と褐色の側へ寄せる。s 彩度 */
const tone=(c,s,l)=>{const g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),d=im.data;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const y=d[i]*.3+d[i+1]*.59+d[i+2]*.11;d[i]=(y+(d[i]-y)*s)*(1-l)+240*l;d[i+1]=(y+(d[i+1]-y)*s)*(1-l)+226*l;d[i+2]=(y+(d[i+2]-y)*s)*(1-l)+196*l}g.putImageData(im,0,0);return c};
/* 以前の絵は元のまま残し、写しの色を寄せる */const toned=new WeakMap(),once=(c,s,l)=>{if(!c||!c.getContext)return c;let n=toned.get(c);if(!n){n=mc(c.width,c.height);n.getContext('2d').drawImage(c,0,0);tone(n,s,l);toned.set(c,n)}return n};
/* 届いた背景があればそれを使う。地下水路は、牢と同じ場面の名前を使っている */
ART.scenes={};ART.place=k=>k==='dungeon'&&S&&chap().cell===2?'waterway':k;scene=k=>ART.scenes[ART.place(k)]||once(S0(k),.56,.17);Object.assign(scene,S0);drawMap=(...a)=>once(D0(...a),.56,.15);
const G0=bgFor;bgFor=()=>tone(G0(),.8,.04);
const F={},M={};window.patchClear=()=>{for(const k in F)delete F[k];for(const k in M)delete M[k]};/* 計測用。TM を用意したときだけ記録する */const tm=(k,f)=>{if(!window.TM)return f();const t=performance.now(),r=f();TM[k].push(performance.now()-t);return r};
SIDEC.p='#4a6288';SIDEC.e='#a04a3c';SIDEC.n='#5f7f4c';
const LK={armor:{ar:3,big:1,helm:1,shield:1},soldier:{ar:2,helm:1},cav:{ar:2,helm:1,horse:'#7c5a40'},merc:{ar:2,helm:1,shield:1}},WP={sword:1,lance:1,axe:1,bow:1,staff:1};
/* 専用の絵がまだない兵種と民。描画の部品で作った、名のない人物を当てる */
const MOB={thief:c=>[{...K2.nagi,main:'#5d4b43',trim:'#8a7350'},{shape:'hood',hood:'#5a4a45'}],
 priest:c=>[{...K2.elna,main:'#cfc2aa',trim:c.side,cape:0},{shape:'hood',hood:'#c9bba2'}],
 griffon:c=>[{...K2.therese,main:c.side,trim:'#8d7a5a',helm:1},{shape:'vict'}],
 governor:c=>[{...K2.ragnar,main:c.main,cape:c.side,horse:0,bard:0},{shape:'ragnar'}],
 civ:c=>[c.fem?{...K2.miley,quiver:0,main:c.main,trim:c.trim}:{...K2.yona,ar:0,main:c.main,trim:c.trim},{shape:c.fem?'miley':'yona'}]};
const mob=(u,w,wp)=>{const n=D.classes[u.cls].look;if(!MOB[n])return null;const c=colorsOf(u),[k,h]=MOB[n](n==='civ'&&!u.id?{...c,main:['#7a6a4e','#6b5a4c','#64704f','#7d5c48'][(u.uid||0)%4]}:c),sk=c.skin;return{o:{id:'mob'+[n,h.shape,c.hair,sk[0]].join(),hair:c.hair,skin:sk[0],skinS:sk[1],mob:{hair:c.hair,sk,eye:'#5a4a40',main:k.main,trim:k.trim,look:{age:c.fem?'女':'男'},...h}},k:{...k,side:c.side,wp:n==='civ'?'none':wp||k.wp,mount:u.mt?k.mount:0}}};
const look=(u,w)=>{if(w===undefined){const e=eqw(u)||stavesOf(u)[0];w=e&&e.id}/* 地図では、いま装備している武器を持たせる */const side=SIDEC[u.side],wt=w&&D.items[w]?D.items[w].t:null,wp=wt?(WP[wt]?wt:'tome'):undefined;if(CAST[u.id]&&K2[u.id]){const k=K2[u.id];return{o:person(u.id),k:{...k,side,wp:wp||k.wp,mount:u.mt?k.mount:0}}}const f=FOE[D.classes[u.cls].look],L=LK[D.classes[u.cls].look]||(f&&RIG.has(f)?{ar:1}:0);return L?{o:person('yuris'),k:{...L,main:side,side,cape:L.horse?F2.dk(side,.35):0,wp:wp||'lance',mount:L.horse&&u.mt?'horse':0}}:mob(u,w,wp)};
portrait=(id,m)=>FACES[id]?F[id]||(F[id]=tm('f',()=>shrink(face200(id),288,288))):once(P0(id,m),.6,.1);
/* 切り分けた絵の名前。人物はそのまま、敵は兵種で決める */
const FOE={soldier:'soldier',bandit:'bandit',fighter:'fighter',archer:'archer',merc:'merc',myrm:'myrm',thief:'thief',priest:'priest',governor:'governor',cav:'cav',gcav:'cav',armor:'armor',mage:'mage',dark:'dark',wyvern:'wyvern'},rigId=u=>u.id&&CAST[u.id]?u.id:FOE[D.classes[u.cls].look],rigOf=u=>{const r=rigId(u);return RIG.has(r)&&!!RIG[r].mount===!!u.mt};
RIG.of=rigId;
/* 地図の駒。輪（足元）と体を分けて持ち、体だけを少しずつ変形して動かす。b 1=斜め後ろ */
ART.chips={};/* 駒の絵の名前。乗り物のある人は、降りているあいだ「名前-foot」。名のない兵は、持っている武器の絵（名前-武器）があればそれを使い、降りた騎兵は武器の合う歩兵で代える */
const RIDER=new Set(['gareth','rent','therese','ragnar']),FOOT={sword:'merc',axe:'fighter'},chipId=u=>{const l=D.classes[u.cls].look;if(u.id&&CAST[u.id])return RIDER.has(u.id)&&!u.mt?u.id+'-foot':u.id;if(l==='civ')return(u.id?colorsOf(u).fem:u.tag!=='cart'&&u.uid%2)?'woman':'man';const w=armOf(u);if(l==='soldier'||['cav','gcav','wyvern','griffon'].includes(l)&&!u.mt)return FOOT[w]||'soldier';const r=['thief','priest','governor','fighter','myrm','griffon'].includes(l)?l:FOE[l];return ART.chips[r+'-'+w]?r+'-'+w:r};
const chipOf=u=>ART.chips[chipId(u)]||null;ART.chipId=chipId;
const ringTo=(x,k,u)=>{const c=SIDEC[u.side];x.beginPath();x.ellipse(160*k,326*k,(u.mt?110:82)*k,21*k,0,0,7);x.globalAlpha=.55;x.fillStyle=c;x.fill();x.globalAlpha=1;x.lineWidth=7*k;x.strokeStyle=F2.lt(c,.35);x.stroke()};
const parts=(u,l,b)=>{const im=chipOf(u),kid=u.id&&D.chars[u.id]&&D.chars[u.id].face&&D.chars[u.id].face.kid?.8:1,k=['b',u.id||u.cls,im?chipId(u):'',u.id?0:(u.uid||0)%4,u.side,!!u.mt,l.k.wp,rigOf(u),!!im,b].join();return M[k]||(M[k]=(()=>{const s=mc(160,176),x=s.getContext('2d');
 if(im){/* 届いた斜め向きの絵。左半分が斜め前、右半分が斜め後ろ */const e=mc(320,352),g=e.getContext('2d'),d=mc(320,352),y=d.getContext('2d'),q=mc(320,352),z=q.getContext('2d');g.drawImage(im,b*320,0,320,352,0,0,320,352);y.drawImage(e,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#33211c';y.fillRect(0,0,320,352);for(let i=0;i<12;i++)z.drawImage(d,Math.cos(i*Math.PI/6)*3,Math.sin(i*Math.PI/6)*3);z.drawImage(e,0,0);x.imageSmoothingQuality='high';x.drawImage(q,80-80*kid,164-164*kid,160*kid,176*kid);return{k,s,ring:1}}
 if(rigOf(u)){const r=rigId(u),m=RIG[r].mount,p=((m&&RIDE[l.k.wp])||MOVE[l.k.wp]||MOVE.none).i;RIG.chip(s,r,{...p,wk:l.k.wp,...(l.k.wp==='sword'&&!m?RIG.sty[r]:{}),...HOLD[m?'ride':'foot'][l.k.wp],cr:p.cr||0,cape:0});return{k,s,ring:1}}
 FIG.map(s,l.o,l.k,0);return{k,s}})())};
/* 動きの1こま。i 0〜7 待機（膝を沈めて戻る。髪・外套・武器は少し遅れる）、8・9 歩き。空を飛ぶ者は全身が上下する */
const STEP=8,ease=v=>v*v*(3-2*v),ramp=(h,a,b)=>ease(Math.max(0,Math.min(1,(h-a)/(b-a))));
/* 地図の構え。小さくても何を持っているか分かるように、槍は立て、剣は前へ上げる */
const arm2=(u,f)=>({arm:u-24,el:f-u+50}),HOLD={foot:{lance:{...arm2(112,18),wa:-68,ln:130,two:0,off:0},sword:{...arm2(100,20),wa:-38,off:0}},ride:{lance:{...arm2(104,20),wa:-56,ln:0},sword:{...arm2(98,10),wa:-58}}};
const chip=(u,l,i,b)=>{const p=parts(u,l,b),k=p.k+'/'+i;return M[k]||(M[k]=tm('m',()=>{const o=mc(160,176),x=o.getContext('2d');if(p.ring)ringTo(x,.5,u);if(!i){x.drawImage(p.s,0,0);return o}
 if(i>=STEP){x.translate(80,164);x.translate(0,-4.5);x.rotate(i>STEP?.045:-.045);x.drawImage(p.s,-80,-164);return o}
 const a=i/STEP*2*Math.PI,v=ease(.5-.5*Math.cos(a)),vh=ease(.5-.5*Math.cos(a-.6)),w=Math.sin(a-.9)+Math.sin(.9)*(1-i/STEP),fly=isFly(u),A=fly?12:u.mt?12:17,lo=u.mt?70:18,hi=u.mt?165:105;
 let t=p.s;if(p.ring){/* 背中側（左）の外套や髪の先を、遅れて上下させる */t=mc(160,176);const g=t.getContext('2d');for(let q=0;q<160;q++){const e=ramp(66-q,0,42);g.drawImage(p.s,q,0,1,176,q,-e*2.6*w,1,176)}}
 for(let y=0;y<176;y++){const h=(163-y)*2,d=(fly?A*(v-.3):A*v*ramp(h,lo,hi)+(vh-v)*4*ramp(h,150,210))/2,dx=1.7*w*ramp(h,60,320);x.drawImage(t,0,y-d,160,1,dx,y,160,1)}return o}))};
mapSprite=(u,fr)=>{const l=look(u);return l?chip(u,l,0,0):once(M0(u,fr),.55,.08)};
battleSprite=(u,ps,w)=>{const l=look(u,w);if(!l)return tone(B0(u,ps,w),.6,.06);return tm('b',()=>{const c=mc(512,384);if(rigOf(u)){c.half=1;const r=rigId(u);return RIG.draw(c,r,{...ps,wk:l.k.wp},{cx:208,gy:345,s:RIG[r].mount?.31:.285})}FIG.draw(c,l.o,{...l.k,cx:52/128,gy:86/96,flat:1,wash:1},ps,4);c.half=1;return c})};
/* 章の導入のあいだに、出てくる駒を少しずつ作っておく */
ART.warm=async()=>{const s=session;for(const k in M)delete M[k];for(const u of S.units){const l=look(u);if(l)for(let i=0;i<STEP+2;i++){if(s!==session||!ART.on)return;if(!SIDEC[u.side])break;/* 待つあいだに捕まった者は、足元の色がない */chip(u,l,i,0);await new Promise(r=>setTimeout(r,4))}}};
/* 戦闘用。c に描いて、足元の位置を返す（k 体の大きさ） */
artBattle=(c,u,ps,w,k)=>tm('b',()=>{const q=ART.q/4;k*=q;const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);c.tip=null;const l=look(u,w),A={x:270*q,y:500*q};if(ps.key){RIG.key(c,rigId(u)+'-'+ps.key.n,{...ps.key,t:ps.t},{cx:A.x,gy:A.y,s:.31*k})}else if(rigOf(u)){const r=rigId(u),m=RIG[r].mount;RIG.draw(c,r,{...ps,wk:l.k.wp},{cx:A.x,gy:A.y,s:(m?.31:.285)*k})}else if(l)FIG.draw(c,l.o,{...l.k,cx:A.x/c.width,gy:A.y/c.height,flat:1,wash:1},ps,4*k);else{x.imageSmoothingEnabled=false;x.drawImage(tone(B0(u,ps,w),.6,.06),A.x-52*4*k,A.y-BG*4*k,512*k,384*k)}return A});
/* 地図では近い敵のほうを向く（歩いている間は進む方向のまま）。本体は味方が右・敵が左向きの前提なので、違うときだけ裏返す */
const DU=drawUnit,MS=mapSprite,MM=new WeakMap(),mir=c=>{let m=MM.get(c);if(!m){m=mc(c.width,c.height);const g=m.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);MM.set(c,m)}return m};let onMap=0;
const away=u=>{const o=V.off.get(u.uid);if(o&&o.face!==undefined||u.tag==='cart')return 0;const en=u.side==='e';let b=null,d=99;for(const v of S.units){if(!v.on||(v.side==='e')===en)continue;const q=Math.abs(v.x-u.x)+Math.abs(v.y-u.y);if(q<d){d=q;b=v}}return b&&b.x!==u.x&&(b.x<u.x)!==en};
/* 待機の動きは全員そろえる。選んだ駒と、カーソルを合わせた味方は速く弾む。行動済み・眠り・動きを減らす設定では止まる */
const step=(u,f)=>{const o=V.off.get(u.uid);if(o&&o.walk)return f>1?STEP+f-2:0;if(u.act||CALM||u.stt&&u.stt.k==='sleep')return 0;const hot=V.sel===u||u.side==='p'&&S.phase==='p'&&V.showCur&&V.cur.x===u.x&&V.cur.y===u.y;return Math.floor(onMap*STEP/(hot?.6:1.15))%STEP};
mapSprite=(u,f)=>{const l=onMap&&look(u);if(!l)return MS(u,f);const o=V.off.get(u.uid),c=chip(u,l,step(u,f),chipOf(u)&&o&&o.walk&&o.up?1:0);return away(u)?mir(c):c};
drawUnit=(...a)=>{onMap=a[4]||1e-9;const q=cx.imageSmoothingEnabled;if(look(a[0])){cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high'}try{return DU(...a)}finally{onMap=0;cx.imageSmoothingEnabled=q}};
paintRows=r=>r.querySelectorAll('canvas[data-c]').forEach(c=>{c.width=80;c.height=88;c.getContext('2d').drawImage(mapSprite(U(+c.dataset.c),0),0,0,80,88)});
/* 行動済みの駒。画像から作った絵は画素を読めない開き方（file://）があるので、重ね塗りで灰色にする */
const GR=new WeakMap();grayOf=c=>{let n=GR.get(c);if(!n){n=mc(c.width,c.height);const g=n.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,n.width,n.height);g.globalCompositeOperation='source-over';g.fillStyle='rgba(58,48,42,.34)';g.fillRect(0,0,n.width,n.height);g.globalCompositeOperation='destination-in';g.drawImage(c,0,0);GR.set(c,n)}return n};
/* 戦闘は4倍の細かさで描く。以前の絵に戻すときは元の大きさへ */
const st=bc.setTransform.bind(bc),di=bc.drawImage.bind(bc);ART.q=Math.min(innerWidth,innerHeight)<600?3:4;ART.fine=q=>{ART.q=q;bc.canvas.width=320*q;bc.canvas.height=180*q};
ART.hook.push(on=>{if(on)ART.fine(ART.q);else{bc.canvas.width=320;bc.canvas.height=180}if(on){bc.setTransform=(a,b,c,d,e,f)=>{const q=ART.q;st(a*q,b,c,d*q,e*q,f*q)};bc.drawImage=(im,x,y,w,h)=>im.half?di(im,x,y,im.width/4,im.height/4):w===undefined?di(im,x,y):di(im,x,y,w,h)}else{delete bc.setTransform;delete bc.drawImage}
 for(const c of document.querySelectorAll('#talk>canvas'))c.width=c.height=on?288:96});
paintUnit=(el,u)=>{const f=faceOf(u);if(f){el.width=el.height=288;drawTo(el,f)}else{el.width=el.height=88;const g=el.getContext('2d');g.drawImage(mapSprite(u,0),4,0,80,88)}};
})();
