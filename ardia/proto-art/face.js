/* 試作：斜め向きの顔を、曲線と塗り重ねで描く（200x200の座標） */
const F2={};(()=>{
const mixh=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const dk=(c,t)=>mixh(c,'#1a1030',t),lt=(c,t)=>mixh(c,'#fff6e0',t);
// なめらかな線。3つ目が1の点は角
function path(P,closed=true){const q=new Path2D(),n=P.length,g=i=>closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))];q.moveTo(P[0][0],P[0][1]);for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),k=.18;const c1=b[2]?b:[b[0]+(c[0]-a[0])*k,b[1]+(c[1]-a[1])*k],c2=c[2]?c:[c[0]-(d[0]-b[0])*k,c[1]-(d[1]-b[1])*k];q.bezierCurveTo(c1[0],c1[1],c2[0],c2[1],c[0],c[1])}if(closed)q.closePath();return q}
F2.kit=x=>F2.draw(null,{hair:'#888888',kit:x});
F2.draw=function(cv,o){const x=o.kit||cv.getContext('2d');if(!o.kit){const K=cv.width/200;x.save();x.scale(K,K)}x.lineJoin=x.lineCap='round';
const fill=(P,c,l,w=1.3)=>{const q=P instanceof Path2D?P:path(P);x.fillStyle=c;x.fill(q);if(l){x.strokeStyle=l;x.lineWidth=w;x.stroke(q)}return q};
const clip=(q,f)=>{x.save();x.clip(q);f();x.restore()};
const grad=(x0,y0,x1,y1,...s)=>{const g=x.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>g.addColorStop(i/(s.length-1),c));return g};
// 入り抜きのある線
const ink=(P,w,c)=>{const S=[];const n=P.length;for(let i=0;i<n-1;i++){const g=j=>P[Math.max(0,Math.min(n-1,j))],a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);for(let t=0;t<1;t+=.1){const f=(p,q,r,s)=>.5*((2*q)+(-p+r)*t+(2*p-5*q+4*r-s)*t*t+(-p+3*q-3*r+s)*t*t*t);S.push([f(a[0],b[0],d[0],e[0]),f(a[1],b[1],d[1],e[1])])}}S.push(P[n-1]);const L=[],R=[];S.forEach((p,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,h=w/2*Math.pow(Math.sin(Math.PI*(i+.6)/(S.length+.2)),.6);L.push([p[0]-dy/l*h,p[1]+dx/l*h]);R.unshift([p[0]+dy/l*h,p[1]-dx/l*h])});const q=new Path2D();[...L,...R].forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();x.fillStyle=c;x.fill(q)};
const sk=o.skin||'#f6d3b0',skS=o.skinS||'#dc9f82',skD=mixh(skS,'#7a3048',.35),lineS=mixh(skS,'#4a1c2c',.7);
const H=o.hair,HS=dk(H,.36),HD=dk(H,.66),HL=lt(H,.42);
// 毛束：根元の幅(a,b)から先端tへ。反りcで曲げる
const lock=(a,b,t,c=0,c2=c)=>{const m=(p,k)=>{const dx=t[0]-p[0],dy=t[1]-p[1];return[p[0]+dx*.55-dy*k,p[1]+dy*.55+dx*k]};const A=m(a,c),B=m(b,c2);const q=new Path2D();q.moveTo(...a);q.quadraticCurveTo(...A,...t);q.quadraticCurveTo(...B,...b);q.closePath();x.fillStyle=grad(a[0],a[1],t[0],t[1],H,mixh(H,HL,.12),mixh(H,HS,.35));x.fill(q);
 clip(q,()=>{const mid=[(a[0]*.62+b[0]*.38),(a[1]*.62+b[1]*.38)],M=m(mid,(c+c2)/2);const s=new Path2D();s.moveTo(...mid);s.quadraticCurveTo(...M,...t);s.quadraticCurveTo(...B,...b);s.closePath();x.fillStyle=HS;x.globalAlpha=.75;x.fill(s);x.globalAlpha=1});
 x.strokeStyle=HD;x.lineWidth=1;const e=new Path2D();e.moveTo(...a);e.quadraticCurveTo(...A,...t);e.quadraticCurveTo(...B,...b);x.stroke(e)};
