/* 地図の地形を、会話の背景と同じ「褐色の細い線と淡い水彩」で描く。1マス32の座標で描き、LAND.Z 倍の細かさで残す。
 * LAND.ch に入れた章だけに使う（ほかの章は js/art.js の地形のまま） */
const LAND={Z:3,ch:[]};
(()=>{const T=32,Z=LAND.Z;
let INK='#6a5038';
/* ink 線の色、lw 線の太さ、la 線の濃さ、k 陰影の強さ、so 影の濃さ、bs・bm 建物の彩度と明るさ、pn 紙の目 */
const PALS2={
 A:{ink:'#432d1f',lw:1.2,la:1.12,k:1.45,so:1.45,bs:1.3,bm:.86,pn:.6,g:'#87914f',d:'#697941',l:'#9ea45f',tuft:'#4f632e',road:'#bf966a',roadD:'#977250',roadL:'#d0ab7f',edge:'#62452c',leaf:['#5e783c','#516e39','#6f8743'],fir:['#406044','#38573f'],rock:'#a19281',rockD:'#73665a',rockL:'#c3b5a1',wat:'#5b909f',watD:'#437687',watL:'#84aeb0',under:'#6a7c44'},
 B:{ink:'#40291c',lw:1.2,la:1.12,k:1.4,so:1.4,bs:1.2,bm:.82,pn:.8,g:'#a08e59',d:'#847648',l:'#b6a36c',tuft:'#62552d',road:'#b88c62',roadD:'#8d694a',roadL:'#caa277',edge:'#5b3e29',leaf:['#74733a','#83773b','#91703a'],fir:['#4c5c3e','#434f38'],rock:'#998472',rockD:'#6b5a4e',rockL:'#bda891',wat:'#5d828a',watD:'#466a75',watL:'#80a09d',under:'#7a7042'},
 C:{ink:'#3a261b',lw:1.45,la:1.2,k:1.7,so:1.7,bs:1.3,bm:.84,pn:.7,g:'#a19d66',d:'#858752',l:'#b5ae77',tuft:'#6a6f3c',road:'#c6a27a',roadD:'#9f7b58',roadL:'#d6b68e',edge:'#5f422c',leaf:['#54703a','#486637','#637d40'],fir:['#375743','#30503d'],rock:'#97877a',rockD:'#63574f',rockL:'#c0b1a0',wat:'#55889a',watD:'#3c6b80',watL:'#82aab1',under:'#7f8a50'},
 field:{ink:'#6a5038',lw:1,la:1,k:1,so:1,bs:1,bm:1,pn:1,g:'#bab588',d:'#a2a474',l:'#cec89c',tuft:'#7f8650',road:'#cfb596',roadD:'#b59a79',roadL:'#dcc7aa',edge:'#8d7354',leaf:['#8d9a62','#7d8d5c','#9da56c'],fir:['#697a5c','#5f7156'],rock:'#b9ad9d',rockD:'#93877b',rockL:'#cfc5b5',wat:'#9cb5b4',watD:'#84a1a5',watL:'#c9d6d0',under:'#939a6c'}};
const rng=(a,b,c=0)=>{let s=(Math.imul(a+11,73856093)^Math.imul(b+7,19349663)^Math.imul(c+3,83492791))>>>0;return()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const noise=(x,y,s)=>vnoise(x+640,y+640,s)-.5;
/* 値の境目をたどって、なめらかな輪郭にする。f>0 が内側 */
function contour(f,W,H,st=4,pad=8){const nx=Math.ceil((W+pad*2)/st)+1,ny=Math.ceil((H+pad*2)/st)+1,v=new Float32Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)v[j*nx+i]=i&&j&&i<nx-1&&j<ny-1?f(i*st-pad,j*st-pad):-1;
 const nxt=new Map(),pt=new Map(),e=(i,j,k)=>{const id=(j*nx+i)*2+k;if(!pt.has(id)){const a=v[j*nx+i],b=k?v[(j+1)*nx+i]:v[j*nx+i+1],t=a/(a-b);pt.set(id,[(i+(k?0:t))*st-pad,(j+(k?t:0))*st-pad])}return id};
 const C={1:'LT',2:'TR',3:'LR',4:'RB',5:'LTRB',6:'TB',7:'LB',8:'BL',9:'BT',10:'TRBL',11:'BR',12:'RL',13:'RT',14:'TL'};
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const q=(v[j*nx+i]>0?1:0)|(v[j*nx+i+1]>0?2:0)|(v[(j+1)*nx+i+1]>0?4:0)|(v[(j+1)*nx+i]>0?8:0),c=C[q];if(!c)continue;const E={T:()=>e(i,j,0),B:()=>e(i,j+1,0),L:()=>e(i,j,1),R:()=>e(i+1,j,1)};for(let k=0;k<c.length;k+=2)nxt.set(E[c[k]](),E[c[k+1]]())}
 const p=new Path2D;for(const s of[...nxt.keys()]){if(!nxt.has(s))continue;const L=[];let q=s;while(nxt.has(q)){L.push(pt.get(q));const n=nxt.get(q);nxt.delete(q);q=n}if(L.length>3)smooth(p,L)}return p}
function smooth(p,L){const n=L.length,m=i=>[(L[i%n][0]+L[(i+1)%n][0])/2,(L[i%n][1]+L[(i+1)%n][1])/2],s=m(0);p.moveTo(...s);for(let i=1;i<=n;i++)p.quadraticCurveTo(...L[i%n],...m(i));p.closePath();return p}
const poly=(L,open)=>{const p=new Path2D;L.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));if(!open)p.closePath();return p};
const mixa=(c,a)=>{const[r,g,b]=hx(c);return`rgba(${r},${g},${b},${a})`};

