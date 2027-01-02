/* ============================================================
 * 人物設計表。顔・戦闘・地図の3か所は、必ずこの表に合わせる
 * hair eye skin : 髪・瞳・肌    main trim cape metal : 服・縁取り・外套・鎧
 * mark : 小さくしても残す目印（会話の顔にも、横向きの頭にも必ず入れる）
 * look : 顔の画像を作るときの指定。age 年ごろ / build 体つき / wear 胸元に見えるもの
 * ============================================================ */
const SK_=[['#f1dcc4','#d3a287'],['#e4c3a0','#b98465'],['#cda27b','#996a4c']];
const CAST={
 yuris:{n:'ユリス',hair:'#5c6379',eye:'#4f6d88',skin:0,main:'#56617f',trim:'#b8996a',cape:'#4d5874',sleeve:'#ddd3bf',ar:1,wp:'sword',
  mark:['毛先が茜に染まる藍の髪','左の耳前の飾り紐','赤い留め石'],look:{age:'17歳の青年',build:'細身',air:'静かで思慮深い、芯の強さ',wear:'金の襟、白い胴着、青い外套'}},
 gareth:{n:'ガレス',hair:'#bdbdc2',eye:'#63707a',skin:1,main:'#7d4238',trim:'#b8996a',cape:'#7a3f35',metal:'#a69a86',ar:2,wp:'lance',mount:'horse',horse:'#cfc6b4',
  mark:['銀髪と短いあごひげ','赤い外套','三枚重ねの肩当て'],look:{age:'60代の男性',build:'がっしり',air:'厳しさの奥の優しさ',wear:'使い込んだ銀の全身鎧、赤い外套'}},
 miley:{n:'ミレイ',hair:'#77804a',eye:'#66783c',skin:0,main:'#667048',trim:'#b78d50',sleeve:'#ded2b8',glove:'#7a553a',boots:'#6b4a34',legs:'#6b5d4c',quiver:1,slim:1,wp:'bow',
  mark:['緑の一つ結い','木の髪留め','黄土色の襟巻き'],look:{age:'18歳の女性',build:'引き締まった',air:'勝ち気で面倒見がよい',wear:'緑の狩り着、斜めがけの革帯'}},
 orgh:{n:'オルグ',hair:'#7c4d38',eye:'#64432e',skin:2,main:'#7a5a40',trim:'#b99f73',bare:1,fur:1,big:1,legs:'#66564a',boots:'#553c2e',wp:'axe',
  mark:['赤茶の荒い髪','太い眉と無精ひげ','毛皮の襟'],look:{age:'30歳前後の男性',build:'大柄で肩幅が広い',air:'無口で穏やか',wear:'毛皮の襟、革の胴着'}},
 elna:{n:'エルナ',hair:'#d3b67e',eye:'#5c8480',skin:0,main:'#ded3bf',trim:'#96463c',cape:0,sleeve:'#ded3bf',robe:1,slim:1,wp:'staff',
  mark:['長い金髪','金の細い髪飾り','赤い肩掛け'],look:{age:'17歳の女性',build:'小柄',air:'おだやかで、言うべきことは言う',wear:'白い僧衣、赤い肩掛け、金の飾り'}},
 rent:{n:'レント',hair:'#b3744a',eye:'#7d5232',skin:0,main:'#4f6680',trim:'#c9c3b4',cape:'#4f6680',ar:2,wp:'lance',mount:'horse',horse:'#94704f',
  mark:['橙の逆立った髪','頬の絆創膏','青い外套'],look:{age:'16歳の少年',build:'細身だが鍛えている',air:'まっすぐで負けず嫌い',wear:'新しく、少し大きい鎧'}},
 nagi:{n:'ナギ',hair:'#5a4e62',eye:'#7d6490',skin:1,main:'#554d5c',trim:'#b26a4a',scarf:1,slim:1,legs:'#443c42',boots:'#4e3a2e',wp:'sword',
  mark:['紫の短い髪','口元まである朱色の首巻き','片耳の銀の輪'],look:{age:'15歳の少女',build:'小柄で身軽',air:'斜に構えているが情に厚い',wear:'暗い紫の軽装、朱色の首巻き'}},
 vict:{n:'ヴィクト',hair:'#3d3835',eye:'#66727a',skin:1,main:'#67483c',trim:'#9d968a',ar:1,legs:'#46403e',shield:1,wp:'sword',
  mark:['黒い無造作な髪','左の眉を切る傷跡','革帯と灰色の肩当て'],look:{age:'28歳の男性',build:'引き締まった長身',air:'皮肉屋だが筋を通す',wear:'赤茶の革の上着、灰色の襟'}},
 rosetta:{n:'ロゼッタ',hair:'#9d4b46',eye:'#a25f3c',skin:0,main:'#6b3a44',trim:'#bf9c5c',cape:'#4b2f38',robe:1,slim:1,wp:'tome',
  mark:['赤い二つ結い','金の星形の髪留め','葡萄色の魔道衣'],look:{age:'19歳の女性',build:'細身',air:'自信家で短気、頭が切れる',wear:'葡萄色の魔道衣、金の縁取り'}},
 bram:{n:'ブラム',hair:'#6a5a48',eye:'#6b5b45',skin:2,main:'#75746e',trim:'#a97f50',ar:3,big:1,shield:1,wp:'lance',
  mark:['短く刈った茶色の髪','丸い大きな顔','腰に下げた牢の鍵束'],look:{age:'35歳前後の男性',build:'とても大柄',air:'気弱そうで優しい',wear:'銅の縁取りの分厚い鎧'}},
 fana:{n:'ファナ',hair:'#bd8288',eye:'#8d4f62',skin:1,main:'#a8574a',trim:'#cba763',dance:1,slim:1,wp:'sword',
  mark:['桃色の高い一つ結い','大きな金の耳飾り','朱と金の舞衣'],look:{age:'20歳の女性',build:'しなやか',air:'明るい笑顔の奥に悲しみ',wear:'肩を覆う薄布と金の首飾りの舞衣'}},
 isane:{n:'イサネ',hair:'#37333a',eye:'#80494c',skin:0,main:'#484659',trim:'#8e3f38',kimono:1,slim:1,wp:'sword',
  mark:['まっすぐな長い黒髪','赤い髪紐','藍の東方の衣'],look:{age:'24歳の女性',build:'すらりとした長身',air:'冷たく張りつめている',wear:'白い襟を重ねた藍の衣、赤い帯紐'}},
 therese:{n:'テレーゼ',hair:'#a6b0bb',eye:'#5a7188',skin:0,main:'#d5d3c8',trim:'#5f7893',ar:2,wp:'lance',mount:'griffon',horse:'#ab8c62',
  mark:['淡い水色の三つ編み','白い羽根の飾り','白と青の鎧'],look:{age:'22歳の女性',build:'均整のとれた',air:'誇り高く礼儀正しい',wear:'白い騎士服と青い縁取りの胸当て'}},
 theod:{n:'セオドア',hair:'#b39f7a',eye:'#7a6b44',skin:0,main:'#cdc1a5',trim:'#5f6c84',cape:0,robe:1,wp:'tome',
  mark:['丸い眼鏡','整った亜麻色の髪','青い帯の生成りの法衣'],look:{age:'32歳の男性',build:'やせ型',air:'温厚だが影がある',wear:'生成りの法衣、青い肩帯'}},
 ragnar:{n:'ラグナル',hair:'#453934',eye:'#56604f',skin:1,main:'#45464a',trim:'#93463a',cape:'#58292a',metal:'#706f70',ar:3,big:1,wp:'lance',mount:'horse',horse:'#443a38',bard:1,
  mark:['後ろへ流した黒髪とひげ','白髪の一筋','黒鉄の鎧'],look:{age:'48歳の男性',build:'堂々たる体格',air:'重い覚悟を背負う',wear:'黒鉄の鎧、暗い赤の外套'}},
 yona:{n:'ヨナ',hair:'#b0995f',eye:'#567a6c',skin:1,main:'#758060',trim:'#c3a968',ar:1,wp:'lance',
  mark:['麦わら色の柔らかい髪','そばかす','麦の穂の飾り'],look:{age:'17歳の少年',build:'ひょろりとした',air:'気弱だが誠実',wear:'若草色の服、借りものの胸当て'}},
 cal:{n:'カル',hair:'#8a5a38',eye:'#5f7a4a',skin:0,main:'#6b6840',trim:'#9a8552',sleeve:'#6b6840',legs:'#62463a',boots:'#6b4836',quiver:1,slim:1,wp:'bow',
  mark:['くせのある茶色の髪','深緑の狩りの上着','背中の矢筒'],look:{age:'16歳の少年',build:'細身',air:'口数は少ないが、思ったことは曲げない',wear:'深緑の上着、斜めがけの革帯'}},
 marta:{n:'マルタ',hair:'#9a8c88',eye:'#75604e',skin:1,main:'#59655e',trim:'#cdb99a',cape:0,robe:1,wp:'staff',
  mark:['白髪まじりのまとめ髪','生成りの前掛け','薬草を結んだ木の杖'],look:{age:'52歳の女性',build:'中背',air:'さばさばして、はっきりものを言う',wear:'灰緑の服、生成りの前掛け、革の鞄'}},
 goz:{n:'ゴズ',hair:'#5d4940',eye:'#5a4a40',skin:1,main:'#8b4640',trim:'#a5948a',ar:3,big:1,shield:1,wp:'lance',
  mark:['短く刈ったこげ茶の髪','無精ひげと頬の傷','赤茶の重い鎧'],look:{age:'40歳前後の男性',build:'大柄で分厚い',air:'負けず嫌いで、悪いと思えば頭を下げる',wear:'赤茶の重い鎧'}},
};
for(const k in CAST){const c=CAST[k];c.id=k;c.sk=SK_[c.skin]}
/* 会話の顔だけを持つ敵将と脇役。ゲームの名前: 画像の名前（色と印象の指定は Issue #1 の依頼にある） */
const SUBFACE={volg:'volg',zahak:'zahak',jilda:'jilda',dreize:'dreize',heidel:'heidel',igna:'igna',kelben:'kelben',bazl:'bazl',
 taxman:'taxman',vet:'vet',pow:'pow',tobi:'tobi',host1:'hosta',host2:'hostb',host3:'hostc',elder:'elder',
 soldierE:'soldiere',man:'man',oldwoman:'oldwoman',woman:'woman',child:'child',merchant:'merchant',soldierB:'banditf',mageE:'magef',darkE:'darkf'};
