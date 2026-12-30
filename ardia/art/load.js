/* 絵の読み込みと、起動時の切り替え。絵が届かなくても遊べるよう、届いた分から使う */
(()=>{const now=ART.get(),css=document.getElementById('artCss');ART.put(ART.old);
const base=k=>!/-(run|charge|recover|recover-b)$/.test(k),keys=Object.keys(RIGMAP),faces=[...Object.keys(CAST),...SUBDONE];
const twice=async f=>{try{await f()}catch(e){await new Promise(r=>setTimeout(r,800));try{await f()}catch(e2){/* 届かない絵は、以前の絵か下絵で代える */}}};
const rig=k=>twice(()=>RIG.load(k,`art/rigs/${k}.webp`,RIGMAP[k])),face=k=>twice(()=>setFace(k,`art/faces/${SUBFACE[k]||k}.webp`));
/* 背景は、いま要る場面を先に、残りは人物の後に読む。届いたら done を呼ぶ */
const bgs={},bg=k=>bgs[k]||(bgs[k]=twice(async()=>{const i=new Image;i.src=`art/scenes/${k}.webp`;await i.decode();ART.scenes[k]=i}));
ART.bg=(kind,done)=>{const k=ART.place(kind);if(ART.on&&BGDONE.includes(k)&&!ART.scenes[k])bg(k).then(()=>{if(ART.on&&ART.scenes[k])done()})};
let main=null;
ART.load=()=>main||(main=Promise.all([...faces.map(face),...keys.filter(base).map(rig),...(CHIPON?CHIPS:[]).map(k=>twice(async()=>{const i=new Image;i.src=`art/chips/${k}.webp`;await i.decode();ART.chips[k]=i;patchClear()}))]).then(()=>{ART.ready=true;/* 騎馬の決めの姿は、遊び始めてから順に */ART.keys=(async()=>{for(const k of BGDONE)await bg(k);for(const k of keys)if(!base(k))await rig(k)})()}));
/* 章を始める前に待つ。通信が遅いときは待ち切らずに始め、届いた絵から差し替わる */
ART.wait=async(ms=12000)=>{if(!ART.on||ART.ready)return;const n=document.createElement('div');n.className='artwait';n.textContent='絵を用意しています…';const t=setTimeout(()=>$('app').append(n),400);await Promise.race([ART.load(),new Promise(r=>setTimeout(r,ms))]);clearTimeout(t);n.remove()};
ART.set=v=>{v=!!v;if(v===ART.on)return;ART.on=v;ART.put(v?now:ART.old);for(const f of ART.hook)f(v);css.media=v?'all':'not all';V.mapch=-1;if(v)ART.load()};
ART.set(OPT.art)})();
