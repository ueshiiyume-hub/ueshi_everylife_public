/* 顔・戦闘・地図を1枚に並べて、同じ人物に見えるかを確かめる
 * 使い方: node ardia/proto-art/sheet.js [名前...]   → proto-art/out/sheet.png */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const D=__dirname;
(async()=>{const b=await chromium.launch(),p=await b.newPage();let bad=0;p.on('pageerror',e=>{bad=1;console.log('エラー',e.message)});await p.setContent('<body style="margin:0;background:#24352f"></body>');
for(const f of['face.js','cast.js','ink.js','fig.js','head.js'])await p.addScriptTag({content:fs.readFileSync(D+'/'+f,'utf8')});
const imgs={};for(const f of fs.existsSync(D+'/faces')?fs.readdirSync(D+'/faces'):[])if(/^[a-z]+\.webp$/.test(f))imgs[f.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync(D+'/faces/'+f,'base64');
const size=await p.evaluate(async([imgs,ids])=>{for(const id in imgs){const i=new Image;i.src=imgs[id];await i.decode();i.img=1;FACES[id]=i}
 const L=ids.length?ids:Object.keys(CAST),W=880,H=206,C=L.length>4?2:1,o=cv2(W*C,H*Math.ceil(L.length/C)),g=o.getContext('2d');o.id='o';document.body.append(o);
 const down=(s,w,h)=>{let q=s;while(q.width>w*2){const n=cv2(q.width>>1,q.height>>1),k=n.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(q,0,0,n.width,n.height);q=n}const n=cv2(w,h),k=n.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(q,0,0,w,h);return n};
 L.forEach((id,i)=>{const X=(i%C)*W,Y=(i/C|0)*H,c=CAST[id],k=K2[id];g.fillStyle='#1b3a34';g.fillRect(X+2,Y+2,W-4,H-4);g.drawImage(face200(id),X+6,Y+8,192,192);
  g.fillStyle='#fff';g.font='bold 15px sans-serif';g.fillText(c.n,X+206,Y+24);g.font='11px sans-serif';g.fillStyle='#e8d48a';g.fillText('顔: '+faceKind(id),X+206,Y+42);g.fillStyle='#fff';c.mark.forEach((m,j)=>g.fillText('・'+m,X+202,Y+62+j*16));
  [c.hair,c.eye,c.main,c.trim,c.cape].filter(Boolean).forEach((q,j)=>{g.fillStyle=q;g.fillRect(X+206+j*22,Y+112,18,18)});
  g.imageSmoothingEnabled=false;g.fillStyle='#7fa352';g.fillRect(X+350,Y+6,W-356,H-12);P2[k.wp].forEach((ps,j)=>{const s=cv2(288,216);FIG.draw(s,person(id),{...k,cx:.42,gy:.94},ps,2);g.drawImage(s,40,16,216,200,X+340+j*140,Y+4,216*.94,200*.94)});
  const s=cv2(640,832),x=s.getContext('2d');x.translate(0,96);FIG.chibi(s,person(id),k,0);const m=down(s,80,104);g.drawImage(m,X+786,Y+16);g.drawImage(m,X+806,Y+134,40,52)});return[o.width,o.height]},[imgs,process.argv.slice(2)]);
fs.mkdirSync(D+'/out',{recursive:true});await p.setViewportSize({width:size[0],height:size[1]});await p.locator('#o').screenshot({path:D+'/out/sheet.png'});await b.close();console.log('ardia/proto-art/out/sheet.png',size.join('x'));process.exit(bad)})();