// 髪のつや：弧に沿って長短のある光の束を並べる
const sheen=(P,h,al=.8)=>{x.save();x.globalAlpha=al;const q=new Path2D(),N=P.length*4;const at=t=>{const i=Math.min(P.length-2,Math.floor(t*(P.length-1))),u=t*(P.length-1)-i;return[P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u]};const up=[],dn=[];for(let i=0;i<=N;i++){const[a,b]=at(i/N),e=Math.sin(Math.PI*i/N);up.push([a,b-(i%2?h*.55:h*.12)*e]);dn.unshift([a,b+(i%2?h*.25:h*(i%4?1:.65))*e])}[...up,...dn].forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();x.fillStyle=HL;x.fill(q);x.restore()};
const T={sheen,x,fill,clip,grad,ink,lock,path,mixh,dk,lt,H,HS,HD,HL,sk,skS,skD,lineS};
if(o.kit)return T;
if(o.back)o.back(T);
/* 首 */
if(!o.headOnly){
const nk=o.neck||0;const neck=fill([[78-nk,112,1],[74-nk,140],[66-nk,158,1],[128+nk,158,1],[116+nk,142],[115+nk,126,1]],sk,lineS);
clip(neck,()=>{fill([[70-nk,108,1],[118+nk,120,1],[120+nk,136],[108,146],[92,146],[78-nk,134,1]],skS);ink([[84-nk,136],[92,146],[101,156]],1.3,skD)});
if(o.body)o.body(T);
}
/* 耳 */
const ear=fill([[70,84],[62,82],[59,90],[62,100],[69,105],[74,100]],sk,lineS,1.2);clip(ear,()=>fill([[69,88],[65,87],[63,92],[66,99],[71,101]],skS));
/* 輪郭 */
const j=o.jaw||0,ch=o.chin||0;
const face=path([[70,62],[84,42],[112,38],[132,50],[137,70],[136,80],[134.5,88],[136.5,99],[132+j*.5,114],[124+j*.8,127+ch*.6],[115+j*.6,136+ch],[107-j*.3,136.5+ch],[93-j,129+ch*.8],[78-j*1.1,115+ch*.4],[71-j*.6,100],[68,82]]);fill(face,sk);
clip(face,()=>{ // 影と血色
 fill([[60,60,1],[74,70],[77,88],[78-j,104],[88-j,121],[106,133+ch],[112,142+ch,1],[60,142,1]],mixh(sk,skS,.72));
 const u=o.sh||0;fill([[62,40+u,1],[140,40+u,1],[140,68+u,1],[131,74+u],[122,70+u],[112,78+u],[101,72+u],[92,80+u],[82,74+u],[74,90,1],[62,90,1]],skS);
 for(const[a,b,r]of[[86,107,11],[127,107,8]]){const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,`rgba(232,110,96,${o.blush??.34})`);g.addColorStop(1,'rgba(232,110,96,0)');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}
 if(o.faceMark)o.faceMark(T)});
