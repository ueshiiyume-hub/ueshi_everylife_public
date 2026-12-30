/* 地図の駒を「斜め前向き」にしたときの見え方を確かめる、粗い形だけの見本（ゲーム本体では使わない）。
   chibi(x,o) は 320x352 の枠に右下向きで描く。o.back で右上向き（後ろ姿） */
const chibi=(x,o)=>{const L='#3e2c25',dk=F2.dk,lt=F2.lt,sk=o.skin||'#efc9a4',P=(p,f,w=3)=>{x.beginPath();x.moveTo(...p[0]);for(let i=1;i<p.length;i++){const q=p[i];q.length>2?x.quadraticCurveTo(...q):x.lineTo(...q)}x.closePath();x.fillStyle=f;x.fill();x.lineWidth=w;x.strokeStyle=L;x.lineJoin='round';x.stroke()},E=(a,b,r,s,f,w=3,t=0)=>{x.beginPath();x.ellipse(a,b,r,s,t,0,7);x.fillStyle=f;x.fill();if(w){x.lineWidth=w;x.strokeStyle=L;x.stroke()}};
 const b=o.back,m=o.main,hr=o.hair,sh=o.w||1;x.save();x.translate(160,0);
 const weapon=()=>{const h=[-46*sh,232];x.save();x.translate(...h);if(o.wp==='lance'){x.rotate(-.12);P([[-3,-150],[3,-150],[3,84],[-3,84]],'#8a6038',2.5);P([[-8,-148],[0,-190],[8,-148]],'#d8d2c4',2.5)}else if(o.wp==='bow'){x.lineWidth=8;x.strokeStyle=L;x.beginPath();x.arc(30,0,66,2.1,4.2);x.stroke();x.lineWidth=4;x.strokeStyle='#b07c44';x.stroke()}else if(o.wp==='axe'){x.rotate(.5);P([[-3,-20],[3,-20],[3,74],[-3,74]],'#8a6038',2.5);P([[3,46],[30,40,34,58],[30,78,3,72]],'#cfc9bc',2.5)}else if(o.wp==='staff'){P([[-3,-120],[3,-120],[3,88],[-3,88]],'#a77c48',2.5);E(0,-128,10,10,'#7cc4b4')}else if(o.wp==='sword'){x.rotate(.42);P([[-5,4],[5,4],[4,76],[0,88],[-4,76]],'#d8d5cc',2.5);P([[-13,-2],[13,-2],[13,4],[-13,4]],'#c79a48',2.5)}x.restore()};
 const cape=()=>o.cape&&P(b?[[-34*sh,166],[0,156,36*sh,168],[52,240,44,292],[4,306,-46,290],[-54,230,-34*sh,166]]:[[-36*sh,168],[-66,230,-62,290],[-40,300,-20,286],[20,170]],o.cape);
 if(!b)cape();
 /* 脚：手前（左）と奥（右）を少しずらす。歩幅は小さく */
 const lg=o.leg||'#5a463c';if(o.robe){P([[-34,226],[-46,300,-44,316],[0,330,42,308],[40,270,32,226]],m);}else{P([[4,232],[32,232],[30,300],[38,312],[8,314],[8,300]],dk(lg,.15));P([[-30,232],[2,232],[-2,308],[6,322],[-28,326],[-28,308]],lg)}
 /* 胴 */P([[-36*sh,170],[0,158,34*sh,168],[40*sh,206,34,246],[2,258,-36,250],[-44*sh,210,-36*sh,170]],m);
 if(!b){P([[-2,164],[18,164],[20,250],[2,252]],o.trim,2)}P([[-37,222],[0,232,35,220],[35,230],[0,242,-37,232]],'#6a4a34',2);
 /* 腕：奥の腕は短く見える */const arm=(s)=>{const X=s*40*sh;P([[X-11,176],[X,166,X+11,176],[X+s*8+9,226],[X+s*8-10,228]],dk(o.sleeve||m,s>0?.12:0));E(X+s*7,232,9,9,sk,2.5)};
 arm(1);if(b)cape();weapon();arm(-1);if(o.shield)P([[22,186],[60,182],[62,220],[42,250],[22,222]],o.shield);
 /* 頭 */
 if(o.helm){E(4,112,46,48,'#b9b2a6');if(!b){P([[0,112],[46,108],[44,126],[2,130]],L,2);P([[22,96],[28,96],[30,152],[24,154]],'#d4cdbf',2)}P([[-40,96],[0,82,48,92],[48,100],[0,92,-41,106]],'#8f877b',2)}
 else{if(o.long)P(b?[[-46,100],[-60,200,-36,232],[0,244,36,226],[56,170,46,100]]:[[-40,90],[-70,170,-50,226],[-20,226,-8,150]],hr);
  E(-2,108,50,50,hr);if(!b){P([[-14,104],[-10,60,46,84],[52,110,46,130],[36,152,18,154],[-8,150,-14,104]],sk);E(-18,122,7,10,sk,2.5);
   /* 目は進む方向を見る。奥の目を細く */for(const[a,w]of[[8,6],[36,4.4]]){E(a+1,120,w,8.5,'#fffaf0',0);E(a+2.6,121,w*.62,7.5,o.eye||'#4a4038',0);x.lineWidth=3.4;x.strokeStyle=L;x.beginPath();x.moveTo(a-w,113);x.quadraticCurveTo(a+1,109,a+w+1,113);x.stroke()}
   x.lineWidth=2.2;x.beginPath();x.moveTo(20,141);x.lineTo(28,140);x.stroke();
   P([[-22,112],[-16,84],[-2,104],[8,80],[18,104],[28,82],[36,102],[46,92],[50,108],[52,72,20,58],[-30,54,-40,84],[-36,108,-22,112]],hr)}
  x.lineWidth=2;x.strokeStyle=dk(hr,.4);for(const i of[-24,-10,6]){x.beginPath();x.moveTo(i,66);x.quadraticCurveTo(i-14,84,i-12,100);x.stroke()}if(o.band)P([[-46,90],[0,76,48,86],[48,94],[0,86,-46,102]],o.band,2);
  if(o.tail)P([[-40,84],[-80,90,-72,150],[-56,140,-38,112]],hr)}
 x.restore()};
if(typeof module!=='undefined')module.exports={chibi};
