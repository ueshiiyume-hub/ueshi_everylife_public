/* 届いた顔の受け入れ確認。顔・戦闘・駒の並びと、スマホの会話・地図、PCの戦闘を1枚にまとめる
 * 使い方: node ardia/proto-art/review.js [名前...]   （省略時は yuris gareth）→ proto-art/out/review.png */
const {chromium}=require('playwright'),fs=require('fs'),{execFile}=require('child_process');const D=__dirname,O=D+'/out/';
const run=(f,...a)=>new Promise(k=>execFile('node',[`${D}/${f}`,...a],(e,o,x)=>{console.log((o+x).trim());k(e?1:0)}));
(async()=>{const ids=process.argv.slice(2);const r=await Promise.all([run('sheet.js',...(ids.length?ids:['yuris','gareth'])),run('compare.js')]);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1300,height:900}}),im=f=>`data:image/png;base64,${fs.readFileSync(O+f,'base64')}`;
await p.setContent(`<body style="margin:0;background:#2b2622;color:#f3ead6;font:14px sans-serif"><div id="r" style="padding:12px;display:grid;gap:12px;width:1276px"><img src="${im('sheet.png')}" style="width:880px"><div style="display:flex;gap:12px;align-items:start"><img src="${im('new_sp_6talk.png')}" style="width:300px"><img src="${im('new_sp_4map.png')}" style="width:300px"><img src="${im('new_pc_5bat_a.png')}" style="width:652px"></div></div>`);await p.locator('#r').screenshot({path:O+'review.png'});await b.close();const bad=r.some(Boolean);console.log(bad?'失敗あり':'ardia/proto-art/out/review.png');process.exit(bad?1:0)})();