x.strokeStyle=lineS;x.lineWidth=1.5;x.stroke(path([[136,72],[134.5,88],[136.5,99],[132+j*.5,114],[124+j*.8,127+ch*.6],[115+j*.6,136+ch],[107-j*.3,136.5+ch],[93-j,129+ch*.8],[78-j*1.1,115+ch*.4],[72-j*.6,102]],false));
/* 目 */
const e=o.eye,eh=e.h||9,iy=91+(e.y||0),tl=e.tilt||0;
for(const[c,w,far]of[[91,e.w||10.5,0],[122.5,(e.w||10.5)*.76,1]]){const L=c-w,R=c+w,oL=far?-tl*.4:-tl,oR=far?-tl:tl*.3; // 外側が上がるとtl>0
 const lid=far?[[L,iy-1],[c-w*.45,iy-eh*.62],[c+w*.2,iy-eh*.7],[R,iy-eh*.05-tl]]:[[L,iy-eh*.02-tl],[c-w*.35,iy-eh*.62-tl*.4],[c+w*.35,iy-eh*.68],[R,iy-.5]];
 const wh=path([...lid,[c+w*.55,iy+eh*.42],[c-w*.1,iy+eh*.5],[c-w*.65,iy+eh*.36]]);x.fillStyle='#fffaf4';x.fill(wh);
 clip(wh,()=>{const ix=c+(far?.2:1),iw=(e.iw||6.4)*(far?.84:1),ih=eh*.74;x.save();x.translate(ix,iy-.6);x.scale(iw,ih);x.beginPath();x.arc(0,0,1,0,7);x.restore();x.fillStyle=grad(0,iy-ih,0,iy+ih,dk(e.c,.62),e.c,lt(e.c,.5));x.fill();x.strokeStyle=dk(e.c,.7);x.lineWidth=1.1;x.stroke();
  x.fillStyle=dk(e.c,.85);x.beginPath();x.ellipse(ix,iy-.8,iw*.38,ih*.46,0,0,7);x.fill();
  x.fillStyle='rgba(60,30,60,.30)';x.fillRect(L-3,iy-eh,2*w+6,eh*.52);
  x.fillStyle='#fff';x.beginPath();x.ellipse(ix-iw*.36,iy-ih*.42,iw*.3,ih*.24,-.3,0,7);x.fill();x.beginPath();x.arc(ix+iw*.4,iy+ih*.42,iw*.14,0,7);x.fill()});
 const la=e.lash||'#2a1626';if(o.shut){fill([[L-2,iy-eh],[R+2,iy-eh],[R+2,iy+eh*.7],[L-2,iy+eh*.7]],mixh(sk,skS,far?0:.12));ink([[L-1,iy+(o.shut>0?3:-1)],[c,iy+(o.shut>0?-2:3.4)],[R+1,iy+(o.shut>0?3:-1)]],3.4,la)}else ink(far?[[L-.5,iy],...lid.slice(1),[R+1.4,iy+1-tl]]:[[L-1.6,iy+1.5-tl],...lid.slice(1),[R+.5,iy]],e.lw||3.4,la);
 if(e.fem&&!o.shut){if(far)ink([[R-1,iy-2-tl],[R+2,iy-4.5-tl],[R+3.4,iy-6.5-tl]],1.6,la);else{ink([[L+1,iy-2-tl],[L-2.6,iy-4-tl],[L-4.6,iy-6-tl]],1.9,la);ink([[L+3,iy-4-tl],[L,iy-7-tl],[L-1,iy-9-tl]],1.4,la)}}
 ink([[c-w*.6,iy+eh*.44],[c,iy+eh*.58],[c+w*.55,iy+eh*.44]],1.1,skD);ink([[c-w*.8,iy-eh*.86-tl],[c,iy-eh*1.08],[c+w*.7,iy-eh*.9]],1,skD);
 const b=o.brow,bw=far?w*.95:w*1.12,bh=iy-eh-(b.up||5),ang=b.ang||0;ink(far?[[c-bw,bh+ang+1],[c,bh-1.2],[c+bw,bh+2.4-ang*.3]]:[[c-bw,bh+2.4-ang*.3],[c-bw*.1,bh-1.6],[c+bw,bh+ang+1]],b.w||3,b.c||HD);
 if(o.old){ink([[c-w*.7,iy+eh*.9],[c,iy+eh*1.25],[c+w*.6,iy+eh]],1.1,skS)}}