/* prop を渡すと、地図ではなく仕掛け一つ（32x40）を描く */
const SH=new Set(['#4c5230','#54532f','#5c5a3c','#5a5a36']);
function draw2(map,P,prop){INK=P.ink;const sx=(c,f)=>sh(c,Math.max(-.6,Math.min(.6,f*P.k))),bc=c=>{const[r,g,b]=hx(c),y=r*.3+g*.59+b*.11,f=v=>Math.max(0,Math.min(255,(y+(v-y)*P.bs)*P.bm))|0;return'#'+[r,g,b].map(v=>f(v).toString(16).padStart(2,'0')).join('')};
const H=map.length,Wd=map[0].length,W=Wd*T,Ht=prop?40:H*T,c=mk(W*Z,Ht*Z);let g=c.getContext('2d');g.scale(Z,Z);g.lineJoin=g.lineCap='round';
 const at=(x,y)=>map[Math.max(0,Math.min(H-1,y))][Math.max(0,Math.min(Wd-1,x))],raw=(x,y)=>x<0||y<0||x>=Wd||y>=H?'':map[y][x];
 const fill=(p,s)=>{g.fillStyle=s;g.fill(p)},line=(p,w=.6,a=.75,s=INK)=>{g.strokeStyle=mixa(s,Math.min(1,a*P.la));g.lineWidth=w*P.lw;g.stroke(p)};
 const soft=(x,y,rx,ry,s,a)=>{if(SH.has(s)){a=Math.min(.95,a*P.so);s='#33351c';x+=rx*.1*(P.so-1)}g.save();g.translate(x,y);g.scale(1,ry/rx);const q=g.createRadialGradient(0,0,0,0,0,rx);q.addColorStop(0,mixa(s,a));q.addColorStop(.55,mixa(s,a*.6));q.addColorStop(1,mixa(s,0));g.fillStyle=q;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore()};
 const inside=(p,f)=>{g.save();g.clip(p);f();g.restore()};
 /* 同じ種類のマスを、角の丸い一つの広がりにする */
 const ker=d=>{d=Math.abs(d);return d<.5?.75-d*d:d<1.5?(1.5-d)*(1.5-d)/2:0};
 const area=(ks,wob=.3,grow=0)=>contour((x,y)=>{const u=x/T-.5,v=y/T-.5,X=Math.round(u),Y=Math.round(v);let s=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(ks.includes(at(X+a,Y+b)))s+=ker(u-X-a)*ker(v-Y-b);/* マスの真ん中は、必ず元の種類になるようにする */const o=Math.max(0,1-Math.hypot(u-X,v-Y)/.42)*.3;return s-.5+grow+(ks.includes(at(X,Y))?o:-o)+(noise(x,y,10)+noise(x,y,24))*wob},W,Ht);
 const tuft=(x,y,r,s=1,a=.6)=>{g.strokeStyle=mixa(P.tuft,a);g.lineWidth=.55*P.lw;g.beginPath();const n=3+r()*3|0;for(let i=0;i<n;i++){const u=(i-(n-1)/2)*1.15*s,h=(2+r()*2)*s;g.moveTo(x+u,y);g.quadraticCurveTo(x+u*1.1,y-h*.6,x+u*1.7,y-h)}g.stroke()};
 /* 岩：角ばった輪郭、右下に影の面 */
 const stone=(x,y,w,h,r)=>{const L=[[-.5,.0],[-.46,-.45],[-.2,-.92],[.12,-1],[.4,-.62],[.52,-.1],[.36,.08],[-.3,.1]].map(([a,b])=>[x+(a+(r()-.5)*.1)*w,y+(b+(r()-.5)*.1)*h]),p=poly(L),k=[x+(.02+r()*.1)*w,y-(.5+r()*.12)*h];
  soft(x+w*.08,y+h*.06,w*.75,h*.34,'#5c5a3c',.4);fill(p,P.rock);fill(poly([L[3],L[4],L[5],L[6],[x+w*.05,y+h*.08],k]),P.rockD);fill(poly([L[1],L[2],L[3],k]),P.rockL);
  line(poly([L[3],k,[x+w*.05,y+h*.06]],1),.4,.4);line(poly([L[1],k],1),.35,.3);line(p,.6,.78)};
 /* ふちが葉の形にふくらんだ輪郭 */
 const leafy=(x,y,rx,ry,n,r)=>{const p=new Path2D,A=[];for(let i=0;i<n;i++){const a=(i+(r()-.5)*.35)/n*6.283,k=.92+r()*.14;A.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k,a])}p.moveTo(A[0][0],A[0][1]);for(let i=0;i<n;i++){const q=A[i],s=A[(i+1)%n],mx=(q[0]+s[0])/2-x,my=(q[1]+s[1])/2-y;p.quadraticCurveTo(x+mx*1.42,y+my*1.42,s[0],s[1])}p.closePath();return p};
 const tree=(x,y,s,r)=>{const col=P.leaf[r()*P.leaf.length|0],rx=s*(.92+r()*.18),ry=s*(.86+r()*.14),cy=y-s*1.28;soft(x+1.5,y,s*1.15,s*.42,'#4c5230',.5);
  const tr=poly([[x-1.1,cy],[x-1.4,y],[x+1.6,y],[x+1.1,cy]]);fill(tr,bc('#8a6d50'));line(tr,.5,.7);const p=leafy(x,cy,rx,ry,10,r);fill(p,col);
  inside(p,()=>{fill(leafy(x+rx*.42,cy+ry*.5,rx*.95,ry*.75,9,r),sx(col,-.17));fill(leafy(x-rx*.32,cy-ry*.4,rx*.52,ry*.42,7,r),sx(col,.17));fill(leafy(x+rx*.3,cy-ry*.05,rx*.34,ry*.28,6,r),sx(col,.08));
   g.strokeStyle=mixa(INK,.36);g.lineWidth=.42*P.lw;g.beginPath();for(let i=0;i<8;i++){const a=r()*6.28,d=Math.sqrt(r())*.8,u=x+Math.cos(a)*rx*d,v=cy+Math.sin(a)*ry*d,w=1+r()*1.1;g.moveTo(u-w,v);g.quadraticCurveTo(u-w*.4,v+w,u,v+.1);g.quadraticCurveTo(u+w*.5,v+w,u+w,v-.1)}g.stroke()});line(p,.62,.78)};
 const fir=(x,y,s,r)=>{const col=P.fir[r()*P.fir.length|0],h=s*2.7,w=s*.86;soft(x+1.2,y,s,s*.34,'#4c5230',.5);const t=poly([[x-.8,y-2],[x-.9,y],[x+1,y],[x+.8,y-2]]);fill(t,bc('#80664c'));line(t,.45,.7);
  const L=[[x,y-h]],R=[],N=5;for(let i=1;i<=N;i++){const yy=y-h+(h-1.6)*i/N,ww=w*(i/N)*(.92+r()*.16);R.push([x+ww,yy],[x+ww*.52,yy-.5]);L.unshift([x-ww*.52,yy-.5],[x-ww,yy])}R.pop();L.shift();const p=poly([...L,...R]);fill(p,col);
  inside(p,()=>{fill(poly([[x,y-h],[x+w*1.2,y],[x+w*.12,y]]),sx(col,-.18));g.strokeStyle=mixa(sx(col,.3),.5);g.lineWidth=.45;g.beginPath();for(let i=1;i<N;i++){const yy=y-h+h*i/N;for(let k=0;k<3;k++){const u=x-w*(i/N)*(.15+r()*.6);g.moveTo(u,yy-1.6);g.lineTo(u-1.1,yy+.4)}}g.stroke();g.strokeStyle=mixa(INK,.4);g.lineWidth=.4*P.lw;g.beginPath();for(let i=1;i<N;i++){const yy=y-h+(h-1.6)*i/N,ww=w*i/N;g.moveTo(x-ww*.5,yy-.4);g.quadraticCurveTo(x,yy+1.2,x+ww*.5,yy-.4)}g.stroke()});line(p,.58,.78)};
 /* 岩山：稜線と、光の面・影の面・岩肌の線。裾は草にとける */
 const tc=mk(96*Z,72*Z),tg=tc.getContext('2d');
 const crag=(x,y,w,h,r)=>{const mg=g;tg.setTransform(1,0,0,1,0,0);tg.clearRect(0,0,tc.width,tc.height);tg.setTransform(Z,0,0,Z,(48-x)*Z,(62-y)*Z);tg.lineJoin=tg.lineCap='round';g=tg;
  const px=x+(r()-.5)*w*.34,py=y-h,j=()=>(r()-.5)*3.4,A=[[x-w*.52,y+3],[x-w*.44,y-h*.2+j()],[x-w*.31,y-h*.38+j()],[x-w*.25,y-h*.6+j()],[px-w*(.08+r()*.05),py+h*.1],[px,py]],B=[[px+w*(.07+r()*.08),py+h*.06],[px+w*.17,py+h*.26+j()],[x+w*.3,y-h*.5+j()],[x+w*.38,y-h*.24+j()],[x+w*.52,y+3]],p=poly([...A,...B]);
  const sp=[[px,py],[px+w*.04,py+h*.22],[px-w*.05,py+h*.44],[px+w*.08,py+h*.68],[px,y+3]],hue=(r()-.5)*.08,C=sx(P.rock,hue),D=sx(P.rockD,hue);
  fill(p,C);inside(p,()=>{fill(poly([...sp,[x+w*.7,y+3],...B.slice().reverse()]),D);fill(poly([A[5],A[4],A[3],[px-w*.12,py+h*.4],[px-w*.02,py+h*.22]]),P.rockL);fill(poly([A[2],A[1],[x-w*.3,y-h*.1],[x-w*.2,y-h*.3]]),sx(C,.09));fill(poly([[px+w*.12,py+h*.4],[x+w*.3,y-h*.44],[x+w*.26,y-h*.14],[px+w*.14,y-h*.2]]),sx(D,.1));
   /* 中腹の草 */for(let i=0;i<3;i++){const u=x+(r()-.5)*w*.8,v=y-h*(.12+r()*.2);soft(u,v,5+r()*4,2.4,P.under,.75)}
   g.strokeStyle=mixa(INK,.3);g.lineWidth=.4*P.lw;g.beginPath();for(let i=0;i<10;i++){const u=px+w*(.05+r()*.36),v=py+h*(.22+r()*.6);g.moveTo(u,v);g.lineTo(u-1.6-r(),v+3.2+r()*2.4)}for(let i=0;i<5;i++){const u=px-w*(.08+r()*.3),v=py+h*(.38+r()*.45);g.moveTo(u,v);g.lineTo(u-1.2,v+2.8)}g.stroke()});
  line(poly(sp.slice(0,4),1),.45,.45);line(poly([...A,...B],1),.66,.78);
  g.globalCompositeOperation='destination-out';const q=g.createLinearGradient(0,y-h*.26,0,y+2);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(x-60,y-h*.26,120,h*.26+14);g.globalCompositeOperation='source-over';g=mg;g.drawImage(tc,x-48,y-62,96,72)};
 /* 丘：低い草の盛り上がり。越えられるので、岩山より低く丸く */
 const mound=(x,y,w,h,k,r)=>{const t=x+k*w*.3,o=new Path2D;const top=q=>{q.moveTo(x-w,y);q.bezierCurveTo(x-w*.72,y-h*.12,t-w*.62,y-h*.98,t,y-h);q.bezierCurveTo(t+w*.42,y-h*1.01,x+w*.7,y-h*.16,x+w,y)};top(o);const p=new Path2D;top(p);p.quadraticCurveTo(x,y+2.2,x-w,y);
  fill(p,sx(P.g,-.07));inside(p,()=>{soft(t-w*.3,y-h*.72,w*.62,h*.6,P.l,1/P.k);soft(x+w*.55,y-h*.12,w*.66,h*.72,sx(P.d,-.2),.85);g.strokeStyle=mixa(INK,.34);g.lineWidth=.42*P.lw;g.beginPath();for(let i=0;i<7;i++){const u=t+w*(.12+i*.1)+r()*.8,v=y-h*(.86-i*.1);g.moveTo(u,v);g.quadraticCurveTo(u+1.6,v+h*.12,u+1.7,v+h*(.24+r()*.12))}g.stroke()});line(o,.55,.62)};
 const hill=(x,y,r)=>{const k=r()>.5?1:-1;soft(x+1,y+.6,17,4,'#5a5a36',.34);mound(x+k*6,y-5.5,9.5,8+r()*2,k*.5,r);mound(x-k*2.5,y,13.5,9.5+r()*2,-k*.7,r);stone(x+k*(7+r()*2),y+1.2,6.4+r()*2,4.6+r()*1.2,r);if(r()>.4)stone(x+k*11.5,y+1.8,3.8,2.6,r);tuft(x-k*(4+r()*4),y+1,r,.95);tuft(x-k*3,y-4-r()*3,r,.7,.5)};
 /* 家：左に切妻の正面、右に屋根の流れ */
 const house=(x,y,w,s,roof,r,o={})=>{roof=bc(roof);const gw=w*.44,wh=s*.42,wy=y-wh,ay=wy-s*.5,ax=x+gw/2,WL=bc('#ddd0b8'),ST=bc('#b7aa9a');soft(x+w*.55,y+.6,w*.72,w*.17,'#54532f',.5);
  const f=poly([[x,y],[x,wy],[ax,ay],[x+gw,wy],[x+gw,y]]),sd=poly([[x+gw,y],[x+gw,wy],[x+w,wy],[x+w,y]]);fill(f,WL);fill(sd,sx(WL,-.13));
  inside(sd,()=>{g.fillStyle=mixa(ST,.75);g.fillRect(x+gw,y-wh*.42,w,wh);g.strokeStyle=mixa(INK,.35);g.lineWidth=.35;g.beginPath();for(let i=0;i<5;i++){const u=x+gw+1+i*2.6;g.moveTo(u,y-wh*.4);g.lineTo(u+.3,y-wh*.2);g.moveTo(u+1.3,y-wh*.2);g.lineTo(u+1.2,y)}g.stroke()});
  inside(f,()=>{g.fillStyle=mixa(ST,.6);g.fillRect(x,y-wh*.36,gw,wh)});
  line(poly([[x,wy],[x+gw,wy]],1),.7,.6,bc('#7a5a3e'));line(poly([[ax,ay+1],[ax,wy]],1),.6,.5,bc('#7a5a3e'));
  const d=poly([[ax-1.35,y],[ax-1.35,y-wh*.66],[ax,y-wh*.84],[ax+1.35,y-wh*.66],[ax+1.35,y]]);fill(d,o.shut?bc('#5f4c3e'):bc('#8a6243'));line(d,.45,.75);
  const wx=x+gw+(w-gw)*.5;g.fillStyle=o.shut?'#6b5a4c':'#f0dca2';g.fillRect(wx-1.1,wy+wh*.2,2.2,wh*.34);line(poly([[wx-1.1,wy+wh*.2],[wx+1.1,wy+wh*.2],[wx+1.1,wy+wh*.54],[wx-1.1,wy+wh*.54]]),.4,.7);line(sd,.5,.7);line(f,.55,.75);
  const e=1.1,rf=poly([[ax,ay-.9],[x+w-gw*.12,ay-.9],[x+w+e,wy+.9],[x+gw+e*.7,wy+.9]]);fill(rf,roof);inside(rf,()=>{g.fillStyle=mixa(sx(roof,.2),.55);g.fillRect(x,ay-1,w+4,s*.13);g.strokeStyle=mixa(sx(roof,-.45),o.thatch?.34:.42);g.lineWidth=.4*P.lw;g.beginPath();if(o.thatch){for(let i=0;i<26;i++){const u=ax+r()*(w-gw*.3),v=ay+r()*s*.5;g.moveTo(u,v);g.lineTo(u+.9,v+2.2)}}else{for(let k=1;k<4;k++){const v=ay-.9+k*s*.14;g.moveTo(ax,v);g.lineTo(x+w+2,v)}for(let i=0;i<14;i++){const u=ax+2+r()*(w-gw*.4),v=ay-.9+(r()*4|0)*s*.14;g.moveTo(u,v);g.lineTo(u+.35,v+s*.14)}}g.stroke()});line(rf,.62,.82);
  const lf=poly([[ax,ay-.9],[ax-.2,ay+1],[x-.4,wy+1.5],[x-e,wy+.7]]),rt=poly([[ax,ay-.9],[ax,ay+1.1],[x+gw+.2,wy+1.6],[x+gw+e*.8,wy+.8]]);fill(lf,sx(roof,-.12));fill(rt,sx(roof,.12));line(lf,.5,.8);line(rt,.5,.8);
  if(o.chim){const q=x+w*.72,z=poly([[q,ay+1.6],[q,ay-2.6],[q+2.4,ay-2.6],[q+2.4,ay+1.6]]);fill(z,ST);line(z,.5,.75)}};
 const wallBlocks=(x,y,w,h,r)=>{g.strokeStyle=mixa(INK,.32);g.lineWidth=.38;g.beginPath();for(let v=y+3;v<y+h;v+=3.1){g.moveTo(x,v);g.lineTo(x+w,v+(r()-.5)*.5);for(let u=x+1.5+r()*3;u<x+w;u+=3.6+r()*2.2){g.moveTo(u,v);g.lineTo(u,v-3)}}g.stroke()};
 const tower=(x,y,w,h,r)=>{const L=[[x,y],[x,y-h],[x-.8,y-h],[x-.8,y-h-3.6]],n=3,u=(w+1.6)/(n*2-1);for(let i=0;i<n;i++){const a=x-.8+i*2*u;L.push([a,y-h-3.6],[a+u,y-h-3.6]);if(i<n-1)L.push([a+u,y-h-1.8],[a+2*u,y-h-1.8])}L.push([x+w+.8,y-h],[x+w,y-h],[x+w,y]);const p=poly(L);fill(p,bc('#bfb3a2'));inside(p,()=>{g.fillStyle=mixa(bc('#7f7266'),.5);g.fillRect(x+w*.62,y-h-4,w,h+4);wallBlocks(x-1,y-h-1,w+2,h+1,r);g.fillStyle='#5b4c40';g.fillRect(x+w*.4,y-h*.66,1.1,3)});line(poly([[x-.8,y-h],[x+w+.8,y-h]],1),.45,.6);line(p,.65,.82)};
 const gate=(x,y,r)=>{soft(x+16,y+30,18,5,'#54532f',.5);const p=poly([[x+7,y+30],[x+7,y+11],[x+25,y+11],[x+25,y+30]]);fill(p,bc('#c6baa8'));inside(p,()=>wallBlocks(x+7,y+11,18,19,r));line(p,.6,.8);const cr=[[x+7,y+11]];for(let i=0;i<5;i++)cr.push([x+7+i*4,y+8.4],[x+9+i*4,y+8.4],[x+9+i*4,y+10.4],[x+11+i*4,y+10.4]);const q=poly([...cr.slice(0,-1),[x+25,y+11]]);fill(q,bc('#c6baa8'));line(q,.5,.75);
  const a=new Path2D;a.moveTo(x+11,y+30);a.lineTo(x+11,y+21);a.quadraticCurveTo(x+16,y+13.4,x+21,y+21);a.lineTo(x+21,y+30);a.closePath();fill(a,bc('#7d5a3f'));inside(a,()=>{g.strokeStyle=mixa('#3f2c20',.6);g.lineWidth=.5;g.beginPath();for(const u of[13.5,16,18.5]){g.moveTo(x+u,y+14);g.lineTo(x+u,y+30)}g.stroke();g.fillStyle='#5a4a40';g.fillRect(x+10,y+21,12,1);g.fillRect(x+10,y+26,12,1)});line(a,.7,.85);tower(x+.8,y+30.5,7.4,23,r);tower(x+23.8,y+30.5,7.4,23,r)};
 const bridge=(x,y,v,r)=>{g.save();if(v){g.translate(x+32,y);g.rotate(Math.PI/2)}else g.translate(x,y);g.fillStyle='rgba(60,72,70,.35)';g.fillRect(-2,25,36,4.4);const p=poly([[-3,6],[35,6],[35,26],[-3,26]]);fill(p,bc('#b8987a'));inside(p,()=>{for(let i=0;i<10;i++){const u=-3+i*3.8;g.fillStyle=mixa(r()>.5?bc('#c9ab8c'):bc('#a2835f'),.55);g.fillRect(u,6,3.8,20);g.strokeStyle=mixa(INK,.6);g.lineWidth=.5;g.beginPath();g.moveTo(u,6);g.lineTo(u+(r()-.5)*.5,26);g.stroke()}});line(p,.6,.8);for(const u of[5.2,25]){const q=poly([[-4,u],[36,u],[36,u+2],[-4,u+2]]);fill(q,bc('#94734f'));line(q,.5,.8);for(const a of[-3.4,15,33]){const b=poly([[a,u-2.6],[a+2.4,u-2.6],[a+2.4,u+2.8],[a,u+2.8]]);fill(b,bc('#a58260'));line(b,.5,.8)}}g.restore()};

 if(prop){prop({g,soft,stone,tuft,line,fill,poly});return c}
 /* ---- 下地：草の色むら ---- */
 g.fillStyle=P.g;g.fillRect(0,0,W,Ht);for(let i=0;i<Wd*H*1.1;i++){const r=rng(i,5),x=r()*W,y=r()*Ht;soft(x,y,20+r()*34,12+r()*18,r()>.5?P.l:P.d,Math.min(.6,.34*P.k))}
 for(let y=0;y<H;y++)for(let x=0;x<Wd;x++){if(raw(x,y)!=='.')continue;const r=rng(x,y,1),n=noise(x*T,y*T,70)>0?5:2;for(let i=0;i<n;i++)tuft(x*T+r()*T,y*T+4+r()*28,r,.8+r()*.4,.42+r()*.2);if(r()>.8)stone(x*T+6+r()*20,y*T+8+r()*20,3+r()*2.5,2+r()*1.3,r);if(r()>.86){const u=x*T+8+r()*14,v=y*T+10+r()*14;for(let i=0;i<4;i++){const a=u+r()*7,b=v+r()*5;g.fillStyle='#f3ead0';g.beginPath();g.arc(a,b,.85,0,7);g.fill();g.fillStyle='#c9a04c';g.fillRect(a-.25,b-.25,.5,.5)}}}
 /* 森と山の足もとは、少し濃い草にして、広がりがひと目で分かるようにする */
 const fo=area('f',.3,.13);fill(fo,mixa(P.under,.62));const mo=area('mc',.3,.08);fill(mo,mixa(P.under,.5));
 /* ---- 道 ---- */
 const RD=',=VvHSGFEw',rd=(x,y)=>x<0||y<0||x>=Wd||y>=H?false:RD.includes(map[y][x]);
 const road=k=>contour((x,y)=>{let best=99;const X=Math.floor(x/T),Y=Math.floor(y/T);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const cx=X+a,cy=Y+b;if(raw(cx,cy)!==',')continue;const u=x-cx*T-16,v=y-cy*T-16;let d=Math.hypot(u,v);const cn=DIRS.filter(([i,j])=>rd(cx+i,cy+j)||(raw(cx+i,cy+j)===''&&raw(cx-i,cy-j)===','));if(cn.length===2&&cn[0][0]*cn[1][0]+cn[0][1]*cn[1][1]===0){const i=cn[0][0]+cn[1][0],j=cn[0][1]+cn[1][1];d=Math.abs(Math.hypot(u-16*i,v-16*j)-16);if(u*i>16||v*j>16)d=99}else for(const[i,j]of DIRS)if(rd(cx+i,cy+j)||(raw(cx+i,cy+j)===''&&(raw(cx-i,cy-j)===','))){const t=Math.max(0,Math.min(raw(cx+i,cy+j)===','?16:19,u*i+v*j));d=Math.min(d,Math.hypot(u-i*t,v-j*t))}best=Math.min(best,d)}return k-best+noise(x,y,9)*5+noise(x,y,26)*4},W,Ht,4,12);
 const r0=road(10.6),r1=road(7.4);g.save();g.translate(0,.7);line(r0,2.6,.32,P.edge);g.restore();fill(r0,P.roadD);fill(r1,P.road);line(r0,.5,.5,P.edge);
 inside(r0,()=>{for(let i=0;i<Wd*H*.8;i++){const r=rng(i,8);soft(r()*W,r()*Ht,8+r()*14,3+r()*5,r()>.45?P.roadL:P.roadD,.5)}for(let y=0;y<H;y++)for(let x=0;x<Wd;x++)if(raw(x,y)===','){const r=rng(x,y,2);g.strokeStyle=mixa(P.edge,.4);g.lineWidth=.45;g.beginPath();for(let i=0;i<5;i++){const u=x*T+r()*T,v=y*T+r()*T;g.moveTo(u,v);g.quadraticCurveTo(u+2,v+.6,u+3+r()*4,v)}g.stroke();if(r()>.5)stone(x*T+7+r()*18,y*T+8+r()*16,2.4+r()*1.6,1.5+r()*.8,r)}});
 for(let y=0;y<H;y++)for(let x=0;x<Wd;x++)if(raw(x,y)===','){const r=rng(x,y,3);DIRS.forEach(([i,j])=>{if(!rd(x+i,y+j)&&raw(x+i,y+j)==='.')for(let k=0;k<2;k++)tuft(x*T+16+i*11.5+(j?(r()-.5)*24:0),y*T+17+j*10.5+(i?(r()-.5)*24:0),r,.85,.6)})}
 /* ---- 川：岸の土、浅いところ、深いところ、流れの線 ---- */
 if(map.some(q=>/[r~=w]/.test([...q].join?.('')||q))){const WK='r~=w',b0=area(WK,.17,.05),b1=area(WK,.17,-.05),b2=area(WK,.17,-.17);g.save();g.translate(0,1);line(b0,1.8,.25,P.edge);g.restore();fill(b0,P.roadD);line(b0,.5,.6,P.edge);fill(b1,P.watL);inside(b1,()=>{fill(b2,P.wat);inside(b2,()=>{for(let i=0;i<Wd*H*.7;i++){const r=rng(i,9);soft(r()*W,r()*Ht,14+r()*16,5+r()*7,r()>.5?P.watD:P.watL,.42)}});
   for(let y=0;y<H;y++)for(let x=0;x<Wd;x++)if('r~w'.includes(raw(x,y))){const r=rng(x,y,4);for(let i=0;i<5;i++){const u=x*T+3+r()*22,v=y*T+3+r()*26,w=4+r()*6;g.strokeStyle=i%2?'rgba(240,246,238,.62)':mixa('#547a85',.42);g.lineWidth=.55*P.lw;g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+w*.3,v-1,u+w*.55,v);g.quadraticCurveTo(u+w*.8,v+.9,u+w,v);g.stroke()}}});line(b1,.5,.5,'#5f7f86');
  for(let y=0;y<H;y++)for(let x=0;x<Wd;x++)if(raw(x,y)==='r'){const r=rng(x,y,5);DIRS.forEach(([i,j])=>{if(raw(x+i,y+j)!=='.')return;if(r()>.35)stone(x*T+16+i*14+(j?(r()-.5)*20:0),y*T+18+j*13+(i?(r()-.5)*20:0),3.4+r()*2.4,2.2+r()*1.2,r);tuft(x*T+16+i*16+(j?(r()-.5)*22:0),y*T+17+j*15+(i?(r()-.5)*22:0),r,1.1,.7)})}}
 /* ---- 立っているもの：奥から手前へ重ねる ---- */
 const Q=[],put=(y,f)=>Q.push([y,f]);
 for(let y=0;y<H;y++)for(let x=0;x<Wd;x++){const ch=map[y][x],X=x*T,Y=y*T,r=rng(x,y,6);
  if(ch==='=')put(Y-999,()=>bridge(X,Y,'r~'.includes(raw(x-1,y)||'.')&&'r~'.includes(raw(x+1,y)||'.'),r));
  else if(ch==='m'||ch==='c'){const big=r();if(raw(x+1,y)===ch&&r()>.5)put(Y+24,()=>crag(X+32,Y+29,46+r()*8,33+r()*7,rng(x,y,16)));else put(Y+20,()=>crag(X+(r()>.5?6:26),Y+23,20+r()*6,15+r()*6,r));put(Y+31,()=>{crag(X+16+(r()-.5)*7,Y+32,34+r()*7,25+big*9,r);if(r()>.45)stone(X+5+r()*20,Y+32,6+r()*3,4+r()*1.5,r);tuft(X+4+r()*24,Y+32,r,1,.6)})}
  else if(ch==='h')put(Y+27,()=>hill(X+16,Y+26,r));
  else if(ch==='f'){const fi=noise(X,Y,90)+(raw(x,y-1)==='m'||raw(x-1,y)==='m'||raw(x+1,y)==='m'?.2:0)>.12;for(const[a,b,s]of[[8,15,7.2],[23,14,7],[15,23,7.8],[26,27,7],[6,29,7]]){const u=X+a+(r()-.5)*4,v=Y+b+(r()-.5)*2.4,z=s*(.9+r()*.2),k=r()<(fi?.8:.16);put(v,()=>k?fir(u,v,z*.92,rng(u*9|0,v*9|0)):tree(u,v,z*.86,rng(u*9|0,v*9|0)))}}
  else if(ch==='V')put(Y+28,()=>{house(X+14,Y+17,16,14,'#be8b76',r);house(X+1.5,Y+20,14.5,13.5,'#c4957e',r);house(X+8,Y+30,20,17,'#b98370',r,{chim:1});tree(X+4.5,Y+30.5,4,r)});
  else if(ch==='H')put(Y+28,()=>{house(X+5.5,Y+28,21,19,'#cdb07a',r,{thatch:1});stone(X+4,Y+29.5,4.6,3,r);tuft(X+28,Y+29.5,r,1)});
  else if(ch==='G')put(Y+31,()=>gate(X,Y,r))}
 Q.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
 /* ---- 紙の目と、外側へ向かうわずかな色の沈み ---- */
 const n=mk(256,256),q=n.getContext('2d'),im=q.createImageData(256,256),r=rng(3,3);for(let i=0;i<65536;i++){const v=r();im.data.set(v>.5?[255,246,226,(v-.5)*46*P.pn]:[92,70,48,(.5-v)*40*P.pn],i*4)}q.putImageData(im,0,0);g.setTransform(1,0,0,1,0,0);g.fillStyle=g.createPattern(n,'repeat');g.fillRect(0,0,c.width,c.height);c.z=Z;return c}

/* 仕掛けの絵。ここにないものは元の絵を使う */
LAND.style='field';LAND.draw=(map,pal)=>draw2(map,PALS2[LAND.style]);LAND.has=()=>S&&LAND.ch.includes(S.ch);
const D1=drawMap,R1=propSprite,PR={};
const PROP={rocks:(k,d)=>{const r=rng(4,4);if(d){for(const[x,y,w]of[[8,36,6],[23,37,5],[16,33,4]])k.stone(x,y,w,w*.6,r);k.tuft(13,37,r);return}k.soft(16,36,17,5,'#54532f',.5);for(const[x,y,w,h]of[[16,21,14,10],[9,28,14,11],[23,28,14,11],[16,34,15,11],[6,36,10,8],[26,36,10,8]])k.stone(x,y,w,h,r)}};
propSprite=(k,d)=>{if(!LAND.has()||!PROP[k])return R1(k,d);const id=LAND.style+k+(d?1:0);return PR[id]||(PR[id]=draw2(['.'],PALS2[LAND.style],q=>PROP[k](q,d)))};
drawMap=(...a)=>LAND.has()?LAND.draw(...a):D1(...a)})();
