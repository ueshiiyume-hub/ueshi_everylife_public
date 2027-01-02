/* 戦闘の構えと動き（入れ替えは swap.js と load.js）
 * 姿勢の値：arm/el 手前の腕、wa 武器の向き、lean 上体の傾き、cr 腰の落とし、fa/fb 奥・手前の足の位置、ya/yb 足を上げる高さ、
 *           hx 腰の前後（前の足に体重を乗せる）、pa/pb かかとの上がり、off 奥の腕[上腕,前腕]、two 奥の手で柄を握る位置、bk 奥の腕（描いた体）、cape なびき
 *           ys/yh 肩と腰の回り（度。＋で手前の肩が前へ出る。体のねじり）
 *           sh 盾を持つ腕[上腕,前腕]、sr 盾の傾き、ca 術を放つ腕[上腕,前腕,手]、bo 本の傾き */
const ARM=(u,f)=>({arm:u-24,el:f-u+50});
const MOVE={
 /* 剣：ひざを伸ばして立ち、剣を下げて静かに構える。踏み込みは低く跳ばず、斬る時だけ前のひざを使う
    w,s,f 下から斬り上げる / w2,s2,f2 肩から斬り下ろす */
 sword:{i:{...ARM(116,16),wa:-24,lean:6,hx:2.4,cr:0,fa:-6,pa:10,fb:5,off:[122,70],bk:84,cape:2},
  run:{hx:2,...ARM(128,96),wa:158,lean:21,cr:1,off:[70,10],bk:60,cape:12},
  w:{ys:-48,yh:-30,hx:-1,...ARM(138,104),wa:164,lean:7,cr:.6,fa:-8,pa:10,fb:3,off:[62,8],bk:60,cape:3},
  s:{ys:24,yh:16,hx:4,...ARM(14,-8),wa:-12,lean:13,cr:2,fa:-14,pa:26,fb:7,off:[140,150],bk:120,cape:12},
  f:{ys:46,yh:30,hx:3,...ARM(-34,-58),wa:-84,lean:5,cr:.6,fa:-10,pa:18,fb:5,off:[128,118],bk:110,cape:7},
  w2:{ys:-36,yh:-24,hx:-1.6,...ARM(-58,-112),wa:-150,lean:-5,cr:.3,fa:-7,pa:8,fb:4,off:[50,0],bk:50,cape:4},
  s2:{ys:26,yh:18,hx:4,...ARM(12,8),wa:14,lean:15,cr:2.2,fa:-14,pa:28,fb:7,off:[142,160],bk:120,cape:12},
  f2:{ys:38,yh:26,hx:3,...ARM(58,40),wa:46,lean:9,cr:1,fa:-11,pa:20,fb:5,off:[126,118],bk:110,cape:6}},
 lance:{i:{...ARM(126,28),wa:-12,lean:8,hx:2.2,cr:.4,fa:-8,fb:5,pa:12,two:175},
  run:{hx:2,...ARM(122,34),wa:-3,lean:18,cr:1.5,two:170,cape:11},
  w:{ys:-34,yh:-22,hx:-2,...ARM(158,58),wa:-2,lean:-5,cr:2,fa:-8,fb:2,pb:0,two:190,cape:2},
  s:{ys:34,yh:26,hx:4,...ARM(16,2),wa:1,lean:19,cr:5,fa:-17,pa:32,fb:10,two:60,cape:9},
  f:{ys:10,yh:6,hx:2.4,...ARM(112,34),wa:-5,lean:9,cr:1.6,fa:-11,pa:20,fb:7,two:165,cape:4}},
 axe:{i:{...ARM(116,6),wa:-60,lean:7,hx:2,cr:.6,fa:-7,fb:5,pa:10,off:[74,-20],bk:66},
  run:{hx:2,...ARM(130,60),wa:140,lean:19,cr:1.5,off:[70,0],bk:40,cape:11},
  w:{ys:-36,yh:-22,hx:-2,...ARM(-92,-128),wa:-176,lean:-16,cr:2,fa:-9,ya:5,pa:36,fb:5,yb:8,off:[20,-30],bk:0,cape:4},
  s:{ys:26,yh:20,hx:4,...ARM(8,14),wa:22,lean:18,cr:4,fa:-15,pa:30,fb:9,off:[150,170],bk:130,cape:9},
  f:{ys:34,yh:24,hx:3.4,...ARM(74,84),wa:98,lean:24,cr:4.5,fa:-14,pa:30,fb:9,off:[150,170],bk:130,cape:4}},
 bow:{i:{arm:20,bow:0,lean:3,hx:.6,cr:.6,fa:-5,fb:4,pa:6},
  w:{ys:22,yh:10,hx:-1.2,arm:-4,bow:1,lean:-5,cr:5.5,fa:-11,fb:8,cape:2},
  s:{ys:26,yh:12,hx:-1.6,arm:-4,bow:0,lean:-9,cr:5,fa:-11,fb:8,cape:6},
  f:{ys:14,yh:6,hx:-0.6,arm:2,bow:0,lean:-3,cr:4.5,fa:-10,fb:7,cape:2}},
 magic:{i:{arm:46,wa:0,lean:3,cr:2.6,fa:-3,fb:3,bk:74,ca:[80,24,14],bo:4},
  w:{ys:-24,yh:-12,arm:36,wa:0,lean:-6,cr:1.5,fa:-4,fb:3,bk:-72,ca:[-38,-72,-66],bo:-7,cape:10},
  s:{ys:28,yh:16,arm:42,wa:0,lean:14,cr:6.5,fa:-9,pa:24,fb:8,bk:2,ca:[10,-6,-10],bo:8,cape:13},
  f:{ys:20,yh:10,arm:42,wa:0,lean:10,cr:5.5,fa:-9,pa:20,fb:8,bk:6,ca:[18,2,-2],bo:6,cape:7}},
 staff:{i:{...ARM(66,-8),wa:-89,lean:2,cr:1.2,fa:-3,fb:3,bk:74},
  w:{ys:-20,yh:-10,...ARM(-20,-52),wa:-92,lean:-6,cr:1,fa:-4,fb:3,bk:40,cape:9},
  s:{ys:20,yh:12,...ARM(18,-4),wa:-64,lean:12,cr:6,fa:-8,pa:20,fb:7,bk:60,cape:12},
  f:{ys:12,yh:6,...ARM(30,0),wa:-70,lean:8,cr:5,fa:-8,pa:16,fb:7,bk:60,cape:6}},
 none:{i:{arm:66,wa:0,lean:4,cr:3,fa:-4,fb:4,bk:70},w:{arm:66,wa:0,lean:4,cr:3},s:{arm:66,wa:0,lean:4,cr:3},f:{arm:66,wa:0,lean:4,cr:3}},
 hit:{ys:-30,yh:-10,hx:-1.6,lean:-20,hd:-10,cr:1.6,fa:-9,fb:3,yb:2,cape:-3},
 dodge:{ys:-26,yh:-14,hx:-1.6,lean:-13,cr:1,fa:-6,ya:5,pa:20,fb:4,yb:7,cape:-5},
 guard:{hx:-1,...ARM(74,-52),wa:-78,lean:-4,cr:3,fa:-10,fb:6,pa:14},
 fall:{hx:1,...ARM(96,70),wa:28,lean:32,hd:26,cr:16,fa:-17,pa:46,fb:3,cape:0}};
/* 人ごとの剣の構え */
const STY=RIG.sty={
 yuris:{...ARM(110,22),wa:-16,lean:5,off:[124,78]},
 isane:{...ARM(118,96),wa:140,lean:4,hx:1.4,fa:-3,fb:5,pa:6,off:[72,96]},
 nagi:{...ARM(124,40),wa:-8,lean:13,hx:2.6,cr:1.6,fa:-7,fb:6,pa:20,off:[60,-24]},
 fana:{...ARM(74,6),wa:-58,lean:2,hx:1.2,fa:-3,fb:3,pa:16,off:[134,100]},
 vict:{...ARM(116,30),wa:-20,lean:6},
 merc:{...ARM(110,18),wa:-34,lean:6},
 myrm:{...ARM(104,52),wa:22,lean:4,hx:1.4,fa:-4,pa:6,off:[116,88]},
 thief:{...ARM(118,24),wa:-10,lean:15,hx:2.6,cr:2.2,fa:-7,fb:6,pa:22,off:[70,-10]}};
/* 盾を持つ人の、奥の腕 */
for(const k of['sword','lance','axe']){const M=MOVE[k];if(M.w2){M.w2.sh=[36,-24];M.s2.sh=[116,66];M.f2.sh=[112,58]}M.i.sh=[74,-10];M.run.sh=[82,10];M.w.sh=[36,-24];M.s.sh=[116,66];M.f.sh=[112,58];M.s.sr=M.f.sr=10}MOVE.guard.sh=[28,-34];MOVE.guard.sr=-6;MOVE.hit.sh=[60,-40];MOVE.fall.sh=[96,40];
/* 馬上：腕と上体だけ */
const RIDE={lance:{i:{...ARM(100,46),wa:-6,lean:4},w:{...ARM(150,58),wa:-2,lean:-4,cape:8},s:{...ARM(46,4),wa:1,lean:19,cape:12},f:{...ARM(104,44),wa:-8,lean:6,cape:6},run:{...ARM(118,52),wa:-2,lean:15,cape:12}},
 /* 剣と斧は、構えて駆け寄り、振りかぶって斬り下ろす */
 sword:{i:{...ARM(98,10),wa:-64,lean:3},w:{...ARM(-62,-112),wa:-152,lean:-9,cape:8},s:{...ARM(26,16),wa:30,lean:21,cape:12},f:{...ARM(64,50),wa:62,lean:14,cape:6},run:{...ARM(92,-4),wa:-74,lean:13,cape:12}},
 axe:{i:{...ARM(100,14),wa:-58,lean:3},w:{...ARM(-70,-116),wa:-160,lean:-10,cape:8},s:{...ARM(4,2),wa:30,lean:23,cape:12},f:{...ARM(52,46),wa:74,lean:16,cape:6},run:{...ARM(94,0),wa:-66,lean:13,cape:12}},
 hit:{lean:-20,hd:-8,rear:.35},dodge:{lean:-16,rear:.7},guard:{...ARM(74,-20),lean:-4}};
