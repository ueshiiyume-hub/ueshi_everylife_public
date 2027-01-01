// 地図の寸法・配置・持ち物・話者名の整合。'done' 以外の行が出たら不整合
const log0=console.log;let bad=0;console.log=(...a)=>{if(a[0]!=='done'){bad++;a.unshift('NG')}log0(...a)};
require(__dirname+'/load.js');
CH.forEach((c,i)=>{const w=c.map[0].length;c.map.forEach((r,y)=>{if(r.length!==w)console.log(i+1,'row',y,'len',r.length,'!=',w,r);for(const ch of r)if(!D.terrain[ch])console.log('bad char',ch)});
newGame({});S.map=c.map;S.indoor=c.indoor;S.ch=i;S.units=[];
const seenp={};
const chk=(cl,x,y,l)=>{const t=D.terrain[(c.map[y]||'')[x]];if(!t){console.log(i+1,l,x,y,'off');return}const mt=D.classes[cl].hs&&c.indoor?'foot':D.classes[cl].mt;if(t.c[D.MT[mt]]>=99)console.log(i+1,l,cl,x,y,'impassable',t.n)};
const itm=a=>a.forEach(k=>D.items[k]||console.log(i+1,'item?',k));
c.units.forEach(u=>{chk(u[0],u[2],u[3],'unit');itm(u[4]);const k=u[2]+','+u[3];if(seenp[k])console.log(i+1,'dup',k);seenp[k]=1;
 if(u[4].length){const f=newFoe(u);if(!f.it.some(q=>canUse(f,q)))console.log(i+1,'no usable',u[0],u[4])}});
c.deploy.forEach(p=>{chk('cav',p[0],p[1],'deploy');if(seenp[p])console.log(i+1,'dep dup',p);seenp[p]=1});
(c.events||[]).forEach(e=>{((typeof e.spawn==='function'?(S.flags.knights=3,e.spawn()):e.spawn)||[]).forEach(u=>{chk(u[0],u[2],u[3],'spawn t'+e.t);itm(u[4])});(e.join||[]).forEach(j=>chk(D.chars[j[0]].cls,j[1],j[2],'join'))});
for(const k in c.visits){const[x,y]=k.split(',');if(!'VH'.includes(c.map[y][x]))console.log(i+1,'visit',k,c.map[y][x]);if(c.visits[k].item)itm([c.visits[k].item])}
c.map.forEach((r,y)=>[...r].forEach((ch,x)=>{if('VH'.includes(ch)&&!c.visits[x+','+y])console.log(i+1,'no visit at',x,y);if(ch=='C'&&!(c.chests||{})[x+','+y])console.log(i+1,'no chest at',x,y);if(ch=='S'&&!(c.shops||{})[x+','+y])console.log(i+1,'noshop',x,y)}));
for(const k in c.chests||{}){const[x,y]=k.split(',');if(c.map[y][x]!='C')console.log(i+1,'chest',k);itm([c.chests[k]])}
for(const k in c.shops||{}){const[x,y]=k.split(',');if(c.map[y][x]!='S')console.log(i+1,'shop',k);itm(c.shops[k])}
itm(c.shop||[]);(c.waves||[]).forEach(w=>w.at.forEach(([x,y])=>w.list.forEach(l=>{chk(l[0],x,y,'wave '+w.id);itm(l[2])})));(c.base||[]).forEach(b=>b.item&&itm([b.item]));
[c.pre,...[{},{cal:1},{cal:1,tobi:1}].flatMap(f=>{S.units=[];S.flags=f;return campOf(c)?[campOf(c).s]:[]}),...(c.events||[]).map(e=>typeof e.s==='function'?e.s():e.s).filter(Boolean),...BONDS.flatMap(b=>['s','e'].filter(k=>b[k]).map(k=>'*|'+bondText(b,k))),typeof c.post==='function'?c.post():c.post,...Object.values((c.stealth||{s:{}}).s),...(c.rooms||[]).map(r=>r.s),...(c.waves||[]).map(w=>w.s).filter(Boolean),...(c.base||[]).map(b=>b.s),...(c.talks||[]).map(b=>typeof b.s==='function'?(S.units=[],S.stg=1,b.s()):b.s),...Object.values(c.visits).map(b=>b.s)].forEach(s=>s.split('\n').forEach(l=>{const m=l.split('|')[0];if(!'*@'.includes(m[0])&&!D.chars[m])console.log(i+1,'speaker',l)}));
});console.log('done');
// 中の見えない部屋：囲いが壁と扉にぴったり合い、外の床にもれないこと
CH.forEach((c,i)=>(c.rooms||[]).forEach(({a,d})=>{const[x0,y0,x1,y1]=a;for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++){const inn=x>=x0&&x<=x1&&y>=y0&&y<=y1,t=c.map[y][x],wall='#WD'.includes(t);if(inn===wall)console.log(i+1,'部屋の囲い',x,y,t)}for(const[x,y]of d)if(c.map[y][x]!=='D')console.log(i+1,'部屋の扉',x,y)}));
/*acts検査*/CH.forEach((c,i)=>{(c.acts||[]).forEach(a=>{const t=c.map[a.y][a.x];if(D.terrain[t].c[0]>=99)console.log(i+1,'act',a.id,t);if(c.units.some(u=>u[2]===a.x&&u[3]===a.y&&(u[6]||{}).side==='n'))console.log(i+1,'act on npc',a.id)})});
// 会話の中の合図：書き方と、音や曲の名前
{const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8'),au=rd('audio'),src=rd('chapters')+rd('gaiden')+rd('pairs'),K={bgm:/^(title|prep|camp|sad|ending|field1|field2|dungeon|final|enemy|battle|boss)$/,look:/^(red|dawn|dark|off)$/,amb:/^(fire|wind|water|drip|night|crowd|field|hall|off)$/,wait:/^\d+$/,se:{test:v=>new RegExp('\\b'+v+': t =>').test(au)},quiet:/^$/,lamps:/^$/,sword:/^$/,shock:/^$/};let n=0;
for(const m of src.matchAll(/(?:^|['`\n]|\\n|\})@([a-z]+) ?([a-z0-9]*)(?=\n|\\n)/gm)){if(m[1]==='ragnar')continue;n++;if(!K[m[1]]||!K[m[1]].test(m[2]||''))console.log('会話の合図',m[0].trim())}if(n<60)console.log('会話の合図が少ない',n)}
{const src=require('fs').readFileSync(__dirname+'/../js/chapters.js','utf8')+require('fs').readFileSync(__dirname+'/../js/gaiden.js','utf8')+require('fs').readFileSync(__dirname+'/../js/pairs.js','utf8');for(const m of src.matchAll(/(?:^|['`\n]|\\n)([a-zA-Z]+)\|/gm))if(!D.chars[m[1]]&&m[1]!=='n')console.log('話者不明',m[1])}

// 二人の語らい：人物・番号・話者・長さ
PAIRS.forEach((p,i)=>{for(const id of[p.a,p.b])if(!D.playable.includes(id))console.log('組の人物',p.id,id);if(PAIRS.findIndex(q=>q.id===p.id)!==i)console.log('組の重複',p.id);if((p.need||PAIR_NEED).length<p.talk.length||!p.e)console.log('組の設定',p.id);
 p.talk.forEach(t=>{const l=t.s.split('\n');if(l.length<8||l.length>16)console.log('組の長さ',p.id,t.n,l.length);if(!l[0].startsWith('*|'))console.log('組の状況説明がない',p.id,t.n);for(const z of l)if(!['*',p.a,p.b].includes(z.split('|')[0]))console.log('組の話者',p.id,z)})});
if(bad)process.exitCode=1;
