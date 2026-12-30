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
const look=(u,w)=>{const side=SIDEC[u.side],wt=w&&D.items[w]?D.items[w].t:null,wp=wt?(WP[wt]?wt:'tome'):undefined;if(CAST[u.id]&&K2[u.id]){const k=K2[u.id];return{o:person(u.id),k:{...k,side,wp:wp||k.wp,mount:u.mt?k.mount:0}}}const f=FOE[D.classes[u.cls].look],L=LK[D.classes[u.cls].look]||(f&&RIG.has(f)?{ar:1}:0);return L?{o:person('yuris'),k:{...L,main:side,side,cape:L.horse?F2.dk(side,.35):0,wp:wp||'lance',mount:L.horse&&u.mt?'horse':0}}:mob(u,w,wp)};
portrait=(id,m)=>FACES[id]?F[id]||(F[id]=tm('f',()=>shrink(face200(id),288,288))):once(P0(id,m),.6,.1);
/* 切り分けた絵の名前。人物はそのまま、敵は兵種で決める */
const FOE={soldier:'soldier',bandit:'bandit',fighter:'bandit',archer:'archer',merc:'merc',myrm:'merc',cav:'cav',gcav:'cav',armor:'armor',mage:'mage',dark:'dark',wyvern:'wyvern'},rigId=u=>u.id&&CAST[u.id]?u.id:FOE[D.classes[u.cls].look],rigOf=u=>{const r=rigId(u);return RIG.has(r)&&!!RIG[r].mount===!!u.mt};
RIG.of=rigId;
mapSprite=(u,fr)=>{const l=look(u);if(!l)return once(M0(u,fr),.55,.08);const k=[u.id||u.cls,u.side,!!u.mt,l.k.wp,fr%2,rigOf(u)].join();return M[k]||(M[k]=tm('m',()=>{const s=mc(160,176),x=s.getContext('2d');if(rigOf(u)){const R=RIG[rigId(u)];x.beginPath();x.ellipse(80,163,R.mount?56:42,11,0,0,7);x.globalAlpha=.55;x.fillStyle=l.k.side;x.fill();x.globalAlpha=1;x.lineWidth=3.5;x.strokeStyle=F2.lt(l.k.side,.35);x.stroke();const p=((R.mount&&RIDE[l.k.wp])||MOVE[l.k.wp]||MOVE.none).i;RIG.chip(s,rigId(u),{...p,wk:l.k.wp,...(l.k.wp==='sword'&&!R.mount?RIG.sty[rigId(u)]:{}),cr:p.cr||0,...(fr%2?{lean:(p.lean||0)+1.2}:{}),cape:fr%2?2:0})}else FIG.map(s,l.o,l.k,fr%2);return shrink(s,80,88)}))};
battleSprite=(u,ps,w)=>{const l=look(u,w);if(!l)return tone(B0(u,ps,w),.6,.06);return tm('b',()=>{const c=mc(512,384);if(rigOf(u)){c.half=1;const r=rigId(u);return RIG.draw(c,r,{...ps,wk:l.k.wp},{cx:208,gy:345,s:RIG[r].mount?.31:.285})}FIG.draw(c,l.o,{...l.k,cx:52/128,gy:86/96,flat:1,wash:1},ps,4);c.half=1;return c})};
/* 章の導入のあいだに、出てくる駒を少しずつ作っておく */
ART.warm=async()=>{const s=session;for(const u of S.units)for(const f of[0,1]){if(s!==session||!ART.on)return;mapSprite(u,f);await new Promise(r=>setTimeout(r,8))}};
/* 戦闘用。c に描いて、足元の位置を返す（k 体の大きさ） */
artBattle=(c,u,ps,w,k)=>tm('b',()=>{const q=ART.q/4;k*=q;const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);c.tip=null;const l=look(u,w),A={x:270*q,y:500*q};if(ps.key){RIG.key(c,rigId(u)+'-'+ps.key.n,{...ps.key,t:ps.t},{cx:A.x,gy:A.y,s:.31*k})}else if(rigOf(u)){const r=rigId(u),m=RIG[r].mount;RIG.draw(c,r,{...ps,wk:l.k.wp},{cx:A.x,gy:A.y,s:(m?.31:.285)*k})}else if(l)FIG.draw(c,l.o,{...l.k,cx:A.x/c.width,gy:A.y/c.height,flat:1,wash:1},ps,4*k);else{x.imageSmoothingEnabled=false;x.drawImage(tone(B0(u,ps,w),.6,.06),A.x-52*4*k,A.y-BG*4*k,512*k,384*k)}return A});
/* 地図では近い敵のほうを向く（歩いている間は進む方向のまま）。本体は味方が右・敵が左向きの前提なので、違うときだけ裏返す */
const DU=drawUnit,MS=mapSprite,MM=new WeakMap(),mir=c=>{let m=MM.get(c);if(!m){m=mc(c.width,c.height);const g=m.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);MM.set(c,m)}return m};let onMap=0;
const away=u=>{const o=V.off.get(u.uid);if(o&&o.face!==undefined||u.tag==='cart')return 0;const en=u.side==='e';let b=null,d=99;for(const v of S.units){if(!v.on||(v.side==='e')===en)continue;const q=Math.abs(v.x-u.x)+Math.abs(v.y-u.y);if(q<d){d=q;b=v}}return b&&b.x!==u.x&&(b.x<u.x)!==en};
/* 斜め前・斜め後ろの駒。1枚に2体（左が斜め前、右が斜め後ろ）。立つときは斜め前、上へ歩くときだけ斜め後ろ。歩きは小さく弾ませる */
ART.chips={};const C={};{const pc=patchClear;patchClear=()=>{pc();for(const k in C)delete C[k]}}
const chip=(u,f)=>{const r=rigId(u),im=ART.chips[r];if(!im||!RIG[r]||!!RIG[r].mount!==!!u.mt)return null;const o=onMap&&V.off.get(u.uid),w=o&&o.walk?1:0,b=w&&o.up?1:0,k=[r,u.side,f,w,b].join();return C[k]||(C[k]=tm('m',()=>{const s=mc(320,352),x=s.getContext('2d'),col=SIDEC[u.side];x.beginPath();x.ellipse(160,326,u.mt?108:80,21,0,0,7);x.globalAlpha=.55;x.fillStyle=col;x.fill();x.globalAlpha=1;x.lineWidth=7;x.strokeStyle=F2.lt(col,.35);x.stroke();
 const e=mc(320,352),g=e.getContext('2d');g.translate(160,328);if(w&&f>1){g.translate(0,-9);g.rotate((f>2?1:-1)*.045)}else if(!w&&f%2)g.scale(1.006,.982);g.drawImage(im,b*320,0,320,352,-160,-328,320,352);
 const d=mc(320,352),y=d.getContext('2d');y.drawImage(e,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#33211c';y.fillRect(0,0,320,352);for(let i=0;i<12;i++)x.drawImage(d,Math.cos(i*Math.PI/6)*3,Math.sin(i*Math.PI/6)*3);x.drawImage(e,0,0);return shrink(s,160,176)}))};
mapSprite=(u,f)=>{const c=chip(u,f)||MS(u,f);return onMap&&away(u)?mir(c):c};drawUnit=(...a)=>{onMap=1;const q=cx.imageSmoothingEnabled;if(chip(a[0],0)){cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high'}try{return DU(...a)}finally{onMap=0;cx.imageSmoothingEnabled=q}};
paintRows=r=>r.querySelectorAll('canvas[data-c]').forEach(c=>{c.width=80;c.height=88;c.getContext('2d').drawImage(mapSprite(U(+c.dataset.c),0),0,0,80,88)});
/* 行動済みの駒。画像から作った絵は画素を読めない開き方（file://）があるので、重ね塗りで灰色にする */
const GR=new WeakMap();grayOf=c=>{let n=GR.get(c);if(!n){n=mc(c.width,c.height);const g=n.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,n.width,n.height);g.globalCompositeOperation='source-over';g.fillStyle='rgba(58,48,42,.34)';g.fillRect(0,0,n.width,n.height);g.globalCompositeOperation='destination-in';g.drawImage(c,0,0);GR.set(c,n)}return n};
/* 戦闘は4倍の細かさで描く。以前の絵に戻すときは元の大きさへ */
const st=bc.setTransform.bind(bc),di=bc.drawImage.bind(bc);ART.q=Math.min(innerWidth,innerHeight)<600?3:4;ART.fine=q=>{ART.q=q;bc.canvas.width=320*q;bc.canvas.height=180*q};
ART.hook.push(on=>{if(on)ART.fine(ART.q);else{bc.canvas.width=320;bc.canvas.height=180}if(on){bc.setTransform=(a,b,c,d,e,f)=>{const q=ART.q;st(a*q,b,c,d*q,e*q,f*q)};bc.drawImage=(im,x,y,w,h)=>im.half?di(im,x,y,im.width/4,im.height/4):w===undefined?di(im,x,y):di(im,x,y,w,h)}else{delete bc.setTransform;delete bc.drawImage}
 for(const c of document.querySelectorAll('#talk>canvas'))c.width=c.height=on?288:96});
paintUnit=(el,u)=>{const f=faceOf(u);if(f){el.width=el.height=288;drawTo(el,f)}else{el.width=el.height=88;const g=el.getContext('2d');g.drawImage(mapSprite(u,0),4,0,80,88)}};
})();