if(typeof bdraw==='function')(()=>{
for(const k in MOVE)if(POSE[k]){POSE[k].i=MOVE[k].i;POSE[k].w=MOVE[k].w;POSE[k].s=MOVE[k].s}
const K=1.14,Z=K/.95,wait=sleep;
const rid=q=>RIG.of(q.u),heavy=q=>['bram','armor','goz'].includes(rid(q));
/* 胸の高さ（画面の単位）。突く武器はここへ向ける */
const chest=q=>(q.u.mt?51:47)*Z+(isFly(q.u)?15:0),textY=t=>GY-70*Z-(isFly(t.u)?6:0);
const aim=(q,t,p)=>{if(q.k!=='lance'&&!q.u.mt)return p;const h=chest(t)-(q.u.mt?46:51)*Z-(isFly(q.u)?7:0);return{...p,wa:p.wa-Math.max(-24,Math.min(24,h/(46*Z)*57))}};
/* 人物ごとの構え。馬上なら上体だけの値を重ねる */
const pose=(q,n)=>{const m=q.u.mt,r=(m&&RIDE[q.k])||{},b=MOVE[q.k]||MOVE.none,st=!m&&q.k==='sword'&&STY[RIG.of(q.u)]||{};const p=n==='i'?{...b.i,...st}:b[n]||MOVE[n]||b.i,o={...b.i,...st,...(r.i||{}),...p,...(m?r[n]||RIDE[n]||{}:{})};return o};
const to=(q,p,ms,o={})=>{const p0={...q.pose},x0=q.x,h0=q.hop||0;for(const k of['off','two'])if(p[k]===undefined)delete p0[k];
 return tween(ms,k=>{const e=o.in?k*k:o.line?k:k*(2-k);const n={};for(const a of new Set([...Object.keys(p0),...Object.keys(p)])){const u=p0[a],v=p[a];n[a]=Array.isArray(v)?v.map((z,i)=>(Array.isArray(u)?u[i]:z)+(z-(Array.isArray(u)?u[i]:z))*e):a==='two'?v:(u??0)+((v??0)-(u??0))*e}q.pose=n;if(o.x!==undefined)q.x=x0+(o.x-x0)*(o.lx?k:e);q.hop=o.arc?h0*(1-k)+Math.sin(k*Math.PI)*o.arc:o.hop!==undefined?h0+(o.hop-h0)*e:h0*(1-e)})};
const dust=(x,n,d=0)=>{const s=Math.random()*99;bfx(.42,(a,g)=>{for(let i=0;i<n;i++){const u=hash(i,s),r=(2.2+hash(i,s,2)*3)*(.5+a);g.globalAlpha=.42*(1-a);g.fillStyle='#d9ccac';g.beginPath();g.ellipse(x+(u-.5)*16+((u-.5)*22+d*14)*a,GY+1-hash(i,s,3)*7*a,r,r*.6,0,0,7);g.fill()}})};
/* 走る。足を交互に出して体を上下させる */
const run=async(q,x,ms)=>{const p=pose(q,'run'),d=Math.abs(x-q.x);await to(q,{...pose(q,'i'),cr:q.k==='sword'?1.6:3,lean:q.u.mt?6:12,fa:-8,pa:14,cape:0},80);dust(q.x,5,-q.dir);const x0=q.x,c=d/((q.u.mt?50:heavy(q)?20:27)*Z),A=heavy(q)?9:13;q.run=1;const from={...q.pose};let n1=0;
 await tween(ms,k=>{const e=k<.25?k*k*2:.125+(k-.25)*1.1667,h1=Math.floor(e*c*(q.u.mt?1.5:2)+.5);if(h1>n1){n1=h1;Snd.se(isFly(q.u)?'fly':q.u.mt?'hoof':'step')}const w=e*c*Math.PI*2,b=Math.min(1,k*6),n={};for(const a of Object.keys(p))n[a]=typeof p[a]==='number'?(from[a]??p[a])+(p[a]-(from[a]??p[a]))*b:p[a];
  Object.assign(n,q.u.mt?{run:b,gp:w}:{fa:-1+Math.cos(w)*A,ya:Math.max(0,-Math.sin(w))*9,pa:Math.max(0,-Math.sin(w))*46+8,fb:-2-Math.cos(w)*A,yb:Math.max(0,Math.sin(w))*9,pb:Math.max(0,Math.sin(w))*46+8,yh:-Math.cos(w)*16*b,ys:Math.cos(w)*22*b,cr:p.cr+Math.abs(Math.cos(w))*1.2});q.pose=n;q.x=x0+(x-x0)*Math.min(1,e);q.hop=q.u.mt?(RIG.has(q.u.id)?0:Math.abs(Math.sin(w*2))*6):Math.abs(Math.sin(w))*2.5});q.run=0;if(q.u.mt){delete q.pose.gp;q.pose.run=0}};
/* 後ろへ踏み替えて戻る（馬と重い鎧）。足が地面を滑らないよう、歩幅と進む距離を合わせる */
const back=async(q,x,ms)=>{const x0=q.x,d=Math.abs(x-x0),m=q.u.mt,p=pose(q,'i'),f0={...q.pose};q.run=1;
 await tween(ms,k=>{const e=k*k*(3-2*k),w=-e*Math.max(1,Math.round(d/((m?27:20)*Z)))*Math.PI*2,b=Math.min(1,k*5)*Math.min(1,(1-k)*6),n={};for(const a in p)n[a]=typeof p[a]==='number'&&typeof(f0[a]??0)==='number'?(f0[a]??0)+(p[a]-(f0[a]??0))*Math.min(1,k*3):p[a];
  Object.assign(n,m?{run:b*.62,trot:1,gp:w,lean:(n.lean||0)-3*b}:{fa:p.fa+Math.cos(w)*6*b,ya:Math.max(0,Math.sin(w))*4*b,fb:p.fb-Math.cos(w)*6*b,yb:Math.max(0,-Math.sin(w))*4*b,cr:1.2*b+(p.cr||0)});q.pose=n;q.x=x0+(x-x0)*e;q.hop=0});q.run=0;q.pose=pose(q,'i')};
/* 姿を消して別の場所に現れる（必殺で相手の後ろへ抜けたあと） */
const blink=async(q,x)=>{q.thru=0;q.gh=[];await tween(110,k=>{q.alpha=1-k});q.gh=null;q.x=x;q.pose=pose(q,'i');await tween(130,k=>{q.alpha=k})};
const home=async(q,ms=230)=>{q.front=0;if(q.thru)return blink(q,q.x0);const far=Math.abs(q.x-q.x0)>8,sd=q.k==='sword'&&!q.u.mt;if(far&&(q.u.mt&&!isFly(q.u)||heavy(q)))return back(q,q.x0,q.u.mt?560:620);if(far&&isFly(q.u)){await to(q,{...pose(q,'i'),lean:-6,pt:-9,flap:.9},200,{x:q.x+(q.x0-q.x)*.45,hop:16});return to(q,{...pose(q,'i'),pt:0},300,{x:q.x0,hop:0})}if(far){dust(q.x,3,q.dir);await to(q,{...pose(q,'i'),lean:-3,cr:.6,...(q.u.mt?{rear:.3}:{fa:-5,ya:3,pa:14,fb:4,yb:5,cape:-4})},ms,{x:q.x0,arc:sd?6:5,lx:1});dust(q.x,4);await to(q,{...pose(q,'i'),cr:sd?1.6:3},60)}await to(q,pose(q,'i'),110)};
/* 決めの姿（駆け足・突撃の1枚絵）を持つ騎馬。立ち姿から切り替え、間はぼかさない */
const keyed=q=>q.k==='lance'&&q.u.mt&&RIG.has(rid(q)+'-run')&&RIG.has(rid(q)+'-charge');
/* 駆け足。脚を集めた形から始め、伸びて、集めて、伸びたところで突撃へつなぐ */
const gallop=async(q,x,ms,big)=>{const I=pose(q,'i');q.run=1;if(big){await to(q,{...I,lean:-9,rear:1,cape:4},230);await wait(150)}await to(q,{...I,lean:12,rear:big?0:.18,cape:4},big?110:80,{x:q.x+q.dir*2});dust(q.x,7,-q.dir);const x0=q.x;let n=0;q.key={n:'run',ph:.55};
 await tween(ms,k=>{const e=k<.2?k*k*2.5:.1+(k-.2)*1.125;q.x=x0+(x-x0)*e;q.key={n:'run',ph:.55+k*1.4};const h=k>.62?2:k>.28?1:0;if(h>n){n=h;Snd.se('hoof');dust(q.x-q.dir*14,5,-q.dir)}});q.x=x};
/* 突撃。槍の先が相手の胸に届く所まで踏み込み、当たった形で止める */
const thrust=async(q,t,ms)=>{const x0=q.x,x1=t.x0-q.dir*(t.u.mt?72:75),h=(chest(t)-51.5+(t.u.mt?16:0))/71*57.3,am=-Math.max(-5,Math.min(t.u.mt?12:6,h));q.key={n:'charge',aim:am-5};Snd.se('swing');dust(q.x,8,-q.dir);await tween(ms,k=>{q.x=x0+(x1-x0)*k*(2-k)*1;q.key={n:'charge',aim:am-5*(1-k)}});q.key={n:'charge',aim:am}};
/* 突いたあと、槍を引き、前脚で受け止めて止まってから立ち姿に戻る */
const settle=async(q,ms)=>{const a=q.key.aim,x0=q.x,rc=RIG.has(rid(q)+'-recover');await tween(ms*(rc?.55:.45),k=>{q.key={n:'charge',aim:a+(9-a)*k,set:k*(rc?1:.8)};q.x=x0-q.dir*2*k});
 if(rc){/* 止まる姿の絵がある人 */dust(q.x+q.dir*22,8,q.dir);const b=RIG.has(rid(q)+'-recover-b');await tween(ms*(b?.9:1.35),k=>{const e=k*(2-k);q.key={n:'recover',rc:e*(b?.92:1)};q.x=x0-q.dir*(4+8*e)});if(b)await tween(ms*.8,k=>{q.key={n:'recover-b',rc:k*(2-k)};q.x=x0-q.dir*(12+3*k)})}
 else{dust(q.x+q.dir*16,7,q.dir);await tween(ms,k=>{const e=k*(2-k);q.key={n:'run',brk:e};q.x=x0-q.dir*(2+9*e)});await wait(35)}
 q.key=null;q.run=0;q.pose={...pose(q,'f'),lean:rc?(RIG.has(rid(q)+'-recover-b')?2:7):12,cape:rc?9:12,run:.18,gp:0}};
/* 武器の通り道に残る光 */
const swing=q=>{q.tr=[];q.sw=1};

/* 手本（clips.js）の動きを、その人の構えに重ねる。槍は構えからの差、剣と斧は手の通り道を写す
 * from 始めのコマ、w0 溜めきり、hit 当たり、end 終わり。w,s,f は溜め・振り・戻りの時間（ミリ秒） */
const CUT={lance:{from:0,w0:9.8,hit:14,end:40,w:330,s:85,f:420},up:{from:0,w0:8,hit:22,end:42,w:230,s:115,f:300},down:{from:8,w0:17,hit:26,end:47,w:230,s:110,f:300},axe:{from:4,w0:12,hit:23,end:45,w:320,s:110,f:360}};
/* 絵で見て分かるように足す分。槍は [中心のコマ, 前の幅, 後ろの幅, 上腕, 前腕, 武器, 傾き]、剣と斧は [中心のコマ, 前の幅, 後ろの幅, 手の前後, 手の上下, 武器, 傾き, 肩の回り, 腰の回り, 奥の手の前後, 上下] */
const ADD={lance:[[7,5,4,-14,-6,0,-8],[15,3,14,-12,-8,0,5]],up:[[8,8,6,-.1,.1,0,-9],[22,5,5,.15,0,0,2],[40,12,9,.12,-.12,0,-4]],down:[[14,10,8,-.98,-.62,-30,-6,-22,-14,.12,.62],[26,5,5,.3,-.05,0,0,14,12],[33,8,9,.35,.2,10,-22,8,6]],axe:[[11,9,6,-.1,-.1,0,-9,-34,-20],[24,5,14,0,0,0,0,30,24]]};
/* 人ごとの癖：v 速さ、st 踏み込みの深さ、tw 体のひねり、ln 上体の傾き */
const WAY={yuris:{},nagi:{v:.84,st:1.15,tw:1.1,ln:1.2},isane:{v:.95,st:.85,tw:.9,ln:.7},gareth:{v:1.08,st:.9,tw:.9,ln:.8},ragnar:{v:1.1,tw:1.1},bram:{v:1.15,st:.85,tw:.8,ln:.8},armor:{v:1.15,st:.85,tw:.8,ln:.8},goz:{v:1.12,st:.85,tw:.8,ln:.8},bandit:{v:1.05,ln:1.15}};
const way=q=>({v:1,st:1,tw:1,ln:1,...WAY[rid(q)]});
const bell=(i,[c,a,b])=>{const u=i<c?(c-i)/a:(i-c)/b;return u>=1?0:(1+Math.cos(u*Math.PI))/2},soft=z=>{z=Math.max(0,Math.min(1,z));return z*z*(3-2*z)},near=(t,r)=>t+360*Math.round((r-t)/360);
const frame=(L,i)=>{const n=L.length-1,a=Math.max(0,Math.min(n,Math.floor(i))),b=Math.min(n,a+1),u=Math.max(0,Math.min(1,i-a));return L[a].map((x,j)=>x+(L[b][j]-x)*u)};
/* 槍 */
const clipAt=(q,i)=>{const C=CLIPS.lance,n=C.length-1,a=Math.max(0,Math.min(n,Math.floor(i))),b=Math.min(n,a+1),v=frame(C,i),v0=C[0],I=pose(q,'i'),c=CUT.lance,y=way(q);
 const s=1-soft((i-c.from)/((c.hit-c.from)*.55)),e=soft((i-(c.hit+(c.end-c.hit)*.35))/((c.end-c.hit)*.65));
 const ang=(j,own)=>{const x=v[j]+(near(own,v0[j])-v0[j])*s;return x+(near(own,x)-x)*e},V=62,B=70,dl=v[5]-v0[5];
 const dz=(j)=>{const p=C[Math.max(0,a-1)],w=C[Math.min(n,b+1)];return Math.abs(w[j]-p[j])*V},g=1-e,lg=bell(i,[c.hit+1,4,c.end-c.hit])*.6;
 const o={...I,arm:ang(0,I.arm+24)-24,wa:ang(2,I.wa),lean:I.lean+dl*1.05*g,hx:(I.hx||0)+(v[6]-v0[6])*V*.8*g,cr:Math.max(0,(I.cr||0)+(v0[7]-v[7])*B*.6*g),ys:y.tw*(Math.asin(Math.max(-.95,Math.min(.95,(v[8]-v0[8])/.2)))*57.3*g+22*lg),yh:y.tw*(Math.asin(Math.max(-.95,Math.min(.95,(v[8]-v0[8])/.3)))*57.3*g+20*lg),
  fa:I.fa+(v[12]-v0[12])*V*.7*g-lg*5,fb:I.fb+(v[9]-v0[9])*V*.7*g+lg*3,ya:Math.min(5,dz(12)*.7),yb:Math.min(5,dz(9)*.7),pa:(I.pa||0)+lg*16,pb:Math.max(0,(v[11]-v0[11])*.6*g),cape:(I.cape||0)+Math.max(-3,Math.min(12,(i>c.hit-3&&i<c.hit+5?9:2)))*g};
 /* どちらかの足は必ず地面に着ける */{const m=Math.min(o.ya,o.yb);o.ya-=m;o.yb-=m}
 o.el=ang(1,I.el+I.arm-26)-(o.arm-26);
 for(const b of ADD.lance){const w=bell(i,b);o.arm+=b[3]*w;o.el+=(b[4]-b[3])*w;o.wa+=b[5]*w;o.lean+=b[6]*w}
 o.two=150;
 return o};
/* 剣（up 下から、down 肩から）と斧 */
const clip2=(q,k,i)=>{const L=CLIPS[k],C=CUT[k],v=frame(L,i),I=pose(q,'i'),y=way(q),D=180/Math.PI,e=soft((i-(C.hit+(C.end-C.hit)*.45))/((C.end-C.hit)*.55)),g=1-e;
 let[hx,hy,ox,oy,wx,wy,ln,px,py,tw,ys,yh]=v,wa=Math.atan2(wy,wx)*D;for(const A of ADD[k]){const w=bell(i,A);hx+=A[3]*w;hy+=A[4]*w;wa+=A[5]*w;ln+=A[6]*w;ys+=(A[7]||0)*w;yh+=(A[8]||0)*w;ox+=(A[9]||0)*w;oy+=(A[10]||0)*w}
 /* 腰は肩より少し先に回す */yh+=frame(L,i+2.5)[11]-v[11];
 /* 手の位置から、ひじの曲がりを逆算する。ひじは人の関節の向きにだけ曲がる */
 const ik=(x,y)=>{const d=Math.max(.42,Math.min(.985,Math.hypot(x,y)*1.08)),t=Math.atan2(y,x)*D,c=Math.acos(d)*D;return[t+c,t-c]},[u,f]=ik(hx,hy),O=ik(ox,oy),mixA=(x,own)=>{x=near(x,own);return x+(own-x)*e};
 /* 足：溜めで後ろ足に乗り、前の足を上げて大きく踏み込み、当たりで着地する */
 const s1=soft((i-C.from)/(C.w0-C.from)),st=soft((i-C.w0)/(C.hit-C.w0-1)),up=Math.sin(Math.PI*Math.max(0,Math.min(1,(i-C.w0+2)/(C.hit-C.w0+1)))),bk=s1*(1-st),fw=st*g;
 const o={...I,wa:mixA(wa,I.wa),lean:I.lean*e+ln*g*y.ln,ys:ys*g*y.tw,yh:yh*g*.9*y.tw,hx:(I.hx||0)-4.5*bk+2.6*fw*y.st,cr:(I.cr||0)*(1-fw)+1.5*bk+3*fw,fa:I.fa-1*bk-8*fw*y.st,pa:(I.pa||0)*(1-bk)+24*fw,fb:I.fb-1*bk+6*fw*y.st,yb:4.5*up*g,pb:0,ya:0,cape:(I.cape||0)+(i>C.w0?6*fw+4*up:-1)};
 const U=mixA(u,I.arm+24),W=near(f,U);o.arm=U-24;o.el=(W+(near(I.arm-26+I.el,W)-W)*e)-(o.arm-26);
 if(k==='axe'){o.two=-60;delete o.off}else{const J=I.off||[122,70];o.off=[mixA(O[0],J[0]),mixA(O[1],J[1])];delete o.two}
 return o};
/* 手本の i0 コマ目から i1 コマ目までを ms かけて動かす。mix は前の姿勢からなじませる長さの割合 */
const play=(q,k,i0,i1,ms,o={})=>{const x0=q.x,p0={...q.pose};return tween(ms,t=>{const e=o.in?t*t*(1.6-.6*t):o.out?1-(1-t)*(1-t):t,i=i0+(i1-i0)*e,p=k==='lance'?clipAt(q,i):clip2(q,k,i);if(o.mix&&t<o.mix){const w=t/o.mix;for(const a in p)if(typeof p[a]==='number'){const u=p0[a]??0,v=a==='wa'?near(p[a],u):p[a];p[a]=u+(v-u)*w}}q.pose=p;if(o.x!==undefined)q.x=x0+(o.x-x0)*e;q.hop=0})};
/* 手本で動く攻撃。馬上と必殺は使わない。back 溜めの間合い、fwd 当たりの踏み込み */
const CLIPPED={sword:{back:16,fwd:-1},lance:{back:13,fwd:3},axe:{back:19,fwd:-7}};
const cutBy=async(q,n,fast)=>{const k=q.k==='sword'?q.sn%2?'up':'down':q.k,C=CUT[k],g=CLIPPED[q.k],v=way(q).v;q.clip=k;await play(q,k,C.from,C.w0,C.w*v*fast,{out:1,mix:k==='lance'?.3:.45,x:n-q.dir*g.back*Z});if(k==='lance')dust(q.x,3,-q.dir);swing(q);Snd.se('swing');await play(q,k,C.w0,C.hit,C.s*v,{in:1,x:n+q.dir*g.fwd*Z});if(k!=='lance')dust(q.x+q.dir*10*Z,k==='axe'?8:4,-q.dir)};
MOVE.clip=(q,k,i)=>k==='lance'?clipAt(q,i):clip2(q,k,i);MOVE.cut=CUT;/* 検査で使う */

const colorOf=w=>({fire:'#ffb060',light:'#fff0a0',dark:'#b080ff',staff:'#a0ffe0'})[w.t]||'#fff080';
/* 術の絵。四角い粒をやめ、舌の形の炎・枝分かれする雷・渦・光の柱・闇の渦を、線画に合う落ち着いた色で描く */
const fade=(a,i=.12,o=.3)=>Math.min(1,a/i)*Math.min(1,(1-a)/o),glow=(g,x,y,r,c,al)=>{const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,c);G.addColorStop(1,c+'00');g.globalAlpha=al;g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)};
/* 根元が丸く先のとがった炎の舌 */
const tongue=(g,x,y,w,h,s)=>{g.beginPath();g.moveTo(x+s,y-h);g.bezierCurveTo(x+s*.2+w*.35,y-h*.62,x+w*.95,y-h*.42,x+w*.62,y-h*.1);g.quadraticCurveTo(x,y+h*.09,x-w*.62,y-h*.1);g.bezierCurveTo(x-w*.95,y-h*.4,x-w*.05,y-h*.5,x+s,y-h);g.closePath()};
/* 両端または先が細くなる筆の線。P 点の並び、w 太さ、k 0 先だけ細い / 1 両端が細い */
const brush=(g,P,w,k)=>{const L=[],R=[],n=P.length-1;P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,v=i/n,t=w/2*(k?Math.sin(v*Math.PI):1-v*v),X=-(b[1]-a[1])/d*t,Y=(b[0]-a[0])/d*t;L.push([p[0]+X,p[1]+Y]);R.unshift([p[0]-X,p[1]-Y])});g.beginPath();[...L,...R].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
const ember=(g,x,a,n,w,h,c)=>{for(let i=0;i<n;i++){const v=(a*1.35+hash(i,31))%1,z=(1-v)*1.5+.5;g.globalAlpha=(1-v)*fade(a,.1,.25);g.fillStyle=c[i%c.length];g.beginPath();g.arc(x+(hash(i,32)-.5)*w*(1-v*.35)+Math.sin(v*8+i)*3,GY-6-v*h,z,0,7);g.fill()}};
Object.assign(MFX,{
 fire(x,big){const R=(big?1.5:1)*Z,N=big?15:11;bfx(big?1.05:.85,(a,g)=>{const s=fade(a,.18,.4);glow(g,x,GY-26*R,70*R,'#ffb45a',.45*s);/* 地面に映る光 */g.save();g.translate(x,GY+1);g.scale(1,.2);glow(g,0,0,64*R*s+1,'#ffc46a',.7*s);g.restore();
  /* 薄い煙 */for(let i=0;i<7;i++){const v=(a*.9+hash(i,47))%1;glow(g,x+(hash(i,48)-.5)*34*R+Math.sin(v*4+i)*5,GY-30*R-v*58*R,(9+v*15)*R,'#6d5a52',.24*Math.sin(v*Math.PI)*s)}
  /* 外側ほど薄い炎を重ねて、輪郭をぼかす */
  for(const[c,k,al,m]of[['#b5482c',1.16,.13,0],['#b5482c',1.05,.2,0],['#c2532f',.92,.34,0],['#e0803a',.78,.3,1],['#ea9443',.64,.45,1],['#f6bd62',.46,.5,2],['#fbd98c',.34,.6,2],['#fff1cb',.2,.75,2]]){g.fillStyle=c;g.globalAlpha=al*Math.min(1,s*1.4);for(let i=0;i<N;i++){const u=(i/(N-1)-.5)*2,t=a*15+i*2.1,h=(68-Math.abs(u)*40+hash(i,41)*20)*R*s*(.8+.2*Math.sin(t))*(k*.62+.38),w=(7+hash(i,42)*5)*R*(k*.8+.2);tongue(g,x+u*21*R*(k*.35+.65),GY+3-Math.abs(u)*1.5,w,h*(m===2?.8:1),Math.sin(t*.8)*8*R);g.fill()}}
  ember(g,x,a,big?34:22,62*R,96*R,['#ffd98a','#f0944a'])})},
 thunder(x){bfx(.55,(a,g)=>{const k=Math.floor(a*9),on=k%3!==2,s=1-a;glow(g,x,GY-20,54,'#d9ccff',.55*s);if(on){const P=[[x+(hash(k,1)-.5)*26,-6]];for(let i=1;i<9;i++)P.push([x+(hash(k,i+3)-.5)*30*(1-i/9),i*GY/8]);const path=Q=>{g.beginPath();Q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()},B2=[2,4,5].map(i=>{const d=hash(k,i+20)>.5?1:-1,p=P[i];return[p,[p[0]+d*11,p[1]+11],[p[0]+d*15,p[1]+22],[p[0]+d*25,p[1]+31]]});g.lineJoin='miter';g.lineCap='round';for(const[c,w,al]of[['#7f6bc4',8,.35],['#c9bcff',4,.8],['#fffbe6',1.8,1]]){g.strokeStyle=c;g.globalAlpha=al;g.lineWidth=w;path(P);g.lineWidth=w*.5;B2.forEach(path)}}
  g.strokeStyle='#e6dcff';for(let i=0;i<2;i++){g.globalAlpha=.7*s;g.lineWidth=1.4;g.beginPath();g.ellipse(x,GY,8+a*(26+i*14),2+a*(5+i*3),0,0,7);g.stroke()}for(let i=0;i<9;i++){const o=hash(i,51)*6.28,r=a*(16+hash(i,52)*24);g.globalAlpha=s;g.beginPath();g.moveTo(x+Math.cos(o)*r,GY-Math.abs(Math.sin(o))*r);g.lineTo(x+Math.cos(o)*(r+5),GY-Math.abs(Math.sin(o))*(r+5));g.stroke()}});if(!CALM){B.flash=.4;B.flashC='#e8e0ff';setTimeout(()=>{B.flash=0},80)}},
 wind(x,dir){bfx(.75,(a,g)=>{const s=fade(a,.15,.35);g.lineCap='round';/* 足元が細い、らせんの風 */for(let i=0;i<13;i++){const v=(i+hash(i,37)*.6)/13,r=(9+v*24+hash(i,39)*6)*(.6+.4*s),o=a*(13+hash(i,38)*5)*dir+i*2.4,X=x+Math.sin(a*9+v*3)*3,P=[];for(let j=0;j<=14;j++){const q=j/14,p=o+q*(2.6+hash(i,40)*1.8)*dir;P.push([X+Math.cos(p)*r,GY-5-v*70+Math.sin(p)*r*.27-q*7])}for(const[c,w,al]of[['#5f8f78',5.6,.5],['#eaf7e6',3,.95]]){g.fillStyle=c;g.globalAlpha=al*s;brush(g,P,w,1)}}
  for(let i=0;i<11;i++){const v=(a*1.2+hash(i,33))%1,o=a*13+i*1.7;g.save();g.translate(x+Math.cos(o)*(10+v*24),GY-6-v*72+Math.sin(o)*5);g.rotate(o*1.3);g.globalAlpha=(1-v)*s;g.fillStyle=i%2?'#8fae72':'#c9c48c';g.beginPath();g.ellipse(0,0,3.1,1.3,0,0,7);g.fill();g.restore()}})},
 light(x){bfx(.85,(a,g)=>{const s=fade(a,.2,.35),W=26*s;/* 上から差す光。端はぼかす */for(const[w,c,al]of[[2,'255,232,160',.34],[1.15,'255,244,206',.42],[.4,'255,255,250',.4]]){const G=g.createLinearGradient(x-W*w,0,x+W*w,0);G.addColorStop(0,`rgba(${c},0)`);G.addColorStop(.5,`rgba(${c},${al})`);G.addColorStop(1,`rgba(${c},0)`);g.globalAlpha=s;g.fillStyle=G;g.beginPath();g.moveTo(x-W*w*.7,0);g.lineTo(x+W*w*.7,0);g.lineTo(x+W*w,GY+2);g.lineTo(x-W*w,GY+2);g.closePath();g.fill()}
  g.save();g.translate(x,GY+1);g.scale(1,.27);g.strokeStyle='#ffe9ab';g.globalAlpha=.95*s;for(const[r,w]of[[33,2.6],[25,1.2]]){g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.rotate(a*1.6);g.lineWidth=1.8;for(let i=0;i<8;i++){const o=i*Math.PI/4;g.beginPath();g.moveTo(Math.cos(o)*25,Math.sin(o)*25);g.lineTo(Math.cos(o)*33,Math.sin(o)*33);g.stroke()}g.restore();
  for(let i=0;i<12;i++){const v=(a*.9+hash(i,72))%1,X=x+(hash(i,71)-.5)*62,Y=GY-v*82,z=(2+hash(i,73)*2.4)*Math.sin(v*Math.PI);g.globalAlpha=s;g.fillStyle='#fffbe4';g.beginPath();for(let j=0;j<8;j++){const o=j*Math.PI/4,r=j%2?z*.26:z*1.3;g.lineTo(X+Math.cos(o)*r,Y+Math.sin(o)*r)}g.closePath();g.fill()}})},
 dark(x){bfx(.9,(a,g)=>{const s=fade(a,.2,.3),y=GY-32,R=27*s;glow(g,x,y,58,'#4a2f63',.6*s);/* 引き込まれる煙の腕 */for(let i=0;i<7;i++){const o=i*.898+a*5.4,L=50*(1-a*.3);const P=[],l=L*(.82+hash(i,83)*.36);for(let j=0;j<=14;j++){const q=j/14,r=R*.5+(l-R*.5)*q,p=o+q*2.1;P.push([x+Math.cos(p)*r,y+Math.sin(p)*r*.82])}for(const[c,w,al]of[['#2a1738',15,.85],['#7d4f9c',5,.75]]){g.fillStyle=c;g.globalAlpha=al*s;brush(g,P,w*s,0)}}
  const G=g.createRadialGradient(x,y,0,x,y,R+.1);G.addColorStop(0,'#0e0716');G.addColorStop(.78,'#1c0f29');G.addColorStop(1,'#6b3f86');g.globalAlpha=.95*s;g.fillStyle=G;g.beginPath();g.arc(x,y,R*.86,0,7);g.fill();g.strokeStyle='#c07ab8';g.lineWidth=1.3;g.globalAlpha=.8*s;g.beginPath();g.arc(x,y,R*.86,a*8,a*8+3.9);g.stroke();
  for(let i=0;i<14;i++){const v=(a*1.2+hash(i,81))%1,o=i*2.4+a*4,r=(1-v)*54;g.globalAlpha=v*s;g.fillStyle=i%3?'#8a5aa8':'#d58ab8';g.beginPath();g.arc(x+Math.cos(o)*r,y+Math.sin(o)*r*.82,1.5,0,7);g.fill()}})},
 heal(x){bfx(1,(a,g)=>{const s=fade(a,.18,.35);glow(g,x,GY-30,46,'#bfeccb',.5*s);g.save();g.translate(x,GY+1);g.scale(1,.27);g.strokeStyle='#d9f4d8';g.lineWidth=2.2;g.globalAlpha=.9*s;g.beginPath();g.arc(0,0,14+a*16,0,7);g.stroke();g.restore();for(let i=0;i<13;i++){const v=(a*.95+hash(i,5))%1,o=v*5+i*1.9,X=x+Math.cos(o)*(20-v*6),Y=GY-4-v*68;g.save();g.translate(X,Y);g.rotate(Math.sin(o)*.8);g.globalAlpha=Math.sin(v*Math.PI)*s;g.fillStyle=i%3?'#a9dcae':'#fff6cf';g.beginPath();g.moveTo(0,-4);g.quadraticCurveTo(3.1,0,0,4);g.quadraticCurveTo(-3.1,0,0,-4);g.fill();g.restore()}})}});
const circle=(q,c)=>bfx(.62,(a,g)=>{const s=Math.min(1,a*4)*(a>.75?(1-a)*4:1);g.save();g.translate(q.x,GY+1);g.scale(1,.26);g.globalAlpha=.85*s;g.strokeStyle=c;for(const[r,w]of[[25,1.6],[19,.8]]){g.lineWidth=w*1.6;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.rotate(a*2.4);g.lineWidth=1.2;for(const o of[0,Math.PI/3]){g.beginPath();for(let i=0;i<3;i++)g.lineTo(Math.cos(o+i*2.094)*19,Math.sin(o+i*2.094)*19);g.closePath();g.stroke()}g.restore();for(let i=0;i<16;i++){const v=(a*1.5+hash(i,91))%1;g.globalAlpha=(1-v)*s;g.fillStyle=c;const z=1+hash(i,93)*1.4;g.fillRect(q.x+(hash(i,92)-.5)*46,GY-v*54,z,z*1.6)}});
/* 当たった所に出す、短い筆の線の火花 */
const burst=(x,y,n,c,r=1)=>{const s0=Math.random()*99;bfx(.24,(a,g)=>{const o=1-a;glow(g,x,y,(13+a*9)*r,c.length===7?c:'#fff2c0',.6*o);for(let i=0;i<n;i++){const u=(i+hash(i,s0)*.9)/n*6.28,l=(6+hash(i,s0,2)*20)*r,p=.45+a*.9;g.globalAlpha=o;g.fillStyle=i%3?c:'#ffffff';brush(g,[0,.25,.5,.75,1].map(v=>[x+Math.cos(u)*l*(p+v*.55),y+Math.sin(u)*l*(p+v*.55)*.85]),(1.5-a)*Math.sqrt(r),1)}})};
/* 打たれた側。軽い当たりは上体が揺れ、重い当たりは足を踏み替えて下がる。武器と腕は体より遅れて動く */
const hurt=async(q,t,e)=>{const hv=e.crit||e.dmg>=8,m=t.u.mt,I=pose(t,'i'),H=pose(t,'hit'),sw=t.k==='bow'||t.k==='magic'?0:1;
 if(e.dmg&&!e.sk.includes('shield')){const lag=(v,z)=>({arm:(v.arm||0)+16*z*sw,wa:(v.wa||0)+20*z*sw});
  await to(t,{...H,...lag(H,-.5),lean:hv?-24:-15,...(m?{rear:hv?.8:.4,run:0}:{fa:hv?-12:-9,fb:hv?1:3,yb:hv?5:2,pb:0})},60,{x:t.x0-t.dir*(hv?9:5)*Z});dust(t.x,3,-t.dir);
  if(t.hp<=0){await wait(e.crit?90:40);if(!m)await to(t,pose(t,'fall'),250,{in:1});return}
  if(hv&&!m)await to(t,{...H,...lag(H,1),lean:-10,cr:2.4,fa:-3,ya:4,fb:-6,off:[60,20]},130,{x:t.x0-t.dir*20*Z});else await to(t,{...H,...lag(H,1),lean:m?-8:-6,...(m?{rear:.1}:{cr:2,fa:-7,fb:2})},110);
  await to(t,{...I,...lag(I,.6),lean:9,cr:(I.cr||0)+1.6,...(m?{rear:0}:{fa:hv?-9:I.fa,ya:hv?3:0,fb:(I.fb||0)+1})},130,{x:t.x0-t.dir*(hv?9:0)*Z});await to(t,I,200,{x:t.x0})}
 else{const G=pose(t,'guard');await to(t,G,45,{x:t.x0-t.dir*2});await to(t,{...G,lean:(G.lean||0)-5,sh:[44,-22]},90,{x:t.x0-t.dir*7*Z});await wait(60);await to(t,I,190,{x:t.x0})}};
const evade=async t=>{await to(t,pose(t,'dodge'),150,{x:t.x0-t.dir*24,arc:t.u.mt?4:9,lx:1});dust(t.x,4,-t.dir);await to(t,{...pose(t,'i'),cr:2.4,lean:9},70);await wait(60);await to(t,pose(t,'i'),190,{x:t.x0})};
const nm=k=>D.skills[k].n;
/* 矢・投げ槍・投げ斧。胸から胸へ、浅い弧で飛ぶ */
missile=async(q,t,kind)=>{const x0=q.x+q.dir*18*Z,x1=t.x+t.dir*5,y0=GY-chest(q)-4,y1=GY-chest(t),ms=kind==='bow'?210:330,h=kind==='bow'?4:16;bfx(ms/1000*1.02,(a,g)=>{const v=Math.min(1,a),x=x0+(x1-x0)*v,y=y0+(y1-y0)*v-Math.sin(v*Math.PI)*h,vy=(y1-y0)-Math.cos(v*Math.PI)*Math.PI*h;g.save();g.translate(x,y);g.scale(q.dir,1);g.rotate(kind==='axe'?a*13:Math.atan2(vy,Math.abs(x1-x0)));g.lineCap='round';
 const ln=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()},pg=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
 if(kind==='bow'){g.globalAlpha=.3;ln('#fffbea',.7,[-40,0],[-20,0]);g.globalAlpha=1;ln('#4a3426',1.5,[-19,0],[0,0]);ln('#a07a50',.7,[-19,0],[0,0]);pg('#4a4642',[-1,-1.7],[5,0],[-1,1.7]);pg('#d5dade',[0,-.9],[3.8,0],[0,.9]);pg('#a8493c',[-20,0],[-23,-2.2],[-17,-2],[-14,0]);pg('#8a3a30',[-20,0],[-23,2.2],[-17,2],[-14,0])}
 else if(kind==='axe'){ln('#4a3426',2.6,[-10,0],[10,0]);ln('#8d6844',1.4,[-10,0],[10,0]);pg('#4a4642',[5,-1],[3,-9.5],[13,-8.5],[11,-1]);pg('#cfd4d6',[6,-2],[4.4,-8.4],[11.8,-7.6],[10,-2])}
 else{ln('#4a3426',2.4,[-26,0],[16,0]);ln('#a07a50',1.2,[-26,0],[16,0]);pg('#4a4642',[15,-2.4],[27,0],[15,2.4]);pg('#d5dade',[16,-1.4],[25,0],[16,1.4])}
 g.restore()});await wait(ms)};
playStrike=async(q,t,e,log)=>{/* 前のやられの動きが終わってから始める */if(q.act)await q.act;if(t.act)await t.act;q.act=t.act=null;q.front=1;t.front=0;const w=q.w,ranged=log.n>=2,I=pose(q,'i');let fxk=w.t;if(q.k==='sword'&&ranged)fxk='magic';const magic=q.k==='magic'||fxk==='magic',mt=q.u.mt||t.u.mt,near=t.x0-q.dir*Z*((q.k==='lance'&&!q.u.mt&&RIG.has(rid(q))?17:0)+(q.u.mt?(t.u.mt?60:54)-(q.k==='sword'?7:q.k==='axe'?11:0):t.u.mt?58:q.k==='lance'?51:q.k==='axe'?39:43)),fast=e.sk.includes('astra')||q.combo?.7:1;
 for(const s of e.sk)if(['adept','astra','luna','wrath'].includes(s)){blabel(q,nm(s));await to(q,{...I,cr:(I.cr||0)+3},120);await wait(140);break}
 const lunge=async(n)=>{const c=e.crit?1:0;
  /* 溜め → 踏み込み → 打ち抜き → 残心 */
  if(keyed(q)){if(!q.key){await to(q,{...pose(q,'w'),rear:.35},130*fast,{x:t.x0-q.dir*100});q.run=1}if(c)await wait(60);return thrust(q,t,c?80:100)}
  if(q.k==='sword')q.sn=(q.sn??(['isane','nagi'].includes(rid(q))?0:1))+1;
  if(CLIPPED[q.k]&&!q.u.mt&&!c)return cutBy(q,n,fast);
  if(q.k==='lance'||q.u.mt){const fly=isFly(q.u),mt=q.u.mt,S0=aim(q,t,pose(q,'s'));await to(q,{...pose(q,'w'),...(fly?{flap:.1,pt:-8}:mt?{run:.5,gp:1.2}:{})},(c?190:mt?90:120)*fast,fly?{hop:c?30:22,x:n-q.dir*26*Z}:mt?{x:n-q.dir*10*Z}:{});if(c)await wait(140);swing(q);Snd.se('swing');dust(q.x,mt?6:3,-q.dir);await to(q,{...S0,...(fly?{flap:.95,pt:9,run:.5}:mt?{run:.35,gp:2.6}:{})},fly?110:75,{x:n+q.dir*4,hop:fly?-8:0,in:1})}
  else if(q.k==='sword'){/* 剣：跳ばずに踏み込み、下から、上からと交互に斬る。必殺は残像を引いて相手の後ろまで駆け抜ける */
   const v=q.sn%2?'':'2';q.cut=v;await to(q,pose(q,'w'+v),(c?170:120)*fast,{x:n-q.dir*(c?26:15)*Z,hop:0});if(c){await wait(230);q.gh=[];q.thru=1}dust(q.x,c?7:3,-q.dir);swing(q);Snd.se('swing');await to(q,pose(q,'s'+v),c?95:75,{x:c?Math.max(27,Math.min(293,t.x+q.dir*42*Z)):n+q.dir*3,hop:0,in:!c,lx:c});if(c){dust(q.x,6,q.dir);const X=t.x,D=q.dir;bfx(.34,(a,g)=>{const l=Math.min(1,a*3.2),o=1-a;for(const[w,k]of[['#ffe9ae',7],['#ffffff',3]]){g.globalAlpha=o;g.fillStyle=w;brush(g,[...Array(9)].map((_,i)=>{const u=(i/8-.5)*2*l;return[X+u*56*D,GY-42-u*20]}),k*o+.6,1)}});await wait(60)}}
  else{await to(q,{...pose(q,'w'),cr:4,ya:0,yb:0,lean:4},80*fast,{hop:0});dust(q.x,3,-q.dir);await to(q,pose(q,'w'),(c?230:150)*fast,{x:n-q.dir*11*Z,hop:c?16:7});if(c)await wait(110);swing(q);Snd.se('swing');await to(q,pose(q,'s'),70,{x:n,hop:0,in:1});dust(q.x,q.k==='axe'?9:5);if(q.k==='axe'){B.shake=3;setTimeout(()=>{B.shake=0},120)}}};
 if(magic){const c=colorOf(w);circle(q,c);/* 掲げた手に光が集まる */
  bfx(.56*fast,(a,g)=>{const r=RIG.of(q.u),p=RIG.has(r)&&RIG[r].cast&&q.tv;if(!p)return;const s=Math.min(1,a*1.6)*(a>.9?(1-a)*10:1),R=9*s+Math.sin(a*40)*.6,G=g.createRadialGradient(p[0],p[1],0,p[0],p[1],R*1.9+.1);G.addColorStop(0,'#fffdf0');G.addColorStop(.35,c);G.addColorStop(1,'rgba(255,220,160,0)');g.globalAlpha=.95;g.fillStyle=G;g.beginPath();g.arc(p[0],p[1],R*1.9+.1,0,7);g.fill();for(let i=0;i<9;i++){const r=(1-(a*2+hash(i,7))%1)*20,o=i*.7+a*4;g.globalAlpha=.8*s;g.fillStyle=c;g.fillRect(p[0]+Math.cos(o)*r,p[1]+Math.sin(o)*r,1.4,1.4)}});
  await to(q,pose(q,q.k==='magic'?'w':'i'),240*fast);await wait(300*fast);await to(q,pose(q,'s'),90,{in:1});dust(q.x,3,-q.dir);
  const id=q.wid,ty=id==='thunder'||id==='boltsword'?'thunder':id==='wind'?'wind':id==='volcan'||id==='meteor'?'fire2':w.t==='light'?'light':w.t==='dark'?'dark':'fire';
  /* 手のひらから光の玉を飛ばしてから、相手の足元で術が立ち上がる */
  if(!['thunder','light','fire2'].includes(ty)){const x0=q.x+q.dir*24,x1=t.x;bfx(.2,(a,g)=>{const y=GY-46;for(let i=8;i>=0;i--)glow(g,x0+(x1-x0)*Math.max(0,a-i*.045),y+Math.sin(a*14+i)*1.4,13-i*1.1,c,.62*(1-i/10));glow(g,x0+(x1-x0)*a,y,6,'#fffbea',1)});await wait(190)}
  Snd.se(ty==='fire2'?'fire':ty);if(ty==='fire2'){MFX.fire(t.x,true);B.shake=5;setTimeout(()=>{B.shake=0},420)}else MFX[ty](t.x,ty==='wind'?q.dir:0);await wait(ty==='thunder'?130:300)}
 else if(q.k==='bow'){await to(q,pose(q,'w'),330*fast);await wait((e.crit?300:170)*fast);q.pose=pose(q,'s');Snd.se('bow');dust(q.x,2,-q.dir);await missile(q,t,'bow');to(q,pose(q,'f'),160)}
 else if(ranged){await to(q,{...pose(q,'w'),...ARM(-140,-60),wa:w.t==='lance'?-4:-150,lean:-14,cr:5,fa:-10,ya:0,pa:0,fb:5,yb:6,off:[15,-10],two:undefined},260);await wait(80);Snd.se('swing');await to(q,{...pose(q,'s'),...ARM(14,10),nw:1,two:undefined},80,{in:1});dust(q.x,3,-q.dir);q.pose.nw=1;await missile(q,t,w.t)}
 else{if(q.thru)await blink(q,near-q.dir*24);const gap=Math.abs(q.x-near),dash=q.k==='sword'&&!q.u.mt;if(gap>26||gap>14&&!dash){const st=near-q.dir*Z*(q.u.mt?16:q.k==='lance'?4:22);if(dash)q.gh=[];if(keyed(q))await gallop(q,t.x0-q.dir*98,Math.max(300,Math.abs(q.x-t.x0+q.dir*98)*4.4)*fast,e.crit);else await run(q,st,Math.max(150,gap*(q.u.mt?3.4:dash?2.1:heavy(q)?4.6:3))*fast);if(dash)q.gh=null}else if(q.combo)await to(q,{...I,cr:dash?.6:3,lean:-3},90,{x:near-q.dir*12,arc:dash?0:4});await lunge(near)}
 let act;if(e.hit){const sh=e.sk.includes('shield');
  const X=t.x+t.dir*(t.u.mt?5:4),Y=GY-chest(t);
  if(sh||e.dmg===0){if(sh)blabel(t,nm('shield'));Snd.se('clang');burst(t.x+t.dir*17*Z,GY-44*Z-(isFly(t.u)?15:0),8,'#dfe6ea',.9);btext(t.x,textY(t),sh?'0':'ノーダメージ','#e4e8ee',sh?20:13)}
  else{if(e.crit&&!CALM){B.flash=.55;B.flashC='#fff6e0';B.zoom=1.1;B.zx=t.x-160}if(!e.fin)Snd.se(e.crit?'crit':'hit');if(!magic)burst(X,Y,e.crit?15:9,e.crit?'#ffd060':'#fff0b8',e.crit?1.7:1.1);btext(t.x,textY(t)+(e.fin&&!CALM?26:0),e.crit?`必殺 ${e.dmg}`:String(e.dmg),e.crit?'#ffd98a':'#fff8e8',(e.crit?25:22)*(e.fin&&!CALM?.76:1));t.flash=1;B.shake=e.crit?9:Math.min(5,1.5+e.dmg/5);setTimeout(()=>{t.flash=0;B.flash=0},60);setTimeout(()=>{B.shake=0;B.zoom=1},e.crit?320:160);if(e.fin)await finish(t)}
  t.hp=e.a?e.hpD:e.hpA;setHp(t);/* 当たった瞬間だけ両者を止める */const stop=magic?0:e.crit?130:70;act=(async()=>{if(stop)await wait(stop);await hurt(q,t,e)})()}
 else{if(e.sk.includes('miracle'))blabel(t,nm('miracle'));Snd.se('miss');btext(t.x-t.dir*12,textY(t),'MISS','#e0e8f0',17);act=evade(t)}
 if(!magic&&q.k!=='bow'&&!ranged){await wait(e.hit?(e.crit?150:85):15);if(q.key)await settle(q,e.crit?220:180);else if(q.clip){const k=q.clip,C=CUT[k];q.clip=0;await play(q,k,C.hit,C.end,C.f*way(q).v,{out:k!=='lance'})}else await to(q,pose(q,'f'+(q.k==='sword'&&!q.u.mt&&q.cut||'')),q.k==='axe'?170:q.u.mt?150:120);q.gh=null}
 /* 倒れるときと必殺だけ最後まで見せる。ふだんは、受け手が立て直す間に攻め手が戻り始める */
 if(t.hp<=0||e.crit||magic||q.k==='bow'||ranged||e.heal||e.broke)await act;else t.act=act;
 if(e.hit&&e.heal){q.hp=e.a?e.hpA:e.hpD;setHp(q);blabel(q,nm('sol'));btext(q.x,textY(q),'+'+e.heal,'#90f0b0');MFX.heal(q.x);Snd.se('heal');await wait(300)}if(e.hit&&e.psn)btext(t.x,GY-44,'毒','#d090f0',15);
 if(e.broke){btext(q.x,GY-48,e.broke+'が壊れた','#ffb090',12);await wait(420)}
 await wait((e.crit?150:60)*fast)};
/* 本体の一場面の流れはそのまま使い、立ち位置・戻り方・倒れ方だけ差し替える */
const MA=moveA;moveA=(q,ps,ms,x,ease)=>{if(x!==undefined&&x===q.x0&&ps===POSE[q.k].i)return home(q);return MA(q,{...pose(q,'i'),...ps},ms,x,ease)};
const AC=actor;actor=(u,wid,x,dir,hp)=>{const q=AC(u,wid,x,dir,hp);const far=Math.abs(x-160);if(far===62||far===78){q.x=q.x0=160+Math.sign(x-160)*(far===62?(u.mt?96:90):102)}q.pose=pose(q,'i');return q};
/* 地面を広く見せる背景。奥の景色はぼかし、手前の地面は細かく描く */
bgFor=()=>{const c=chap(),o=cv2(1280,720),g=o.getContext('2d'),sc=S.indoor||(S.ch===7&&field('p').some(u=>u.y<11))?(c.scene==='dungeon'?'dungeon':'castle'):c.scene,ind=sc==='dungeon'||sc==='castle',H=84*4;g.imageSmoothingQuality='high';const im=scene(sc);
 /* 描いた背景は、足元の地面までそのまま使う。水路は手前が水なので、石の床を重ねる */
 const pl=ART.place(sc);if(ART.scenes[pl]&&pl!=='waterway'){const W=1408,h1=W*im.height/im.width,Y=Math.round(GY*4+8-h1*.8),X=(1280-W)/2,a=cv2(480,270),q=a.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(im,0,0,480,270);
  /* 人物が目立つよう、少しなじませて淡くする */
  g.drawImage(a,0,268,480,2,X,Y+h1-2,W,722-Y-h1);g.drawImage(a,X,Y,W,h1);g.globalAlpha=.55;g.drawImage(im,X,Y,W,h1);g.globalAlpha=1;g.fillStyle=ind?'rgba(120,104,96,.14)':'rgba(240,226,192,.14)';g.fillRect(0,0,1280,720);/* 終章の城内は、外の赤い空の色を少し映す */if(c.night===2&&sc!==c.scene){g.globalCompositeOperation='multiply';g.fillStyle='#ecc4b8';g.fillRect(0,0,1280,720)}return o}
 /* 奥の景色は粗い点が見えないようになじませ、薄い絵の具と紙の目を重ねる */
 {const w=240,h0=Math.round(w*im.height/im.width),a=cv2(w,h0),b=cv2(w*3,h0*3),p=a.getContext('2d'),q=b.getContext('2d');p.imageSmoothingQuality=q.imageSmoothingQuality='high';p.drawImage(im,0,0,w,h0);q.drawImage(a,0,0,w*3,h0*3);const Y=(ind?-46:-52)*4,h1=1280*im.height/im.width;g.drawImage(b,0,Y,1280,h1);g.globalAlpha=.5;g.drawImage(im,0,Y,1280,h1);g.globalAlpha=1;
  g.fillStyle=ind?'rgba(120,104,96,.16)':'rgba(240,226,192,.13)';g.fillRect(0,0,1280,H);for(let i=0;i<34;i++){const x=hash(i,61)*1280,y=hash(i*7+3,62)*H,r=60+hash(i,63)*150,G=g.createRadialGradient(x,y,0,x,y,r),c=hash(i,64)>.5?'255,246,222':'120,112,118';G.addColorStop(0,`rgba(${c},.06)`);G.addColorStop(.8,`rgba(${c},.03)`);G.addColorStop(1,`rgba(${c},0)`);g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)}}
 const P=PAL[PALS[S.ch]],tn=(h,l=0)=>{const n=parseInt(h.slice(1),16),r=n>>16,q=n>>8&255,b=n&255,y=r*.3+q*.59+b*.11,f=(v,t)=>Math.max(0,Math.min(255,((y+(v-y)*.62)*.86+t*.14)*(1+l)))|0;return`rgb(${f(r,240)},${f(q,226)},${f(b,196)})`},C=ind?['#6f6872','#5c555f','#4c4650']:[P.l,P.g,P.d];
 const G=g.createLinearGradient(0,H,0,720);G.addColorStop(0,tn(C[0],.06));G.addColorStop(.35,tn(C[1],.05));G.addColorStop(1,tn(C[2]));g.fillStyle=G;g.fillRect(0,H,1280,720-H);const hz=g.createLinearGradient(0,H-14,0,H+40);hz.addColorStop(0,'rgba(226,214,182,0)');hz.addColorStop(.35,'rgba(226,214,182,.5)');hz.addColorStop(1,'rgba(226,214,182,0)');g.fillStyle=hz;g.fillRect(0,H-14,1280,54);
 if(ind){g.strokeStyle='rgba(30,24,30,.4)';g.lineWidth=2;for(let i=0;i<9;i++){const y=H+i*i*5.4;g.beginPath();g.moveTo(0,y);g.lineTo(1280,y);g.stroke()}for(let i=-14;i<=14;i++){g.beginPath();g.moveTo(640+i*62,H);g.lineTo(640+i*170,720);g.stroke()}}
 else{/* 踏みならした土 */g.save();g.translate(640,GY*4+6);g.scale(1,.12);const e=g.createRadialGradient(0,0,60,0,0,640);e.addColorStop(0,'rgba(206,184,138,.55)');e.addColorStop(.6,'rgba(200,180,136,.3)');e.addColorStop(1,'rgba(200,180,136,0)');g.fillStyle=e;g.fillRect(-640,-640,1280,1280);g.restore();
  for(let i=0;i<620;i++){const v=hash(i,1)**1.7,y=H+8+v*(700-H),x=hash(i,2)*1280,s=.35+v*1.9;if(Math.abs(y-GY*4-6)<26&&hash(i,5)>.25)continue;g.strokeStyle=tn(C[hash(i,3)>.5?0:2],hash(i,3)>.5?.12:-.12);g.globalAlpha=.75;g.lineWidth=Math.max(1,1.5*s);g.lineCap='round';for(const d of[-1,0,1]){g.beginPath();g.moveTo(x+d*2.4*s,y);g.quadraticCurveTo(x+d*3.4*s,y-5*s,x+d*6.4*s,y-(9-Math.abs(d)*2)*s);g.stroke()}}
  g.globalAlpha=.8;for(let i=0;i<26;i++){const v=hash(i,31),y=H+20+v*330,x=hash(i,32)*1280,s=1+v*3.4;g.fillStyle='rgba(60,46,36,.28)';g.beginPath();g.ellipse(x+s,y+s*.7,s*3,s*1.2,0,0,7);g.fill();g.fillStyle=tn('#a59c88');g.beginPath();g.ellipse(x,y-s*.4,s*2.6,s*1.5,0,0,7);g.fill()}g.globalAlpha=1}
 if(c.night){g.globalCompositeOperation='multiply';g.fillStyle=c.night===1?'#9fb2d2':'#e8b0a4';g.fillRect(0,0,1280,720);g.globalCompositeOperation='source-over'}return o};
