/* 本体を変えずに、開いたページの中だけで絵を差し替える */
(()=>{const P0=portrait,M0=mapSprite,B0=battleSprite;const mc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const shrink=(s,w,h)=>{let q=s;while(q.width>w*2){const n=mc(q.width>>1,q.height>>1),g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q,0,0,n.width,n.height);q=n}const o=mc(w,h),g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q,0,0,w,h);return o};
const F={},M={};window.TM={f:[],m:[],b:[],b0:[],m0:[]};const tm=(k,f)=>{const t=performance.now(),r=f();TM[k].push(performance.now()-t);return r};
const id2=u=>C2[u.id]&&K2[u.id]?u.id:null;const look=u=>{const side=SIDEC[u.side],i=id2(u);if(i)return{o:C2[i],k:{...K2[i],side,mount:i==='gareth'?!!u.mt:0}};const L={armor:{ar:3,big:1,helm:1,wp:'lance',shield:1},soldier:{ar:2,helm:1,wp:'lance'},cav:{ar:2,helm:1,wp:'lance',mount:!!u.mt,cape:dk(side),horse:'#8a5a3a'},merc:{ar:2,helm:1,wp:'sword',shield:1}}[u.cls];return L?{o:C2.yuris,k:{...L,main:side,side}}:null};const dk=c=>F2.dk(c,.35);
portrait=(id,m)=>{if(!C2[id])return P0(id,m);return F[id]||(F[id]=tm('f',()=>{const s=mc(768,768);F2.draw(s,C2[id]);return F2.pixel(s,192,64)}))};
mapSprite=(u,fr)=>{const l=look(u);if(!l)return tm('m0',()=>M0(u,fr));const k=[u.id||u.cls,u.side,!!u.mt,fr%2].join();return M[k]||(M[k]=tm('m',()=>{const s=mc(640,704),x=s.getContext('2d');x.translate(0,-32);FIG.chibi(s,l.o,l.k,fr%2);return shrink(s,80,88)}))};
let on=0;battleSprite=(u,ps,w)=>{const l=look(u);if(!l||(l.k.wp!==(w?D.items[w].t:l.k.wp)))return tm('b0',()=>B0(u,ps,w));return tm('b',()=>{const c=mc(256,192);FIG.draw(c,l.o,{...l.k,cx:52/128,gy:86/96},ps,2);c.half=1;return c})};
const cv=document.getElementById('bcv');cv.width=640;cv.height=360;const st=bc.setTransform.bind(bc),di=bc.drawImage.bind(bc);bc.setTransform=(a,b,c,d,e,f)=>st(a*2,b,c,d*2,e*2,f*2);bc.drawImage=(im,x,y,w,h)=>im.half?di(im,x,y,im.width/2,im.height/2):w===undefined?di(im,x,y):di(im,x,y,w,h);
const pt0=paintUnit;drawToHD=1;for(const c of document.querySelectorAll('#talk>canvas')){c.width=c.height=192}
})();
