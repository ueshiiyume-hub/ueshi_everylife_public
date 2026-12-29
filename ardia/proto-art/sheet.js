/* 顔・戦闘・地図を1枚に並べて、同じ人物に見えるかを確かめる
 * 使い方: node ardia/proto-art/sheet.js [名前...]   → proto-art/out/sheet.png */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const D=__dirname;
(async()=>{const b=await chromium.launch(),p=await b.newPage();let bad=0;p.on('pageerror',e=>{bad=1;console.log('エラー',e.message)});await p.setContent('<body style="margin:0;background:#24352f"></body>');
for(const f of['face.js','cast.js','ink.js','fig.js','head.js','side.js','rig.js','motion.js'])await p.addScriptTag({content:fs.readFileSync(D+'/'+f,'utf8')});
const imgs={};for(const f of fs.existsSync(D+'/faces')?fs.readdirSync(D+'/faces'):[])if(/^[a-z]+\.webp$/.test(f))imgs[f.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync(D+'/faces/'+f,'base64');
const rigs=fs.existsSync(D+'/rigs')?fs.readdirSync(D+'/rigs').filter(f=>/\.json$/.test(f)).map(f=>[f.slice(0,-5),'data:image/webp;base64,'+fs.readFileSync(D+'/rigs/'+f.slice(0,-5)+'.webp','base64'),JSON.parse(fs.readFileSync(D+'/rigs/'+f,'utf8'))]):[];
const size=await p.evaluate(async([imgs,ids,rigs])=>{for(const a of rigs)await RIG.load(...a);for(const id in imgs)await setFace(id,imgs[id]);
 const L=ids.length?ids:Object.keys(CAST),W=880,H=206,C=L.length>4?2:1,o=cv2(W*C,H*Math.ceil(L.length/C)),g=o.getContext('2d');o.id='o';document.body.append(o);
 const down=(s,w,h)=>{let q=s;while(q.width>w*2){const n=cv2(q.width>>1,q.height>>1),k=n.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(q,0,0,n.width,n.height);q=n}const n=cv2(w,h),k=n.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(q,0,0,w,h);return n};
 L.forEach((id,i)=>{const X=(i%C)*W,Y=(i/C|0)*H,c=CAST[id],k=K2[id];g.fillStyle='#1b3a34';g.fillRect(X+2,Y+2,W-4,H-4);g.drawImage(down(face200(id),192,192),X+6,Y+8);
  g.fillStyle='#fff';g.font='bold 15px sans-serif';g.fillText(c.n,X+206,Y+24);g.font='11px sans-serif';g.fillStyle='#e8d48a';g.fillText('顔: '+faceKind(id),X+206,Y+42);g.fillStyle='#fff';c.mark.forEach((m,j)=>g.fillText('・'+m,X+202,Y+62+j*16));
  [c.hair,c.eye,c.main,c.trim,c.cape].filter(Boolean).forEach((q,j)=>{g.fillStyle=q;g.fillRect(X+206+j*22,Y+112,18,18)});
  g.imageSmoothingEnabled=false;g.fillStyle='#7fa352';g.fillRect(X+350,Y+6,W-356,H-12);const Mv=(RIG.has(id)&&RIG[id].mount||k.mount)&&RIDE[k.wp]||MOVE[k.wp==='tome'?'magic':k.wp]||MOVE.none;[{...Mv.i,...(Mv===MOVE.sword?RIG.sty[id]:{})},Mv.w,Mv.s].forEach((ps,j)=>{const s=cv2(288,216);RIG.has(id)?RIG.draw(s,id,ps,{cx:121,gy:203,s:RIG[id].mount?.155:.143}):FIG.draw(s,person(id),{...k,cx:.42,gy:.94,wash:1},ps,2);g.drawImage(s,40,16,216,200,X+340+j*140,Y+4,216*.94,200*.94)});
  const s=cv2(320,352);RIG.has(id)?RIG.chip(s,id,Mv.i):FIG.map(s,person(id),k,0);g.drawImage(down(s,80,88),X+786,Y+16);g.drawImage(down(s,40,44),X+806,Y+134)});return[o.width,o.height]},[imgs,process.argv.slice(2),rigs]);
fs.mkdirSync(D+'/out',{recursive:true});await p.setViewportSize({width:size[0],height:size[1]});await p.locator('#o').screenshot({path:D+'/out/sheet.png'});await b.close();console.log('ardia/proto-art/out/sheet.png',size.join('x'));process.exit(bad)})();