/* 数字は細い縁の明朝体にして、絵の線とそろえる */
btext=(x,y,s,col,size=20)=>bfx(.95,(a,g)=>{const Y=y-Math.sin(Math.min(1,a*3)*1.57)*9+5,z=/^\d/.test(s)&&a<.12?1.35-a*2.9:1;g.save();g.translate(x,Y);g.scale(z,z);g.font=`700 ${size}px "Shippori Mincho B1","Shippori Mincho","Noto Serif JP","Hiragino Mincho ProN",serif`;g.textAlign='center';g.lineJoin='round';g.globalAlpha=a>.75?(1-a)*4:1;g.lineWidth=3.2;g.strokeStyle='#3b2820';g.strokeText(s,0,0);const G=g.createLinearGradient(0,-size*.8,0,size*.1);G.addColorStop(0,col);G.addColorStop(1,F2.dk?F2.dk(col,.16):col);g.fillStyle=G;g.fillText(s,0,0);g.restore()});
/* 端末が追いつかないときは、絵の細かさを1段ずつ下げる（4→3→2倍）。一度下げたら、その端末では上げない */
let pt=0,pn=0,ps=0;const pace=now=>{const d=now-pt;pt=now;if(d>400){pn=ps=0;return}ps+=d;if(++pn<24)return;const m=ps/pn;pn=ps=0;if(m>30&&ART.q>2)ART.fine(ART.q-1)};
bdraw=now=>{if(!B.on||B.last===now)return;/* 同じコマを二重に描かない */B.last=now;requestAnimationFrame(bdraw);pace(now);const t=now/1000,g=bc,Q=ART.q,dt=Math.min(.1,Math.max(0,t-(B.t1||t)));B.t1=t;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.setTransform(1,0,0,1,0,0);const r=()=>B.shake?(Math.random()-.5)*B.shake:0,sx=r(),sy=r();if(B.cam&&B.cam.k>0&&!CALM){const z=1+B.cam.z*B.cam.k,X=160+(B.cam.x-160)*B.cam.k,Y=90+(B.cam.y-90)*B.cam.k;g.translate(160,90);g.scale(z,z);g.translate(-Math.max(160/z,Math.min(320-160/z,X)),-Math.max(90/z,Math.min(180-90/z,Y)))}else if(B.zoom>1){g.translate(160,GY);g.scale(B.zoom,B.zoom);g.translate(-160-B.zx*(B.zoom-1),-GY)}g.translate(sx,sy);g.drawImage(B.bg,-6,-4,332,187);if(B.cam&&B.cam.k>0){/* まわりを暗くして、敵将だけに光を残す */const X=B.cam.u.x,G=g.createRadialGradient(X,GY-34,18,X,GY-34,190);G.addColorStop(0,`rgba(14,10,16,${.12*B.cam.k})`);G.addColorStop(.4,`rgba(14,10,16,${B.cam.d*.72*B.cam.k})`);G.addColorStop(1,`rgba(14,10,16,${B.cam.d*B.cam.k})`);g.fillStyle=G;g.fillRect(-20,-20,360,230)}
 for(const q of B.d.front?[B.a,B.d]:[B.d,B.a]){if(q.alpha<=0)continue;const fly=isFly(q.u),hop=q.hop||0,m=q.u.mt,o=q===B.a?B.d:B.a;/* 騎馬どうしは、手前と奥にずれてすれ違う */{const w=m&&o.u.mt?(q.front?9:o.front?-7:0)*Math.max(0,1-Math.abs(Math.abs(q.x-o.x)-60)/110):0;q.ly=(q.ly||0)+(w-(q.ly||0))*.25}g.save();g.translate(0,q.ly);g.globalAlpha=.32*q.alpha*(1-Math.min(.5,hop/40));g.fillStyle='#1c1410';g.beginPath();g.ellipse(q.x,GY+1,(fly?24:m?31:17)*Z*Math.min(1.12,1-hop/60),(m?4.4:3)*Z*Math.min(1.12,1-hop/60),0,0,7);g.fill();g.globalAlpha=q.alpha;
  const br=CALM?0:Math.sin(t*2.7+q.seed),p={...q.pose,t:t+q.seed,key:q.key};if(!q.run){if(p.cr>2.5)p.cr+=br*.5;p.arm=(p.arm||0)+br*1.6;p.lean=(p.lean||0)+br*.7;p.cape=(p.cape||0)+br*.8}
  const c=q.cv&&q.cv.width===190*ART.q?q.cv:(q.cv=cv2(190*ART.q,140*ART.q)),A=artBattle(c,q.u,p,q.wid,K);
  /* 残像 */if(q.gh&&!CALM){const L=q.gh;L.push(q.x);if(L.length>5)L.shift();L.forEach((X,i)=>{if(i%2||Math.abs(X-q.x)<5)return;g.save();g.globalAlpha=q.alpha*.075*(i+1);g.translate(X,GY-hop);g.scale(q.dir,1);g.drawImage(c,-A.x/Q,-A.y/Q,190,140);g.restore()});g.globalAlpha=q.alpha}
g.save();g.translate(q.x,GY-hop-(fly?15+(CALM?0:Math.sin(t*5.2+q.seed)*2.4):0));g.scale(q.dir,1);if(q.flash)g.filter='brightness(1.5) saturate(.75)';g.drawImage(c,-A.x/Q,-A.y/Q,190,140);g.filter='none';
  q.tv=c.tip&&[q.x+q.dir*(c.tip[0]-A.x)/Q,GY-hop+(c.tip[1]-A.y)/Q];if(q.sw&&c.tip){const T=q.tr;if(!T.t0)T.t0=t;T.push([(c.tip[0]-A.x)/Q,(c.tip[1]-A.y)/Q,(c.base[0]-A.x)/Q,(c.base[1]-A.y)/Q,q.x*q.dir,hop]);if(T.length>9)T.shift();const al=1-(t-T.t0)/.26;if(al<=0)q.sw=0;else for(let i=1;i<T.length;i++)for(let j=0;j<6;j++){const P0=T[Math.max(0,i-2)],P1=T[i-1],P2=T[i],P3=T[Math.min(T.length-1,i+1)],cr=v=>P1.map((p,n)=>p+.5*v*(P2[n]-P0[n]+v*(2*P0[n]-5*p+4*P2[n]-P3[n]+v*(3*(p-P2[n])+P3[n]-P0[n])))),a=cr(j/6),b=cr((j+1)/6),u=z=>[z[0]+z[4]-q.x*q.dir,z[1]-z[5]+hop,z[2]+z[4]-q.x*q.dir,z[3]-z[5]+hop],m0=u(a),m1=u(b);g.globalAlpha=al*.7*(i-1+(j+1)/6)/T.length;g.fillStyle='#fffbea';g.beginPath();g.moveTo(m0[0],m0[1]);g.lineTo(m1[0],m1[1]);g.lineTo(m1[2],m1[3]);g.lineTo(m0[2],m0[3]);g.fill()}}
  g.restore();g.restore()}
 g.globalAlpha=1;g.imageSmoothingEnabled=true;B.fx=B.fx.filter(f=>{f.t0=(f.t0??0)+(f.t0===undefined?0:dt*(ffwd?5:OPT.spd*SLOW));const a=f.t0/f.d;if(a>=1)return false;if(a>=0)f.draw(a,g);g.globalAlpha=1;return true});
 if(B.flash>0){g.globalAlpha=B.flash;g.fillStyle=B.flashC||'#fff';g.fillRect(-10,-10,340,200);g.globalAlpha=1}};
/* 倒れるときは、ひざをついてから消える */
const TW=tween;const SE=Snd.se.bind(Snd);Snd.se=k=>{SE(k);if(k==='die'&&B.on){const q=[B.a,B.d].find(q=>q.hp<=0)||null;if(q&&!q.u.mt)to(q,pose(q,'fall'),260,{in:1})}};
})();
if(typeof module!=='undefined')module.exports={MOVE,RIDE,ARM};
