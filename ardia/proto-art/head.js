/* 頭は1枚の顔から切り出して、顔・戦闘・地図の3か所で使い回す
 * 顔の優先順位: ①届いた画像 faces/名前.webp ②プログラムでの描画 ink.js */
const FACES={};// 名前 -> 200x200の枠に合わせた顔（画像でも描画でもよい）
const cv2=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const faceKind=id=>FACES[id]&&FACES[id].img?'画像':'描画';
const face200=id=>{if(!FACES[id])FACES[id]=INK.draw(cv2(576,576),id);return FACES[id]};
/* 首から下と肩にかかる髪を落とす。あごひげの分だけ下げる。耳飾りや飾り紐は y134 より上なら残る */
const cutHead=(id,chip)=>{const ch=(CAST[id]||{}).beardCut||0,low=(CAST[id]||{}).sideCut||134,c=cv2(400,400),x=c.getContext('2d');x.imageSmoothingQuality='high';x.scale(2,2);x.beginPath();
 [[0,0],[200,0],[200,132],[138,108],[128,126+ch],[114,137+ch],[104,137+ch],[90,130+ch],[78,118],[72,120],[68,low],[0,low]].forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();const lk=FACES[id]&&FACES[id].img&&(CAST[id]||{}).lock;if(lk)x.rect(...lk);x.clip();x.drawImage(face200(id),0,0,200,200);
 return FACES[id].img?rim(c,chip):c};
/* 画像の頭は線が細いので、縮めても体の線と釣り合うように縁取りし、明暗を少し強める */
const rim=(c,chip)=>{const w=c.width,s=cv2(w,w),g=s.getContext('2d'),o=cv2(w,w),x=o.getContext('2d'),r=chip?6:4;g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#3a2620';g.fillRect(0,0,w,w);for(let i=0;i<12;i++)x.drawImage(s,Math.cos(i*Math.PI/6)*r,Math.sin(i*Math.PI/6)*r);x.drawImage(c,0,0);x.globalCompositeOperation='soft-light';x.globalAlpha=chip?.5:.4;x.drawImage(c,0,0);return o};
const setFace=async(id,url)=>{const i=new Image;i.src=url;await i.decode();i.img=1;FACES[id]=i;delete _hd[id];delete _hd[id+1]};
const _hd={};F2.head=(o,chip)=>{const k=o.id+(chip?1:'');return _hd[k]||(_hd[k]=cutHead(o.id,chip))};
const person=id=>({id,hair:CAST[id].hair,skin:CAST[id].sk[0],skinS:CAST[id].sk[1]});
