/* 本体を変えずに、開いたページの中だけで絵と画面の色を差し替える */
let artBattle;
(()=>{const P0=portrait,M0=mapSprite,B0=battleSprite,S0=scene,D0=drawMap,mc=cv2;
const shrink=(s,w,h)=>{let q=s;while(q.width>w*2){const n=mc(q.width>>1,q.height>>1),g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q,0,0,n.width,n.height);q=n}const o=mc(w,h),g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q,0,0,w,h);return o};
/* 背景と地図の色を、紙と褐色の側へ寄せる。s 彩度 */
const tone=(c,s,l)=>{const g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),d=im.data;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const y=d[i]*.3+d[i+1]*.59+d[i+2]*.11;d[i]=(y+(d[i]-y)*s)*(1-l)+240*l;d[i+1]=(y+(d[i+1]-y)*s)*(1-l)+226*l;d[i+2]=(y+(d[i+2]-y)*s)*(1-l)+196*l}g.putImageData(im,0,0);return c};
const toned=new WeakSet(),once=(c,s,l)=>{if(c&&c.getContext&&!toned.has(c)){toned.add(c);tone(c,s,l)}return c};
scene=k=>once(S0(k),.56,.17);Object.assign(scene,S0);drawMap=(...a)=>once(D0(...a),.56,.15);
const G0=bgFor;bgFor=()=>tone(G0(),.8,.04);
const F={},M={};window.patchClear=()=>{for(const k in F)delete F[k];for(const k in M)delete M[k]};window.TM={f:[],m:[],b:[]};const tm=(k,f)=>{const t=performance.now(),r=f();TM[k].push(performance.now()-t);return r};
SIDEC.p='#4a6288';SIDEC.e='#a04a3c';SIDEC.n='#5f7f4c';
const LK={armor:{ar:3,big:1,helm:1,shield:1},soldier:{ar:2,helm:1},cav:{ar:2,helm:1,horse:'#7c5a40'},merc:{ar:2,helm:1,shield:1}},WP={sword:1,lance:1,axe:1,bow:1,staff:1};
const look=(u,w)=>{const side=SIDEC[u.side],wt=w&&D.items[w]?D.items[w].t:null,wp=wt?(WP[wt]?wt:'tome'):undefined;if(CAST[u.id]&&K2[u.id]){const k=K2[u.id];return{o:person(u.id),k:{...k,side,wp:wp||k.wp,mount:u.mt?k.mount:0}}}const f=FOE[D.classes[u.cls].look],L=LK[D.classes[u.cls].look]||(f&&RIG.has(f)?{ar:1}:0);return L?{o:person('yuris'),k:{...L,main:side,side,cape:L.horse?F2.dk(side,.35):0,wp:wp||'lance',mount:L.horse&&u.mt?'horse':0}}:null};
portrait=(id,m)=>CAST[id]?F[id]||(F[id]=tm('f',()=>shrink(face200(id),288,288))):once(P0(id,m),.6,.1);
/* 切り分けた絵の名前。人物はそのまま、敵は兵種で決める */
const FOE={soldier:'soldier',bandit:'bandit',fighter:'bandit',archer:'archer',merc:'merc',myrm:'merc',cav:'cav',gcav:'cav',armor:'armor',mage:'mage',dark:'dark',wyvern:'wyvern'},rigId=u=>u.id&&CAST[u.id]?u.id:FOE[D.classes[u.cls].look],rigOf=u=>{const r=rigId(u);return RIG.has(r)&&!!RIG[r].mount===!!u.mt};
RIG.of=rigId;
mapSprite=(u,fr)=>{const l=look(u);if(!l)return M0(u,fr);const k=[u.id||u.cls,u.side,!!u.mt,l.k.wp,fr%2].join();return M[k]||(M[k]=tm('m',()=>{const s=mc(320,352),x=s.getContext('2d');if(rigOf(u)){const R=RIG[rigId(u)];x.beginPath();x.ellipse(160,326,R.mount?112:84,22,0,0,7);x.globalAlpha=.55;x.fillStyle=l.k.side;x.fill();x.globalAlpha=1;x.lineWidth=7;x.strokeStyle=F2.lt(l.k.side,.35);x.stroke();const p=((R.mount&&RIDE[l.k.wp])||MOVE[l.k.wp]||MOVE.none).i;RIG.chip(s,rigId(u),{...p,...(l.k.wp==='sword'&&!R.mount?RIG.sty[rigId(u)]:{}),cr:p.cr||0,...(fr%2?{lean:(p.lean||0)+1.2}:{}),cape:fr%2?2:0})}else FIG.map(s,l.o,l.k,fr%2);return shrink(s,80,88)}))};
battleSprite=(u,ps,w)=>{const l=look(u,w);if(!l)return B0(u,ps,w);return tm('b',()=>{const c=mc(512,384);if(rigOf(u)){c.half=1;const r=rigId(u);return RIG.draw(c,r,ps,{cx:208,gy:345,s:RIG[r].mount?.31:.285})}FIG.draw(c,l.o,{...l.k,cx:52/128,gy:86/96,flat:1,wash:1},ps,4);c.half=1;return c})};
/* 戦闘用。c に描いて、足元の位置を返す（k 体の大きさ） */
artBattle=(c,u,ps,w,k)=>tm('b',()=>{const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);c.tip=null;const l=look(u,w),A={x:270,y:500};if(ps.key){RIG.key(c,rigId(u)+'-'+ps.key.n,{...ps.key,t:ps.t},{cx:A.x,gy:A.y,s:.31*k})}else if(rigOf(u)){const r=rigId(u),m=RIG[r].mount;RIG.draw(c,r,ps,{cx:A.x,gy:A.y,s:(m?.31:.285)*k})}else if(l)FIG.draw(c,l.o,{...l.k,cx:A.x/c.width,gy:A.y/c.height,flat:1,wash:1},ps,4*k);else{x.imageSmoothingEnabled=false;x.drawImage(B0(u,ps,w),A.x-52*4*k,A.y-BG*4*k,512*k,384*k)}return A});
/* 地図では近い敵のほうを向く（歩いている間は進む方向のまま）。本体は味方が右・敵が左向きの前提なので、違うときだけ裏返す */
const DU=drawUnit,MS=mapSprite,MM=new WeakMap(),mir=c=>{let m=MM.get(c);if(!m){m=mc(c.width,c.height);const g=m.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);MM.set(c,m)}return m};let onMap=0;
const away=u=>{const o=V.off.get(u.uid);if(o&&o.face!==undefined||u.tag==='cart')return 0;const en=u.side==='e';let b=null,d=99;for(const v of S.units){if(!v.on||(v.side==='e')===en)continue;const q=Math.abs(v.x-u.x)+Math.abs(v.y-u.y);if(q<d){d=q;b=v}}return b&&b.x!==u.x&&(b.x<u.x)!==en};
mapSprite=(u,f)=>{const c=MS(u,f);return onMap&&away(u)?mir(c):c};drawUnit=(...a)=>{onMap=1;try{return DU(...a)}finally{onMap=0}};
paintRows=r=>r.querySelectorAll('canvas[data-c]').forEach(c=>{c.width=80;c.height=88;c.getContext('2d').drawImage(mapSprite(U(+c.dataset.c),0),0,0,80,88)});
const cv=$('bcv');cv.width=1280;cv.height=720;const st=bc.setTransform.bind(bc),di=bc.drawImage.bind(bc);bc.setTransform=(a,b,c,d,e,f)=>st(a*4,b,c,d*4,e*4,f*4);bc.drawImage=(im,x,y,w,h)=>im.half?di(im,x,y,im.width/4,im.height/4):w===undefined?di(im,x,y):di(im,x,y,w,h);
for(const c of document.querySelectorAll('#talk>canvas')){c.width=c.height=288}
paintUnit=(el,u)=>{const f=faceOf(u);if(f){el.width=el.height=288;drawTo(el,f)}else{el.width=el.height=88;const g=el.getContext('2d');g.drawImage(mapSprite(u,0),4,0,80,88)}};
})();
