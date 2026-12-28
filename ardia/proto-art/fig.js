/* 試作：全身。poseは今の戦闘と同じ {arm,wa,lean,leg,cape}。原点は足元の中央、上がマイナス */
const FIG={};(()=>{
const R=a=>a*Math.PI/180,dk=(c,t)=>F2.dk(c,t),lt=(c,t)=>F2.lt(c,t),LN='#231a30';
function limb(T,a,b,c,wa,wb,wc,col,l=LN){ // 関節つきの手足
 const n=(p,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[-(q[1]-p[1])/d,(q[0]-p[0])/d]};const n1=n(a,b),n2=n(b,c),nm=[(n1[0]+n2[0])/2,(n1[1]+n2[1])/2];
 const P=[[a[0]+n1[0]*wa,a[1]+n1[1]*wa],[(a[0]+b[0])/2+n1[0]*(wa+wb)*.53,(a[1]+b[1])/2+n1[1]*(wa+wb)*.53],[b[0]+nm[0]*wb,b[1]+nm[1]*wb],[(b[0]+c[0])/2+n2[0]*(wb+wc)*.54,(b[1]+c[1])/2+n2[1]*(wb+wc)*.54],[c[0]+n2[0]*wc,c[1]+n2[1]*wc],[c[0]-n2[0]*wc,c[1]-n2[1]*wc],[(b[0]+c[0])/2-n2[0]*(wb+wc)*.5,(b[1]+c[1])/2-n2[1]*(wb+wc)*.5],[b[0]-nm[0]*wb,b[1]-nm[1]*wb],[(a[0]+b[0])/2-n1[0]*(wa+wb)*.5,(a[1]+b[1])/2-n1[1]*(wa+wb)*.5],[a[0]-n1[0]*wa,a[1]-n1[1]*wa]];
 const q=T.fill(P,col,l,.55);T.clip(q,()=>T.fill([[a[0]+n1[0]*wa*1.4,a[1]+n1[1]*wa*1.4,1],[b[0]+nm[0]*wb*1.5,b[1]+nm[1]*wb*1.5],[c[0]+n2[0]*wc*1.5,c[1]+n2[1]*wc*1.5,1],[c[0],c[1],1],[b[0]+nm[0]*wb*.1,b[1]+nm[1]*wb*.1],[a[0]+n1[0]*wa*.1,a[1]+n1[1]*wa*.1,1]],dk(col,.36)));return q}
const metal=(T,x0,y0,x1,y1,m)=>T.grad(x0,y0,x1,y1,lt(m,.6),m,dk(m,.3),dk(m,.55));
function sword(T,h,a){const x=T.x;x.save();x.translate(...h);x.rotate(R(a));T.fill([[3,-1.35,1],[27,-1.1],[32,0,1],[27,1.1],[3,1.35,1]],T.grad(0,-1.4,0,1.4,'#ffffff','#d3dcea','#7f8ba4'),LN,.5);T.ink([[4,0],[16,0],[27,0]],.6,'#8f9cb6');T.fill([[2,-4.2],[3.6,-3.6],[3.4,3.6],[2,4.2],[1.2,0]],T.grad(1,-4,3,4,'#ffe9a0','#d8a844','#7c541c'),LN,.45);T.fill([[-4,-.8],[1.6,-.8],[1.6,.8],[-4,.8]],'#6a3a30',LN,.4);T.fill([[-5.6,0],[-4.6,-1.2],[-3.6,0],[-4.6,1.2]],'#e0b450',LN,.4);x.restore()}
function lance(T,h,a){const x=T.x;x.save();x.translate(...h);x.rotate(R(a));T.fill([[-22,-.75,1],[32,-.75,1],[32,.75,1],[-22,.75,1]],T.grad(0,-1,0,1,'#c08a54','#7e5230'),LN,.45);T.fill([[31,-1.4,1],[36,-3],[47,0,1],[36,3],[31,1.4,1]],T.grad(0,-3,0,3,'#fff','#cfd8e6','#7a869e'),LN,.5);T.ink([[33,0],[44,0]],.5,'#7a869e');T.fill([[29,-1.5,1],[32,-1.5,1],[32,1.5,1],[29,1.5,1]],'#dcb050',LN,.4);x.restore()}
function bow(T,h,a,dr){const x=T.x;x.save();x.translate(...h);x.rotate(R(a));T.ink([[-5-dr*2,-15],[-.5,-12],[1.6,-5],[1,0],[1.6,5],[-.5,12],[-5-dr*2,15]],2.6,LN);T.ink([[-5-dr*2,-14.6],[-.5,-11.8],[1.6,-5],[1,0],[1.6,5],[-.5,11.8],[-5-dr*2,14.6]],1.6,'#b87a3c');x.strokeStyle='#efe6d2';x.lineWidth=.35;x.beginPath();x.moveTo(-5-dr*2,-14.4);x.lineTo(-5-dr*11,0);x.lineTo(-5-dr*2,14.4);x.stroke();if(dr>.3){x.strokeStyle='#d8c49a';x.lineWidth=.8;x.beginPath();x.moveTo(-5-dr*11,0);x.lineTo(9,0);x.stroke();T.fill([[8,-1.3,1],[13,0,1],[8,1.3,1]],'#e4ebf4',LN,.35)}x.restore()}
const boot=(T,p,c)=>{const q=T.fill([[p[0]-2.4,p[1]-5,1],[p[0]+2.2,p[1]-5,1],[p[0]+3,p[1]-2.6],[p[0]+7,p[1]-1.4],[p[0]+7.2,p[1]+.2,1],[p[0]-2.8,p[1]+.2,1]],c,LN,.5);T.clip(q,()=>{T.fill([[p[0]-4,p[1]-.8,1],[p[0]+8,p[1]-.8,1],[p[0]+8,p[1]+1,1],[p[0]-4,p[1]+1,1]],dk(c,.5))})};
function horse(T,g,hc){const C=hc||'#d9d3c8',D=dk(C,.32),M=hc?dk(hc,.5):'#8f8a92',ln=LN;const leg=(pts,w,c)=>{limb(T,pts[0],pts[1],pts[2],w[0],w[1],w[2],c);const f=pts[2];T.fill([[f[0]-1.6,f[1]-1,1],[f[0]+1.8,f[1]-1,1],[f[0]+3,f[1]+3,1],[f[0]-2,f[1]+3,1]],'#3d343c',ln,.45)};
 leg([[-14,-25],[-11,-13],[-15,-3]],[5,2.2,1.3],D);leg([[15,-24],[21,-14],[17,-5]],[4,2,1.3],D);
 T.fill([[-21,-34],[-28,-32],[-33,-20],[-31,-8],[-27,-14],[-25,-24],[-20,-29]],T.grad(-33,-34,-20,-8,'#b9b3b4',M,'#5e5964'),ln,.55);
 const b=T.fill([[-22,-32],[-14,-37],[0,-35],[10,-37],[19,-39],[23,-33],[20,-24],[10,-20],[-4,-19],[-15,-21],[-22,-25]],T.grad(0,-38,0,-19,lt(C,.5),C,dk(C,.42)),ln,.6);
 const n=T.fill([[8,-35],[15,-46],[22,-54],[27,-57.5],[30,-56],[39,-46.5],[39.4,-43.4],[36,-42.2],[30.5,-46],[28,-45],[25,-36],[21,-27],[12,-27]],T.grad(10,-56,26,-28,lt(C,.55),C,dk(C,.3)),ln,.6);T.clip(b,()=>T.fill([[9,-37,1],[24,-37,1],[22,-28],[12,-28]],T.grad(10,-37,22,-28,C,C)));
 T.fill([[24.4,-56],[25,-61.4],[27.8,-57.4]],C,ln,.5);T.ink([[31.4,-52.6],[32.8,-52.2],[33.6,-51.2]],1.5,'#241826');T.ink([[37.6,-45.6],[38.4,-45]],.9,'#5a4a54');T.ink([[28.6,-46.6],[27.6,-50],[29,-53]],.6,D);
 for(const[a,b2,t]of[[[24,-58],[20,-54],[13,-49]],[[21,-55],[17,-50],[9,-46]],[[18,-51],[14,-46],[6,-42]],[[15,-47],[11,-42],[4,-38]]])T.fill([a,[ (a[0]+t[0])/2-.5,(a[1]+t[1])/2-2.4],t,[(b2[0]+t[0])/2+1,(b2[1]+t[1])/2+1.4],b2],T.grad(a[0],a[1],t[0],t[1],'#c4bfc2',M),ln,.45);
 T.ink([[30.4,-55],[33,-49],[32,-46]],.9,'#7a2c2c');T.ink([[36,-48.6],[33.2,-45.2]],.9,'#7a2c2c');T.ink([[33,-47],[22,-42],[10,-40]],.7,'#7a2c2c');
 leg([[-17,-27],[-17,-13],[-22,-3]],[6.2,2.6,1.5],C);leg([[15,-27],[14,-14],[16,-3]],[4.6,2.2,1.4],C);
 const s=T.fill([[-15,-37],[-2,-36],[8,-37],[9,-24],[4,-20],[-6,-19.4],[-15,-22]],T.grad(-10,-37,4,-20,lt(g,.18),g,dk(g,.45)),ln,.6);T.clip(s,()=>{T.ink([[-16,-23.4],[-5,-20.8],[4,-21.6],[10,-25.6]],1.6,'#e0b858')});T.fill([[-9,-38.6],[-2,-37],[6,-39],[5,-36],[-8,-35.6]],'#6e4028',ln,.5);}
FIG.draw=function(cv,o,k,ps,u){ // u: 1単位の画素数
 const x=cv.getContext('2d');x.save();x.translate(cv.width*(k.cx||.4),cv.height*(k.gy||.94));x.scale(u,u);x.lineJoin=x.lineCap='round';const T=F2.kit(x);
 const q={arm:28,wa:-52,lean:0,leg:0,cape:0,...ps},M=k.main,tr=k.trim||'#e0b858',m='#aab6c8',mt=k.mount;
 x.fillStyle='rgba(16,16,28,.32)';x.beginPath();x.ellipse(mt?0:1,1,mt?32:15,mt?3.4:2.6,0,0,7);x.fill();
 if(mt)horse(T,k.main,k.horse);
 const hip=mt?[-2,-40]:[0,-30],la=R(q.lean),S=[hip[0]+Math.sin(la)*18,hip[1]-Math.cos(la)*18],up=(a,b)=>[hip[0]+Math.sin(la)*b+Math.cos(la)*a,hip[1]-Math.cos(la)*b+Math.sin(la)*a];
 const big=k.big?1.22:1,A=k.ar||0,cl=q.cape;
 // マント
 if(k.cape){const L=mt?17:24,c=T.fill([up(-3,18.6),up(4,18),[hip[0]+1,hip[1]+4],[hip[0]-4-cl*.4,hip[1]+L],[hip[0]-11-cl*.8,hip[1]+L-2-cl*.2],[hip[0]-19-cl*1.2,hip[1]+L-1-cl*.5],[hip[0]-15-cl*.8,hip[1]+3],up(-9,12)],T.grad(hip[0]-16,hip[1]-16,hip[0],hip[1]+L,lt(k.cape,.14),k.cape,dk(k.cape,.5)),LN,.6);T.clip(c,()=>{for(const[a,b,w,cc]of[[-2,-6,2.4,dk(k.cape,.5)],[-5,-12,1.6,lt(k.cape,.25)],[-7,-14,2.2,dk(k.cape,.45)]])T.ink([up(a,17),[hip[0]+a-3-cl*.3,hip[1]],[hip[0]+b-cl*.8,hip[1]+L+2]],w,cc)})}
 const ang=(p,a,l)=>[p[0]+Math.cos(R(a))*l,p[1]+Math.sin(R(a))*l];
 const armC=A>=2?m:k.sleeve||M,shB=up(4,15.4),shF=up(-3,15.2);
 const two=k.wp==='lance';const drawArm=(sh,a,back)=>{const e=ang(sh,a+(back?18:24),8.4),h=ang(e,a-(back?22:26),8.2);limb(T,sh,e,h,2.7*big,2.1*big,1.6*big,back?dk(armC,.3):armC);if(A){const g=ang(e,a-24,2.4);limb(T,g,ang(g,a-24,2.6),ang(e,a-26,7),2.3*big,2.3*big,1.9*big,back?dk(m,.3):m)}const ha=T.fill([[h[0]-1.7,h[1]-1.6],[h[0]+1.6,h[1]-1.7],[h[0]+2,h[1]+1.2],[h[0]-1.2,h[1]+1.8]],A>=2?dk(m,.15):k.glove||o.skin||'#f6d3b0',LN,.45);return h};
 const bA=k.wp==='bow'?q.arm:two?q.arm+4:q.bk??58;const hb=drawArm(shB,bA,1);if(k.wp==='bow')bow(T,hb,q.arm*.4,q.bow||0);
 // 脚
 const lg=A>=2?m:k.legs||'#4a4458',bt=A>=2?dk(m,.12):k.boots||'#6a3f2a';
 if(mt){const kn=[hip[0]+8,hip[1]+8],f=[hip[0]+5,hip[1]+19];limb(T,[hip[0]+1,hip[1]+1],kn,f,3.8,2.8,1.9,lg);limb(T,[kn[0]-.4,kn[1]+2],[(kn[0]+f[0])/2,(kn[1]+f[1])/2],f,2.7,2.5,1.9,bt);boot(T,[f[0],f[1]+4],bt)}
 else{const s=q.leg;for(const[f,h0,b]of[[[-8-s*.9,-.4],[-2,0],1],[[7+s,-.2],[2,0],0]]){const a=[hip[0]+h0[0],hip[1]+1],an=[f[0],f[1]-4],kn=[(a[0]+an[0])/2+2.6+s*.1,(a[1]+an[1])/2-.5];limb(T,a,kn,an,3.9*big,2.7*big,1.9*big,b?dk(lg,.28):lg);const t=[(kn[0]*.72+an[0]*.28),(kn[1]*.72+an[1]*.28)];limb(T,t,[(t[0]+an[0])/2,(t[1]+an[1])/2],an,2.7*big,2.7*big,2.1*big,b?dk(bt,.28):bt);if(A>=2)T.fill([[kn[0]-2.4,kn[1]-1.6],[kn[0]+.4,kn[1]-3],[kn[0]+3.6,kn[1]-.2],[kn[0]+.6,kn[1]+2.8]],metal(T,kn[0]-2,kn[1]-3,kn[0]+3,kn[1]+3,m),LN,.45);boot(T,f,b?dk(bt,.28):bt)}}
 // 腰布・草摺
 if(!mt){const s=q.leg*.5,sk=T.fill([up(-5.4*big,3),up(5.6*big,3),[hip[0]+8*big+s,hip[1]+11],[hip[0]+2+s*.4,hip[1]+9.4],[hip[0]-3,hip[1]+12],[hip[0]-9*big-s-cl*.3,hip[1]+10]],T.grad(hip[0]-8,0,hip[0]+8,0,dk(M,.35),M,lt(M,.12)),LN,.55);T.clip(sk,()=>{T.ink([[hip[0]-10*big-s,hip[1]+8.8],[hip[0]-3,hip[1]+10.8],[hip[0]+2,hip[1]+8.2],[hip[0]+9*big+s,hip[1]+9.8]],1.1,tr);for(const a of[-4,1.5])T.ink([up(a,2),[hip[0]+a*1.5,hip[1]+12]],1.1,dk(M,.5))});
  if(A>=2)for(const a of[-1,1])T.fill([up(a<0?-6.6*big:1,3.4),up(a<0?-1:6.4*big,3.4),[hip[0]+(a<0?-2:8*big),hip[1]+6.6],[hip[0]+(a<0?-8.4*big:2),hip[1]+6.6]],metal(T,hip[0]-6,hip[1]-4,hip[0]+6,hip[1]+8,m),LN,.5)}
 // 胴
 const tc=A>=2?m:M,to=T.fill([up(-6.6*big,17.4),up(-2,18.8),up(3,18.6),up(6.2*big,16.8),up(6.8*big,11.5),up(5*big,5),up(5.4*big,1.6),up(-5.4*big,1.6),up(-5*big,6),up(-7*big,12)],T.grad(...up(7,16),...up(-7,6),lt(tc,.4),tc,dk(tc,.42)),LN,.6);
 T.clip(to,()=>{if(A===1){T.fill([up(-3,18),up(6.5,17.4),up(7,11),up(3.4,7.2),up(-2,9.6)],metal(T,...up(6,18),...up(-2,8),m),LN,.5);T.ink([up(4.6,16),up(5.2,13.2),up(4,10.4)],1,'#ffffff')}else if(A>=2){T.ink([up(2.6,18),up(3.4,11),up(2.4,4)],.7,dk(m,.5));T.ink([up(4.4,16.4),up(5,13),up(4.4,10)],1.2,'#fff');T.ink([up(-7,7.4),up(0,6),up(7,7.4)],1.2,tr)}else{T.ink([up(2,18),up(3,10),up(2,2)],1,dk(M,.5));T.ink([up(-4,16),up(-3.4,9),up(-4.4,3)],1.6,dk(M,.4))}});
 T.fill([up(-5.8*big,3.8),up(5.8*big,3.8),up(5.9*big,1.6),up(-5.9*big,1.6)],'#6a4028',LN,.45);T.fill([up(1.4,4.3),up(4,4.3),up(4,1.2),up(1.4,1.2)],tr,LN,.4);
 if(k.quiver){T.fill([up(-7,17),up(-3.6,20),up(-7.6,4),up(-11,5)],T.grad(-10,-46,-4,-30,'#a8683a','#5c331e'),LN,.5);for(const a of[-6.6,-5.2,-4])T.fill([up(a-.8,18.6),up(a+.6,19.2),up(a+.8,23.4),up(a-1,22.8)],'#f0eadc',LN,.35);T.ink([up(-6,16.4),up(0,10),up(6,5)],1.3,'#5a3420')}
 // 頭
 const hd=up(1.2,19.6),hs=.112*(k.hs||1);T.fill([up(-1.8,17),up(2.4,17),up(2.2,22.6),up(-1.2,22.6)],o.skinS||'#dc9f82',LN,.45);
 if(k.helm){const c=up(1,25.4),H=T.fill([[c[0]-6.6,c[1]+4.6],[c[0]-6.8,c[1]-2],[c[0]-2.6,c[1]-7],[c[0]+3,c[1]-7],[c[0]+6.4,c[1]-2.6],[c[0]+7,c[1]+1.4],[c[0]+4.4,c[1]+7],[c[0]-1,c[1]+7.4]],T.grad(c[0]+4,c[1]-7,c[0]-6,c[1]+6,'#f2f6fc',m,dk(m,.5)),LN,.6);
  T.fill([[c[0]-.4,c[1]-2.4],[c[0]+7,c[1]-1.8],[c[0]+7.6,c[1]+1.6],[c[0]+4.6,c[1]+7.2],[c[0]+.6,c[1]+5.6]],T.grad(c[0]+6,c[1]-2,c[0],c[1]+6,'#e4eaf4',dk(m,.12),dk(m,.45)),LN,.5);T.fill([[c[0]+1.4,c[1]-.7,1],[c[0]+7.2,c[1]-.4,1],[c[0]+7.2,c[1]+.7,1],[c[0]+1.4,c[1]+.5,1]],'#140e1c');for(const i of[0,1,2])T.ink([[c[0]+3+i*1.3,c[1]+2.6],[c[0]+2.8+i*1.2,c[1]+4.8]],.6,'#3a3448');T.ink([[c[0]-6.4,c[1]-1],[c[0],c[1]-3.2],[c[0]+6.4,c[1]-2.6]],.9,tr);
  T.fill([[c[0]+1,c[1]-6.8],[c[0]-1,c[1]-11],[c[0]-7,c[1]-12.4],[c[0]-14-cl,c[1]-8],[c[0]-15-cl*1.4,c[1]-1],[c[0]-11,c[1]-5],[c[0]-6,c[1]-5.6]],T.grad(c[0],c[1]-12,c[0]-12,c[1],lt(M,.3),M,dk(M,.4)),LN,.55)}
 else{x.save();x.translate(...hd);x.rotate(la*.6);x.imageSmoothingQuality='high';x.drawImage(F2.head(o),-102*hs,-140*hs,200*hs,200*hs);x.restore()}
 // 襟
 if(!k.helm&&A<2)T.fill([up(-4.6,18.2),up(-1,19.4),up(3.2,19.2),up(4.8,17.2),up(2,15.8),up(-2,16)],T.grad(-4,-50,4,-46,lt(tr,.4),tr,dk(tr,.35)),LN,.5);
 // 前の腕と武器
 const a=k.wp==='bow'?(q.bow?q.arm+8:62):q.arm;const e0=ang(shF,a+24,8.4),h0=k.wp==='bow'&&q.bow?up(3,14.6):ang(e0,a-26,8.2);
 if(k.wp==='sword')sword(T,h0,q.wa);if(two)lance(T,h0,q.wa);
 if(k.wp==='bow'&&q.bow){const el=up(-9,14);limb(T,shF,el,h0,2.7,2.1,1.6,armC)}else drawArm(shF,a,0);
 if(A){const r=(A>=2?5.4:3.8)*big,c=[shF[0]-.4,shF[1]-.4];for(let i=A>=2?2:1;i>=0;i--)T.fill([[c[0]-r*.95,c[1]+i*2+1.6],[c[0]-r*.7,c[1]-r*.5+i*2],[c[0],c[1]-r*.85+i*2],[c[0]+r*.8,c[1]-r*.4+i*2],[c[0]+r*.95,c[1]+i*2+1.6],[c[0],c[1]+i*2+3]],T.grad(c[0]+r,c[1]-r,c[0]-r,c[1]+r,'#f6faff',m,dk(m,.5)),LN,.5);T.ink([[c[0]-r*.8,c[1]+1.4],[c[0],c[1]+2.5],[c[0]+r*.8,c[1]+1.4]],.9,tr)}
 if(k.shield){const c=[hb[0]+4,hb[1]-1];const s=T.fill([[c[0]-7,c[1]-11,1],[c[0],c[1]-13],[c[0]+7,c[1]-11,1],[c[0]+7,c[1]+2],[c[0],c[1]+13,1],[c[0]-7,c[1]+2]],metal(T,c[0]+7,c[1]-12,c[0]-7,c[1]+10,'#c8a458'),LN,.6);const i=T.fill([[c[0]-5.4,c[1]-9.4,1],[c[0],c[1]-11],[c[0]+5.4,c[1]-9.4,1],[c[0]+5.4,c[1]+1.4],[c[0],c[1]+10.4,1],[c[0]-5.4,c[1]+1.4]],T.grad(c[0]+6,c[1]-10,c[0]-6,c[1]+8,lt(M,.3),M,dk(M,.45)),LN,.4);T.fill([[c[0]-1,c[1]-8,1],[c[0]+1,c[1]-8,1],[c[0]+1,c[1]-3.4,1],[c[0]+4,c[1]-3.4,1],[c[0]+4,c[1]-1.4,1],[c[0]+1,c[1]-1.4,1],[c[0]+1,c[1]+6,1],[c[0]-1,c[1]+6,1],[c[0]-1,c[1]-1.4,1],[c[0]-4,c[1]-1.4,1],[c[0]-4,c[1]-3.4,1],[c[0]-1,c[1]-3.4,1]],'#f0d488',LN,.3)}
 x.restore();return cv};
/* 地図の駒：二頭身。40x46の枠 */
FIG.chibi=function(cv,o,k,fr=0){const x=cv.getContext('2d'),u=cv.width/40;x.save();x.scale(u,u);x.lineJoin=x.lineCap='round';const T=F2.kit(x),M=k.side,m=k.helm?F2.mix('#b4c0d0',k.side,.42):F2.mix('#b4c0d0',k.side,.12),tr='#e8c060',A=k.ar||0,b=fr?.7:0,W=.75,mt=k.mount;
 if(mt){x.save();x.translate(18.5,43.4);x.scale(.5,.5);horse(T,M,k.horse);x.restore();x.translate(-2.5,-9.5)}
 const by=28+b;
 if(k.cape)T.fill([[14,by-1],[26,by-1],[30,by+(mt?8:12)],[20,by+(mt?7:13)],[10-b,by+(mt?8:12)]],T.grad(10,0,30,0,F2.dk(k.cape,.2),k.cape,F2.dk(k.cape,.45)),LN,W);
 if(!mt)for(const s of[-1,1]){const lc=A>=2?m:'#4a4458';T.fill([[20+s*3.1-2.3,36,1],[20+s*3.1+2.3,36,1],[20+s*3.3+2.3,41.4],[20+s*3.3-2.3,41.4]],lc,LN,W);T.fill([[20+s*3.3-2.6,40,1],[20+s*3.3+2.6,40,1],[20+s*3.3+3.1,43.4,1],[20+s*3.3-2.7,43.4,1]],A>=2?F2.dk(m,.3):'#6a3f2a',LN,W)}
 const bc=A>=2?m:M,w=k.big?1.2:1;T.fill([[20-5.4*w,by],[20,by-1.4],[20+5.4*w,by],[20+6*w,by+(mt?7:10)],[20-6*w,by+(mt?7:10)]],T.grad(26,by-2,14,by+9,F2.lt(bc,.35),bc,F2.dk(bc,.4)),LN,W);if(A>=2)T.fill([[16.6,by,1],[25,by,1],[25.4,by+9.8,1],[16.2,by+9.8,1]],M,LN,.5);if(A===1)T.fill([[17,by],[25,by],[25.4,by+4],[21,by+6],[17,by+4]],m,LN,.4);T.fill([[14.4,by+5.4,1],[25.6,by+5.4,1],[25.8,by+7,1],[14.2,by+7,1]],'#6a4028',LN,.4);T.fill([[19.6,by+5.2,1],[22.4,by+5.2,1],[22.4,by+7.2,1],[19.6,by+7.2,1]],tr);
 const hx=28.4,hy=by+6;x.save();x.translate(hx,hy);x.scale(.52,.52);if(k.wp==='sword')sword(T,[0,0],-70);if(k.wp==='lance')lance(T,[0,2],-90);if(k.wp==='bow')bow(T,[1,0],0,0);x.restore();
 for(const s of[-1,1]){const a=A>=2?m:M;T.fill([[20+s*5*w-1.8,by+.6],[20+s*5.4*w+1.8,by+.8],[20+s*7.6*w+1.4,by+6],[20+s*7*w-1.6,by+6.4]],s<0?F2.dk(a,.28):a,LN,W);T.fill([[20+s*7.4*w-1.6,by+5],[20+s*7.4*w+1.6,by+5],[20+s*7.4*w+1.4,by+7.6],[20+s*7.4*w-1.4,by+7.6]],A>=2?F2.dk(m,.2):o.skin||'#f6d3b0',LN,.6);if(A)T.fill([[20+s*5.4*w-(A>1?3.4:2.6),by+2.4],[20+s*5.4*w,by-(A>1?2:1)],[20+s*5.4*w+(A>1?3.4:2.6),by+2.4]],T.grad(0,by-2,0,by+3,'#f6faff',m),LN,.6)}
 if(k.shield)T.fill([[8,by+2,1],[12,by+1],[16,by+2,1],[16,by+7],[12,by+12,1],[8,by+7]],T.grad(8,by,16,by+10,F2.lt(M,.4),M,F2.dk(M,.4)),tr,1.1);
 if(k.helm){const c=[20,by-8.6];T.fill([[c[0]-8.6,c[1]+4],[c[0]-8.6,c[1]-3],[c[0]-4,c[1]-8.6],[c[0]+4,c[1]-8.6],[c[0]+8.6,c[1]-3],[c[0]+8.6,c[1]+4],[c[0]+4,c[1]+8.4],[c[0]-4,c[1]+8.4]],T.grad(c[0]+6,c[1]-8,c[0]-7,c[1]+7,'#f4f8fe',m,F2.dk(m,.5)),LN,W);T.fill([[c[0]-5,c[1]-.6,1],[c[0]+7.6,c[1]-.6,1],[c[0]+7.4,c[1]+2,1],[c[0]-4.6,c[1]+2,1]],'#140e1c');T.ink([[c[0]+1.4,c[1]-8],[c[0]+1.6,c[1]],[c[0]+1.4,c[1]+8]],1.1,F2.dk(m,.35));T.ink([[c[0]-8.4,c[1]-2.4],[c[0],c[1]-1.6],[c[0]+8.4,c[1]-2.4]],1.1,tr);T.fill([[c[0]+2,c[1]-8],[c[0]-1,c[1]-13],[c[0]-8,c[1]-12.6],[c[0]-13,c[1]-6],[c[0]-8,c[1]-7.6]],T.grad(c[0],c[1]-13,c[0]-10,c[1]-6,F2.lt(M,.3),M),LN,W)}
 else{x.imageSmoothingQuality='high';x.drawImage(F2.head(o,1),20-101*.225,by+1.4-138*.186,200*.225,200*.186)}
 x.restore();return cv};
})();
const K2={
 yuris:{main:'#2f58ae',side:'#3b6cb8',cape:'#2c4c94',trim:'#e6c068',ar:1,wp:'sword',sleeve:'#e8e2d8'},
 gareth:{main:'#9c343c',side:'#3b6cb8',cape:'#8a2c36',ar:2,wp:'lance',mount:1},
 miley:{main:'#5c8a3e',side:'#3b6cb8',wp:'bow',quiver:1,trim:'#d09a48',sleeve:'#efe6d2',glove:'#8a5630',boots:'#7a4c2c',legs:'#6b5a48'},
 armor:{main:'#b8343a',side:'#b53a34',ar:3,big:1,helm:1,wp:'lance',shield:1}};
const P2={sword:[{arm:28,wa:-52},{arm:-128,wa:-165,lean:-8,leg:3,cape:4},{arm:8,wa:14,lean:16,leg:10,cape:12}],lance:[{arm:38,wa:-14},{arm:70,wa:-8,lean:-8,leg:4,cape:4},{arm:-4,wa:2,lean:16,leg:10,cape:12}],bow:[{arm:22,bow:0},{arm:-4,bow:1,lean:-4,leg:4},{arm:-4,bow:0,lean:-2,leg:4}]};

K2.elna={main:'#ece0d2',side:'#3b6cb8',trim:'#b23c36',wp:'sword',sleeve:'#ece0d2'};