/* 鼻・口 */
ink([[113.5,95],[115.6,101],[117,105.5],[113,108]],o.nose||1.3,lineS);fill([[111,108],[115.5,107],[114,110.4]],skS);
const my=119.5+(o.my||0)+ch*.45,s=o.smile??1;ink([[101,my-s],[107,my+s*.7],[113,my+.2+s*.5],[119,my-s*1.1]],o.lip?2:1.7,o.lip||'#8a3a40');if(o.open){const q=fill([[103,my],[110,my+1.4],[117,my-.6],[114,my+7],[109,my+8.5],[105,my+6]],'#7a2430','#4a1420',1.2);clip(q,()=>{fill([[102,my-1,1],[118,my-1,1],[117,my+2.4],[104,my+2.8]],'#fff6ee');fill([[106,my+6],[110,my+4.8],[114,my+6],[110,my+10]],'#e07a78')})}ink([[106,my+5],[110,my+5.8],[114,my+5]],1.1,skS);
if(o.beard)o.beard(T);
if(o.front)o.front(T);
x.restore();return cv};
/* 仕上げ：縮めて色数を絞り、ドット絵にそろえる */
F2.pixel=function(src,N,cols=40){const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});let s=src;while(s.width>N*2){const h=document.createElement('canvas');h.width=h.height=s.width>>1;const hx=h.getContext('2d');hx.imageSmoothingQuality='high';hx.drawImage(s,0,0,h.width,h.width);s=h}x.imageSmoothingQuality='high';x.drawImage(s,0,0,N,N);const im=x.getImageData(0,0,N,N),d=im.data;const px=[];for(let i=0;i<d.length;i+=4){if(d[i+3]<120)d[i+3]=0;else{d[i+3]=255;px.push([d[i],d[i+1],d[i+2]])}}
 let bx=[px];while(bx.length<cols){let bi=-1,bs=0,bc=0;bx.forEach((b,i)=>{for(let k=0;k<3;k++){let mn=255,mxx=0;for(const p of b){if(p[k]<mn)mn=p[k];if(p[k]>mxx)mxx=p[k]}const s=(mxx-mn)*Math.pow(b.length,.35);if(s>bs){bs=s;bi=i;bc=k}}});if(bi<0)break;const b=bx[bi].sort((p,q)=>p[bc]-q[bc]);const mean=b.reduce((a,p)=>a+p[bc],0)/b.length;let cut=b.findIndex(p=>p[bc]>mean);if(cut<=0)break;bx.splice(bi,1,b.slice(0,cut),b.slice(cut))}
 const pal=bx.map(b=>[0,1,2].map(k=>b.reduce((a,p)=>a+p[k],0)/b.length));for(let i=0;i<d.length;i+=4)if(d[i+3]){let m=1e9,q;for(const p of pal){const e=(p[0]-d[i])**2+(p[1]-d[i+1])**2+(p[2]-d[i+2])**2;if(e<m){m=e;q=p}}d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2]}x.putImageData(im,0,0);return c};
F2.path=path;
/* 頭だけの絵。駒と戦闘の絵で使い回す */
const hc={};F2.head=function(o,chibi){const k=o.id+(chibi?'c':'');if(hc[k])return hc[k];const c=document.createElement('canvas');c.width=c.height=800;const e=o.eye;F2.draw(c,{...o,...(chibi&&o.chibi||{}),headOnly:1,...(chibi?{eye:{...e,h:e.h*1.55+2,w:e.w*1.12,iw:(e.iw||6.4)*1.25,lw:5,y:4},brow:{...o.brow,w:o.brow.w*1.7,up:2.5},nose:.01}:{eye:{...e,h:e.h*1.25,lw:5},brow:{...o.brow,w:o.brow.w*1.4}})});return hc[k]=c};
F2.mix=mixh;F2.dk=dk;F2.lt=lt;
})();
