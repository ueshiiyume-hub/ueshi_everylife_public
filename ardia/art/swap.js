/* 新しい絵と以前の絵の切り替え。差し替える関数と値を控えておき、設定に合わせて丸ごと入れ替える
 * 読み込む順番：swap → face cast fig head side rig maps patch motion → load（差し替えの前に、このファイルが必要） */
const ART={on:false,hook:[],
 get:()=>({f:{portrait,mapSprite,battleSprite,scene,drawMap,propSprite,bgFor,drawUnit,paintRows,paintUnit,grayOf,missile,playStrike,moveA,actor,btext,bdraw},
  mfx:{...MFX},side:{...SIDEC},pose:Object.fromEntries(Object.entries(POSE).map(([k,p])=>[k,{...p}])),se:Snd.se}),
 put:o=>{({portrait,mapSprite,battleSprite,scene,drawMap,propSprite,bgFor,drawUnit,paintRows,paintUnit,grayOf,missile,playStrike,moveA,actor,btext,bdraw}=o.f);
  Object.assign(MFX,o.mfx);Object.assign(SIDEC,o.side);for(const k in o.pose)Object.assign(POSE[k],o.pose[k]);Snd.se=o.se}};
ART.old=ART.get();