/* 取り込みと確認が済んだ人だけを読み込む。ほかは以前の顔の色を寄せて使う */
const SUBDONE=['volg','zahak','jilda','dreize','heidel','igna','kelben','bazl','taxman','vet','pow','tobi','host1','host2','host3','elder','soldierE','oldwoman','woman','man','child','merchant','soldierB','mageE','darkE'];
/* 会話の背景。取り込みが済んだ場面だけを読み込む。ほかは以前の絵の色を寄せて使う */
const BGALL=['dusk','camp','village','valley','dungeon','forest','river','castle','waterway','plain','capital','dawn'],BGDONE=[...BGALL,'early','morning'];
/* 題字の画面の絵（横長と縦長）。両方を取り込んだら true。それまでは以前の絵 */
const TITLEART=true;
/* 地図の駒の絵（斜め前と斜め後ろ）が取り込んである人物と兵種。false にすると、横向きの体を縮めた以前の駒に戻る */
const CHIPS=[...Object.keys(CAST),...['gareth','rent','therese','ragnar'].map(k=>k+'-foot'),'soldier','bandit','fighter','archer','merc','myrm','armor','armor-axe','cav','cav-sword','wyvern','wyvern-axe','griffon','mage','dark','thief','priest','governor','man','woman'],CHIPON=true;
if(typeof module!=='undefined')module.exports={CAST,SUBFACE,SUBDONE,BGALL};
