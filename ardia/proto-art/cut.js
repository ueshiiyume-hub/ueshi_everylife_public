/* 横向き全身の絵を ../art/rig.js の指定どおり部品に分け、../art/rigs/名前.webp と ../art/maps.js に入れる
 * 使い方: node ardia/proto-art/cut.js 名前 画像 */
const {chromium}=require('playwright'),fs=require('fs');const {RIG}=require('../art/rig.js');const [,,id,file]=process.argv;
if(!RIG[id]||!RIG[id].parts||!fs.existsSync(file||'')){console.log('使い方: node cut.js 名前 画像\n名前: '+Object.keys(RIG).filter(k=>RIG[k].parts).join(' '));process.exit(1)}
(async()=>{const b=await chromium.launch(),p=await b.newPage();const r=await p.evaluate(async([d,parts,tones,U,N,key])=>{const i=new Image;i.src=d;await i.decode();const K=N/U,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};const base=mk(N,N),g=base.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';U===1000?g.drawImage(i,0,0,N,N):g.drawImage(i,0,0,i.width*K,i.height*K);
 {const im=g.getImageData(0,0,N,N),a=im.data;for(let j=3;j<a.length;j+=4)a[j]=a[j]<=14?0:a[j]>=236?255:a[j];g.putImageData(im,0,0)}
 const mask=P=>{const c=mk(N,N),x=c.getContext('2d');x.scale(K,K);x.beginPath();P.forEach((q,j)=>j?x.lineTo(...q):x.moveTo(...q));x.closePath();x.fill();const a=x.getImageData(0,0,N,N).data,m=new Uint8Array(N*N);for(let j=0;j<m.length;j++)m[j]=a[j*4+3];return m};
 const TN=tones.map(([P,c,o])=>[mask(P),c,o]);
 const out={};/* 切り残しの細かな点を消す（一番大きなかたまりの4%に満たないもの） */const clean=im=>{const a=im.data,L=new Int32Array(N*N),S=[0];let k=0;for(let j=0;j<N*N;j++){if(L[j]||a[j*4+3]<=8)continue;k++;let n=0;const st=[j];L[j]=k;while(st.length){const t=st.pop();n++;for(const v of[1,-1,N,-N]){const u=t+v;if(u>=0&&u<N*N&&!L[u]&&a[u*4+3]>8){L[u]=k;st.push(u)}}}S.push(n)}const m=Math.max(...S)*.04;for(let j=0;j<N*N;j++)if(L[j]&&S[L[j]]<m)a[j*4+3]=0;return im};
 const grab=(n,src)=>{const a=clean(src).data;let x0=N,y0=N,x1=0,y1=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(a[(y*N+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}const c=mk(x1-x0+3,y1-y0+3);c.getContext('2d').putImageData(src,1-x0,1-y0);out[n]={c,x:x0-1,y:y0-1}};
 for(const n in parts){const q=parts[n],m=mask(q.poly),im=g.getImageData(0,0,N,N),a=im.data,pt=new ImageData(new Uint8ClampedArray(a),N,N);const hole=[];const fm=q.fill?(q.fill===1?m:mask(q.fill)):null;for(let j=0;j<N*N;j++){pt.data[j*4+3]=pt.data[j*4+3]*m[j]/255;if(!m[j]||q.copy||(q.keep&&(j/N|0)<q.keep*K)||(q.keepx&&j%N>q.keepx*K)||(q.keepl&&j%N<q.keepl*K))continue;if(fm&&fm[j]>127&&a[j*4+3]>120)hole.push(j);else a[j*4+3]=a[j*4+3]*(1-m[j]/255)}
  if(!q.drop&&q.cool)for(let j=0;j<N*N;j++){const r=pt.data[j*4],gg=pt.data[j*4+1],b=pt.data[j*4+2],mx=Math.max(r,gg,b),st=(mx-Math.min(r,gg,b))/(mx||1),w=Math.max(0,Math.min(1,(.3-st)/.08))*(mx>70?1:0),l=r*.3+gg*.59+b*.11;pt.data[j*4]=r+(l*1.0-r)*w;pt.data[j*4+1]=gg+(l*1.0-gg)*w;pt.data[j*4+2]=b+(l*1.05-b)*w}
  if(!q.drop)grab(n,pt);/* 切った跡を外側から順に周りの色で埋める */
  if(q.tone){const n=parseInt(q.tone.slice(1),16);for(const j of hole){a[j*4]=n>>16;a[j*4+1]=n>>8&255;a[j*4+2]=n&255;a[j*4+3]=255}hole.length=0}
  const av=(q.avoid||[]).map(k=>mask(parts[k].poly));let on=av.length;let H=new Set(hole);if(q.grow!==0)for(let r=0;r<3;r++)for(const j of[...H])for(const v of[1,-1,N,-N])if(a[(j+v)*4+3]>200)H.add(j+v);
  const paint=(j,c)=>{const n=parseInt(c.slice(1),16);a[j*4]=n>>16;a[j*4+1]=n>>8&255;a[j*4+2]=n&255;a[j*4+3]=255;H.delete(j)};
  /* tones の3つ目に 1 を付けた範囲は、patch より先に塗る（布の上を通る革帯など） */
  if(q.patch)for(const j of[...H]){let c;for(const[M,k,o]of TN)if(o&&M[j]>127)c=k;if(c)paint(j,c)}
  /* patch [x0,y0,x1,y1,dx,dy]：その範囲の跡を、dx,dy ずれた所の絵で埋める（羽根や布の柄がにじまない） */
  if(q.patch){const o=a.slice(),H0=new Set(H);for(const j of H0){const x=j%N/K,y=(j/N|0)/K,R=q.patch.find(r=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3]);if(!R)continue;const t=j+Math.round(R[5]*K)*N+Math.round(R[4]*K);if(t<0||t>=N*N||H0.has(t)||o[t*4+3]<200)continue;for(let c=0;c<4;c++)a[j*4+c]=o[t*4+c];H.delete(j)}}
  /* tones：後に書いた範囲ほど優先して塗る */
  for(const j of[...H]){let c;for(const[M,k]of TN)if(M[j]>127)c=k;if(c)paint(j,c)}
  while(H.size){const now=[];for(const j of H){let s=[0,0,0],w=0;for(let u=q.from==='below'?0:-2;u<=2;u++)for(let v=-2;v<=2;v++){const t=j+u*N+v;if(t<0||t>=N*N||H.has(t)||a[t*4+3]<200||on&&av.some(m=>m[t]>10))continue;const k=1/(1+u*u+v*v);s[0]+=a[t*4]*k;s[1]+=a[t*4+1]*k;s[2]+=a[t*4+2]*k;w+=k}if(w)now.push([j,s[0]/w,s[1]/w,s[2]/w])}if(!now.length){if(on){on=0;continue}break}for(const[j,r,gg,bb]of now){a[j*4]=r;a[j*4+1]=gg;a[j*4+2]=bb;a[j*4+3]=255;H.delete(j)}}
  g.putImageData(im,0,0)}
 const last=g.getImageData(0,0,N,N);
 /* 決めの姿：切り口のそばに残った輪郭の細い線（幅5画素に満たないもの）を消す */
 if(key){const a=last.data,near=new Uint8Array(N*N),dil=(m,r)=>{let o=m;for(const d of[1,N]){const t=new Uint8Array(N*N);for(let j=0;j<N*N;j++)if(o[j])for(let v=-r;v<=r;v++){const u=j+v*d;if(u>=0&&u<N*N)t[u]=1}o=t}return o},on=new Uint8Array(N*N),off=new Uint8Array(N*N);
  for(const n in parts)if(!parts[n].copy){const m=mask(parts[n].poly);for(let j=0;j<N*N;j++)if(m[j]>10)near[j]=1}const nr=dil(near,7);
  for(let j=0;j<N*N;j++)off[j]=a[j*4+3]>60?0:1;const gone=dil(off,2);for(let j=0;j<N*N;j++)on[j]=gone[j]?0:1;const ok=dil(on,3);for(let j=0;j<N*N;j++)if(nr[j]&&!ok[j])a[j*4+3]=0}
 grab('body',last);
 const L=Object.entries(out).sort((a,b)=>b[1].c.height-a[1].c.height);let X=0,Y=0,rh=0;const W=900,map={};for(const[n,o]of L){if(X+o.c.width>W){X=0;Y+=rh+2;rh=0}map[n]=[X,Y,o.c.width,o.c.height,...[o.x,o.y,o.c.width,o.c.height].map(v=>+(v/K).toFixed(2))];o.X=X;o.Y=Y;X+=o.c.width+2;rh=Math.max(rh,o.c.height)}
 const at=mk(W,Y+rh);for(const[,o]of L)at.getContext('2d').drawImage(o.c,o.X,o.Y);return{url:at.toDataURL('image/webp',.86),map,w:W,h:Y+rh}},['data:image/webp;base64,'+fs.readFileSync(file,'base64'),RIG[id].parts,RIG[id].tones||[],RIG[id].U||1000,RIG[id].N||600,RIG[id].key||0]);await b.close();
const buf=Buffer.from(r.url.split(',')[1],'base64');const A=__dirname+'/../art/';fs.writeFileSync(`${A}rigs/${id}.webp`,buf);const M=require('../art/maps.js').RIGMAP;M[id]=r.map;fs.writeFileSync(A+'maps.js','/* 切り分けた絵の部品表。proto-art/cut.js が書き出す（手で直さない） */\nconst RIGMAP={\n'+Object.keys(M).sort().map(k=>JSON.stringify(k)+':'+JSON.stringify(M[k])).join(',\n')+'\n};\nif(typeof module!=="undefined")module.exports={RIGMAP};\n');console.log(`rigs/${id}.webp ${r.w}x${r.h} ${(buf.length/1024).toFixed(0)}KB 部品${Object.keys(r.map).length}`)})();
