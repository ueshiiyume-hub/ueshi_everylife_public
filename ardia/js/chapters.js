'use strict';
/* ============================================================
 * 章データ
 * map    : 地形（文字は data.js の D.terrain を参照）
 * units  : [兵種, Lv, x, y, [持ち物], AI, {オプション}]
 *   AI   : rng=射程内に入ると動く / atk=進軍 / hold=不動 / vill=村を襲う / flee=離脱地点へ
 * 台詞   : 「話者|本文」を1行ずつ。* は地の文
 * ============================================================ */
/* 7章：ラグナルが旗を替えられるか（監視役が消え、部下が無事であること。竜騎兵が動いた後は、いつでも） */
const ragReady = () => S.stg === 2 || (!alive('watch') && !S.units.some(u => u.tag === 'rider' && u.dead && !u.freedom));
const CH = [
/* ------------------------------------------------------------ 第1章 */
{
  t: '第一章', n: '辺境の灯', place: 'アルディア辺境 フィオの村', bgm: 'field1', fund: 1500, scene: 'village',
  obj: { k: 'boss', s: '敵将ゴズを倒す（捕獲でもよい）', l: 'ユリスの敗北' },
  map: [
    'mmmmffhh.rffmmmmmm',
    'mmff.....r.f..hmmm',
    'mf..H...fr......hm',
    'f.......frr,,,,..h',
    '..V..,,,,,=,..,..f',
    '....,,..f.r...,.F.',
    '..,,,.....rr..,...',
    '.,,.H..f...r.f,..f',
    '.,..,,,,,,,=,,,...',
    '.,,,,.....fr....ff',
    'ff....H...frr.ffff',
    'ffff....ffffrrffmm',
  ],
  deploy: [[4, 6], [3, 5], [3, 7], [2, 6], [1, 7]],
  noprep: 1,
  join: ['yuris', 'gareth', 'miley', 'orgh', 'elna'],
  units: [
    ['soldier', 1, 9, 4, ['ironlance'], 'atk'],
    ['bandit', 1, 8, 1, ['ironaxe'], 'atk'],
    ['soldier', 1, 12, 8, ['ironlance'], 'atk'],
    ['soldier', 2, 13, 4, ['slimlance'], 'rng'],
    ['archer', 1, 14, 6, ['ironbow'], 'rng'],
    ['soldier', 2, 14, 9, ['ironlance', 'vuln'], 'rng'],
    ['soldier', 1, 15, 4, ['ironlance'], 'rng'],
    ['armor', 3, 16, 5, ['ironlance'], 'hold', { id: 'goz', boss: 1, cry: 'goz|辺境の村ひとつ、麦も人も帝国のものだ。逆らう者は見せしめにしてやる！', death: 'goz|馬鹿な……その剣、まさか、アルディアの……。' }],
  ],
  visits: {
    '2,4': { s: 'elder|ユリス様、エルナの礼拝堂から傷薬を預かっております。どうかお持ちくだされ。\nelder|一つ、年寄りの知恵を。敵は倒すばかりが能ではございません。体格で勝る者なら、弱らせた敵を「捕獲」できます。\nelder|捕らえれば、武器も道具もすべてこちらのもの。貧しい軍には、これがいちばんの稼ぎでございますよ。', item: 'vuln' },
    '4,2': { s: 'man|剣は斧に強く、斧は槍に強く、槍は剣に強い。武器の相性ひとつで、当たりやすさがずいぶん変わるんだ。\nman|森や山に陣取れば、攻撃もかわしやすい。橋のたもとで待ち構えるのも手だぞ。' },
    '4,7': { s: 'woman|重い武器は、体格のない人が持つと動きが鈍るの。攻撃速度が４以上うわまわれば、二回攻撃できるって、うちの人が言ってたわ。' },
    '6,10': { s: 'child|お兄ちゃんたち、がんばって！　これ、ぼくのたからもの。あげる！', item: 'antidote' },
  },
  events: [
    { t: 2, side: 'p', join: [['rent', 0, 8]], s: 'rent|ガレス師匠！　遅れました、レントです！\ngareth|遅いぞ、小僧。……よく来た。ユリス様の右を守れ。\nrent|はい！　この槍に懸けて！' },
    { t: 5, side: 'e', spawn: [['soldier', 2, 17, 8, ['ironlance'], 'atk'], ['bandit', 2, 17, 9, ['ironaxe', 'vuln'], 'atk']] },
  ],
  pre: `*|大陸の東、山と麦の小国アルディアが、ガルゼナ帝国に滅ぼされて十年。
*|王は討たれ、都は焼かれ、人々は重い税と徴用に喘いでいた。
*|だが辺境の村フィオには、ひとつだけ、消えずに残った灯があった――。
elna|ユリス、ここにいたのね。また西の空を見ていたの？
yuris|……夕陽が沈んだあとも、空はしばらく明るいだろう。父上の都も、あの下にあるんだと思って。
elna|残照、っていうのよ。日が落ちても、光はまだ残っているの。
@shock
miley|大変よ！　帝国の徴税隊が橋を渡ってくる！　麦だけじゃない、若い男も全部連れていくつもりよ！
orgh|……カルとトビが、もう捕まった。
gareth|ユリス様。もはや隠れおおせる時は過ぎました。この老骨、十年、この日のためだけに槍を磨いて参りました。
yuris|ガレス。僕は、王子として戦うんじゃない。
yuris|この村で育った一人として、村を守りたいんだ。……力を貸してくれるか。
gareth|――御意。その言葉こそ、王の言葉にございます。`,
  post: `miley|勝った……帝国の兵隊に、あたしたちが勝ったのよ！
yuris|でも、カルとトビは戻ってこなかった。どこへ連れていかれたんだろう。
gareth|おそらく、谷の向こうのベルゲン砦。帝国に逆らった者は皆、あそこの牢に繋がれます。
elna|ここに残れば、次はもっと大きな軍が来るわ。村のみんなは森の奥に隠れるって。
yuris|行こう、ベルゲンへ。捕らわれた人たちを取り戻す。
gareth|そのためには、まず谷を抜けねばなりませぬ。あそこには今、山賊が巣食っております。`,
},
/* ------------------------------------------------------------ 第2章 */
{
  t: '第二章', late: ['nagi'], n: '山賊の谷', place: 'ロウ渓谷', bgm: 'field1', fund: 2500, scene: 'valley',
  obj: { k: 'seize', s: '山賊の砦の制圧（頭目を倒し、ユリスが門へ）', l: 'ユリスの敗北' },
  map: [
    'mmmmmmmmmmmmmmmmmmmm',
    'mmmfmmm..G..mmmmffmm',
    'mmf..hmh.,.hhmm...fm',
    'mf.V...h.,..h...V.fm',
    'mf.....,,,.......f.m',
    'mmf...,,.rr..hh.,,.m',
    'mhh..,,.rrh.hmmh.,mm',
    'mh.,,=,rr..f.hh..,mm',
    'mf.,.rrr..,,,,,,,,.m',
    'm..,..h..,,...f....m',
    'mf.,,,,,,,..ff..H.fm',
    'mm...h..,....V...ffm',
    'mmf.H...,.f.....ffmm',
    'mmmff...,,...fffmmmm',
  ],
  deploy: [[8, 13], [9, 13], [7, 12], [9, 12], [8, 11], [6, 12], [7, 13]],
  units: [
    ['bandit', 2, 3, 6, ['ironaxe'], 'vill'],
    ['bandit', 2, 13, 5, ['ironaxe', 'vuln'], 'vill'],
    ['bandit', 3, 14, 9, ['handaxe'], 'vill'],
    ['bandit', 2, 11, 9, ['ironaxe'], 'atk'],
    ['bandit', 2, 4, 9, ['ironaxe'], 'atk'],
    ['archer', 2, 10, 7, ['ironbow'], 'rng'],
    ['fighter', 3, 8, 5, ['steelaxe'], 'rng'],
    ['bandit', 3, 7, 4, ['ironaxe'], 'rng'],
    ['archer', 3, 11, 3, ['ironbow'], 'rng'],
    ['myrm', 3, 10, 2, ['ironsword'], 'rng'],
    ['fighter', 3, 8, 2, ['hammer', 'ironaxe'], 'rng'],
    ['fighter', 6, 9, 1, ['steelaxe', 'handaxe'], 'hold', { id: 'bazl', boss: 1, st: { hp: 4, skl: 2 }, cry: 'bazl|村を焼こうが女を売ろうが、帝国様はお咎めなしだ。いい時代だぜ、なあ坊ちゃん？', death: 'bazl|ちくしょう……倉の中身は、くれてやらぁ……。' }],
    ['thief', 3, 15, 7, ['slimsword', 'vuln'], 'stay', { id: 'nagi', side: 'n', safe: 1 }],
  ],
  talks: [{ a: ['yuris', 'elna', 'miley'], b: 'nagi', join: 'nagi', s: `nagi|待った待った、斬らないで！　あたしは山賊じゃないよ。連中の倉を狙ってただけ。
@A|盗みなら、同じことだろう。
nagi|ぜんぜん違う！　あの麦は、もともとこの谷の村の麦だ。盗られたものを盗り返して何が悪いのさ。
@A|……それなら、手を貸してくれないか。僕たちも村を助けたいんだ。
nagi|へえ、あんた変わってるね。いいよ、錠前なら任せな。あたしはナギ。給料は後払いでいいよ。` }],
  visits: {
    '3,3': { s: 'oldwoman|ああ、助かった……。これは死んだ息子が大切にしていた「星の書」です。\noldwoman|持っているだけで、人の内にある力を引き出すと言われております。どうか役立ててくださいまし。', item: 'sunbook' },
    '16,3': { s: 'man|山賊どもを追っ払ってくれるのか！　よし、うちの鍛冶場の一振りを持っていけ。鎧を着た奴にはよく効くぞ。', item: 'armorsword' },
    '13,11': { s: 'woman|村のみんなで集めたお金です。少ないけれど、軍資金にしてください。', gold: 2000 },
    '16,10': { s: 'man|戦えば誰だって疲れる。疲労が最大ＨＰに届いた者は、次の戦には出られんよ。\nman|休ませるか、「活力の酒」を飲ませるか。元気な者を交代で使うのが、いい将ってもんだ。' },
    '4,12': { s: 'child|深いところの川は歩くと遅いけど、橋はすぐ渡れるよ。山は、馬に乗った人は登れないんだって。' },
  },
  events: [
    { t: 4, side: 'e', spawn: [['bandit', 3, 0, 9, ['ironaxe'], 'vill'], ['bandit', 3, 18, 8, ['ironaxe'], 'atk']], fix: 1 },
    { t: 7, side: 'e', spawn: [['bandit', 4, 18, 9, ['steelaxe'], 'atk'], ['bandit', 3, 1, 9, ['handaxe'], 'atk']] },
  ],
  base: [{ n: 'ガレスと語る', s: `yuris|ガレス。父上は、どんな王だった？
gareth|……ようお笑いになる方でした。民と同じ麦酒を飲み、同じ歌を歌い、そして誰より先に泣く方でした。
yuris|僕は、父上の顔も、もうはっきり思い出せないんだ。
gareth|鏡をご覧なされ。……目元が、よう似ておられます。`, item: 'vuln' }],
  shop: ['slimsword', 'ironsword', 'ironlance', 'ironaxe', 'ironbow', 'heal', 'vuln', 'antidote'],
  pre: `*|フィオの村を発ったユリスたちは、ベルゲン砦への道、ロウ渓谷に入った。
yuris|煙が上がっている。村が襲われているのか。
rent|山賊です！　谷の三つの村を同時に狙っています！
miley|帝国の兵は何をしてるのよ。税だけ取って、守りもしないなんて。
gareth|見て見ぬふりをする代わりに、上前をはねておるのでしょうな。
yuris|村を守りながら、奥の砦を落とす。……手分けしよう。一つも焼かせたくない。
*|※山賊は村へ向かい、たどり着くと焼き払います。先に訪ねれば品物がもらえます。`,
  post: `yuris|砦の倉に、谷の人たちの麦がこんなに……。
nagi|言ったろ？　さ、みんなに返してやんな。……一袋くらい、あたしの取り分にしてもさ。
yuris|ああ。君の働きの分だ。
nagi|……冗談だよ。調子狂うなあ、もう。
orgh|ユリス。砦の書き付けに、名があった。カルとトビ。……ベルゲンへ、送られた。
gareth|正面から攻めれば、囚人を盾にされましょう。夜陰に乗じて忍び込み、助け出して、速やかに抜ける。それが上策かと。`,
},
/* ------------------------------------------------------------ 第3章 */
{
  t: '第三章', n: '虜囚の砦', place: 'ベルゲン監獄砦', bgm: 'dungeon', fund: 3500, scene: 'dungeon', indoor: 1, ver: 2,
  obj: { k: 'escape', s: '右上の通用口から脱出（ユリスは最後に）', l: 'ユリスの敗北' },
  map: [
    '########################',
    '#__#__#__#_____#C__C#_E#',
    '#__#__#__#__T__#____#__#',
    '##D##D##D###D####D###__#',
    '#______________________#',
    '#______________________#',
    '#__##################__#',
    '#__#________C_______#__#',
    '#__#__P__________P__#__#',
    '#______________________#',
    '#__#__P__________P__#__#',
    '#__#s_______________#__#',
    '#__########DD########__#',
    '#__#___C#______#____#__#',
    '#__#____#______#____#__#',
    '#__##D############D##__#',
    '#______________________#',
    '#_____________________s#',
    '########################',
  ],
  deploy: [[4, 16], [3, 16], [4, 17], [3, 17], [2, 16], [2, 17], [1, 16], [1, 17]],
  units: [
    // 見張り
    ['soldier', 3, 8, 9, ['ironlance', 'doorkey'], 'guard', { drop: 1, n: '見張り' }],
    ['archer', 3, 15, 9, ['ironbow'], 'guard', { n: '見張り' }],
    ['soldier', 4, 12, 8, ['ironlance', 'chestkey'], 'guard', { drop: 1, n: '見張り' }],
    ['fighter', 3, 9, 5, ['ironaxe', 'vuln'], 'patrol', { drop: 1, n: '巡回兵', rt: [[14, 5], [9, 5], [5, 5], [9, 5]] }],
    ['soldier', 4, 19, 4, ['javelin', 'doorkey'], 'guard', { drop: 1, n: '見張り' }],
    ['soldier', 3, 12, 16, ['ironlance'], 'guard', { n: '見張り' }],
    ['archer', 3, 22, 13, ['ironbow', 'chestkey'], 'guard', { drop: 1, n: '見張り' }],
    // 詰所で休む兵
    ['merc', 4, 10, 13, ['ironsword'], 'idle'],
    ['archer', 4, 11, 13, ['steelbow'], 'idle'],
    ['priest', 3, 13, 13, ['heal'], 'idle'],
    ['armor', 4, 12, 14, ['ironlance'], 'idle'],
    ['mage', 3, 13, 14, ['fire'], 'idle'],
    ['armor', 6, 12, 2, ['steellance', 'javelin', 'crest'], 'idle', { id: 'kelben', boss: 1, drop: 1, st: { hp: 4, skl: 3 }, cry: 'kelben|わしの牢から、生きて出た者はおらん。お前たちの独房も、もう空けてあるぞ。', death: 'kelben|おのれ……囚人どもが、逃げる……。総督閣下に、なんと……。' }],
    // 囚人
    ['merc', 5, 1, 1, [], 'stay', { id: 'vict', side: 'n', safe: 1 }],
    ['mage', 3, 4, 1, [], 'stay', { id: 'rosetta', side: 'n', safe: 1 }],
    ['armor', 4, 17, 13, [], 'stay', { id: 'bram', side: 'n', safe: 1 }],
    ['civ', 1, 7, 1, [], 'stay', { id: 'cal', side: 'n', safe: 1 }],
    ['civ', 1, 8, 1, [], 'stay', { id: 'tobi', side: 'n', safe: 1 }],
  ],
  stealth: {
    r: 3, bell: 17, doors: [[11, 12], [12, 12], [12, 3]],
    s: {
      seen: 'soldierE|だ、誰だ！？　……脱獄だ！　鐘を鳴らせ！　詰所の連中を叩き起こせ！',
      hit: 'soldierE|ぐっ……敵襲！　敵襲だ！　鐘を鳴らせ！',
      bell: 'soldierE|交代の時間だ。おい、見張りは……？　牢が開いてるぞ！　鐘を鳴らせ！',
    },
  },
  waves: [
    { id: 'st', at: [[22, 17], [4, 11]], p: 45, cap: 12, if: () => S.alarm && S.turn > S.alarm + 1 && alive('kelben'), src: 'kelben', s: 'soldierE|こっちだ！　階段から回り込め！', srcS: '指揮官を失い、砦の兵が散り始めた。<br>もう増援は来ない', blockS: '階段をふさぎ、増援を食い止めた！',
      list: [['soldier', 4, ['ironlance']], ['soldier', 4, ['javelin']], ['fighter', 4, ['ironaxe']], ['archer', 4, ['ironbow']], ['merc', 5, ['steelsword']], ['mage', 4, ['thunder']]] },
  ],
  hook(point, fx) {
    if (point === 'p' && !S.alarm && S.turn === this.stealth.bell - 3) fx.push({ k: 'talk', s: 'nagi|まずいな、じきに見張りの交代だ。あと三回も鐘の音を数えりゃ、嫌でも見つかるよ。' });
  },
  talks: [
    { a: '*', b: 'vict', join: 'vict', s: `vict|……見ない顔だな。新入りの牢番か？
@A|助けに来た。立てるか。
vict|ほう。ただ働きで人助けとは、奇特な軍もあったもんだ。
vict|村を焼けという命令を断ったら、ここに放り込まれてな。剣さえありゃ、借りは返すぜ。` },
    { a: '*', b: 'rosetta', join: 'rosetta', s: `rosetta|遅いっ！　三十八日よ、三十八日！　魔道書を没収されてなければ、とっくにこの壁ごと吹き飛ばしてたわ！
@A|静かに……魔道書なら、隣の部屋で見つけた。これだろう？
rosetta|……あら。気が利くじゃない。
rosetta|下がってなさい。あたし、今とっても機嫌が悪いの。` },
    { a: '*', b: 'bram', join: 'bram', s: `bram|あ、あの……おれは、置いていってください。ここの牢番だったんです。
@A|牢番が、なぜ牢に？
bram|……子どもが、捕まってたんです。鍵をかけ忘れたことに、しました。
@A|なら、君の居場所はここじゃない。一緒に行こう。
bram|……はい。おれ、体だけは丈夫です。皆さんの、壁になります。` },
  ],
  visits: {},
  chests: { '16,1': 'moonbook', '19,1': 'spdring', '12,7': 'killsword', '7,13': 'steelsword' },
  events: [
    { t: 1, side: 'p', s: `nagi|いいかい、床の黄色いところが見張りの目が届く場所だ。番が終わるときに誰もそこにいなけりゃ、気づかれない。
nagi|通り抜けるだけなら平気さ。殴るなら、その番のうちに仕留めるか捕まえること。仕留め損なうと鐘が鳴るよ。
nagi|巡回してる奴は、薄い色のほうへ次に動く。……鐘が鳴ったら最後、詰所の扉が開いて、階段からも援軍が来る。
gareth|階段をふさぐか、砦の長を討てば、援軍は止まりましょう。
*|※静かに抜けるもよし、全て倒すもよし。離脱地点に立って「離脱」を選び、ユリスは最後に。\n*|※北の牢のカルとトビは戦えません。「担ぐ」で運び出しましょう。担いだまま離脱すれば救出です。` },
  ],
  base: [{ n: 'ミレイとレント', s: `miley|ちょっとレント、また一人で突っ込んだでしょ。援護する身にもなりなさいよ。
rent|う……。手柄を立てないと、師匠に認めてもらえなくて。
miley|あのじいさんが誰より見てるのは、手柄じゃなくて、あんたが帰ってくるかどうかよ。
rent|……ミレイさんは、よく見てるんですね。
miley|狩人だもの。目はいいの。`, item: 'javelin' }],
  shop: ['slimsword', 'ironsword', 'ironlance', 'javelin', 'ironaxe', 'handaxe', 'ironbow', 'heal', 'vuln', 'antidote', 'doorkey', 'chestkey', 'sdrink'],
  pre: `*|月のない夜。ユリスたちは排水路を抜け、ベルゲン砦の地下へ忍び込んだ。
nagi|しーっ。見張りは交代したばかり。北の並びが独房、右上の通用口が出口だよ。
nagi|真ん中の広間を突っ切るのが近道。だけど見張りが三人いる。壁沿いなら遠回りでも、目は少ない。
yuris|南東にも、一つだけ離れた牢があるね。……全部回るには、手分けがいるかもしれない。
yuris|みんな、無理に戦わなくていい。捕まった人を助けて、外へ出ることだけを考えよう。
gareth|殿下は最後まで残られるおつもりですな。
yuris|僕が先に出たら、残った人は見捨てられたと思うだろう。……違うかい。
gareth|……いいえ。まこと、先王陛下にそっくりであらせられる。`,
  post: () => `${S.flags.cal || S.flags.tobi ? `orgh|${[S.flags.cal && 'カル', S.flags.tobi && 'トビ'].filter(Boolean).join('。')}。……無事か。
${S.flags.cal ? 'cal|オルグ！　ああ、ユリス様も……！　俺たち、もう駄目かと……。この恩は、必ず返します。' : 'tobi|オルグのおっちゃん！　おれ、泣かなかったよ。……ちょっとしか。'}
yuris|よく耐えてくれた。森の隠れ里で、みんなが待ってる。` : `orgh|……カルと、トビは。
yuris|すまない。連れ出せなかった。……必ず、助けに戻る。`}
${S.alarm ? 'vict|さて。' : 'nagi|へへん。鐘ひとつ鳴らさせなかった。あたしの腕、見たかい？\nvict|大したもんだ。だが、'}追っ手はすぐに来る。街道はとうに塞がれてるだろうな。
rosetta|残る道は、北の「霧の森」ね。黒曜教団の巣よ。……入って戻ってきた人は、いないけど。
yuris|教団？
rosetta|皇帝に取り入って、禁じられた闇魔法を広めてる連中よ。人さらいも、連中の「儀式」のため。
yuris|……なら、なおさら避けては通れない。`,
},
/* ------------------------------------------------------------ 第4章 */
{
  t: '第四章', n: '夜霧の森', place: '霧の森 ネヴェル', bgm: 'dungeon', fund: 4500, scene: 'forest', fog: 3, night: 1,
  obj: { k: 'seize', s: '教団の祠の制圧（守り手を倒し、ユリスが祠へ）', l: 'ユリスの敗北' },
  map: [
    'ffffmmffffffffmmffff',
    'ff..fffrff..ff..G.ff',
    'f....ffrf........,.f',
    'f.H..f.rrf..ff...,ff',
    'ff....f.r..fff..,,.f',
    'fff..ff,=,,,,,,,,.ff',
    'ffff..,,rff.f..f..ff',
    'fff..f,,r.f...ffV.ff',
    'ff..ff,frrf.S..ff.ff',
    'f..f.,,f.rr..f....ff',
    'f....,f...rf.ff.ffff',
    'ff.,,,..f.=,,..fffff',
    'f..,,,,,,,r.,.ff..ff',
    '...,..ff.rr.,,...f.f',
    '..,,.fff.r.f..,,f..f',
    'f.,..ffffrffff.,ffff',
  ],
  deploy: [[2, 15], [3, 14], [2, 14], [1, 13], [2, 13], [3, 13], [1, 14], [3, 15], [4, 13]],
  units: [
    ['dark', 5, 6, 9, ['shadow'], 'rng'],
    ['bandit', 6, 3, 9, ['steelaxe'], 'rng'],
    ['archer', 6, 8, 10, ['steelbow'], 'rng'],
    ['merc', 6, 12, 11, ['steelsword'], 'rng'],
    ['dark', 6, 13, 13, ['venom', 'shadow'], 'rng'],
    ['bandit', 6, 15, 12, ['handaxe'], 'rng'],
    ['thief', 6, 12, 9, ['ironsword', 'torch'], 'rng', { drop: 1 }],
    ['myrm', 6, 5, 5, ['ironsword'], 'rng'],
    ['archer', 6, 3, 4, ['longbow'], 'rng', { drop: 1 }],
    ['fighter', 7, 10, 5, ['steelaxe'], 'rng'],
    ['mage', 7, 13, 5, ['thunder'], 'rng'],
    ['dark', 7, 11, 2, ['shadow'], 'rng'],
    ['priest', 7, 15, 3, ['physic'], 'rng'],
    ['armor', 7, 15, 1, ['steellance'], 'rng'],
    ['merc', 7, 17, 3, ['killsword'], 'rng', { drop: 1 }],
    ['myrm', 7, 14, 7, ['killsword'], 'rng', { id: 'isane', sk: ['astra', 'vantage'], join: 'isane', pcc: 3, cry: 'isane|……斬る理由は、ない。だが、斬らぬ理由もない。来い。' }],
    ['dark', 10, 16, 1, ['venom', 'shadow', 'starbook'], 'hold', { id: 'igna', boss: 1, drop: 1, st: { hp: 6, def: 2 }, cry: 'igna|あら……道に迷ったの？　いいのよ。この霧の中では、みんな最後には私のところへ来るのだから。', death: 'igna|うふふ……ザハク様……霧は、もう……晴れて……。' }],
  ],
  talks: [
    { a: ['vict'], b: 'isane', join: 'isane', s: `vict|……イサネか。三年ぶりだな。
isane|ヴィクト。牢で死んだと聞いた。
vict|死に損なった。お前こそ、教団の用心棒とは落ちたもんだ。
isane|仕えているのではない。ここにいれば、強い者が来る。それだけだ。
vict|なら、こっちのほうがいい。俺たちは帝国とやり合うんだ。国じゅうの強い奴が、向こうから来るぜ。
isane|……。
isane|理屈は、合っている。` },
    { a: ['yuris'], b: 'isane', join: 'isane', s: `yuris|剣を引いてくれないか。君からは、殺気を感じない。
isane|……目のいい大将だ。私は、斬るべき相手を探している。ここでは見つからなかった。
yuris|なら、一緒に探そう。斬るべきじゃない相手のほうは、僕が教える。
isane|……妙なことを言う。よかろう。しばらく、お前の隣で確かめる。` },
  ],
  visits: {
    '16,7': { join: 'fana', s: `fana|来ないで……！　……あ。教団の人じゃ、ないの？
@A|怪我はないか。どうしてこんなところに。
fana|わたし、旅の一座の踊り子なの。みんな、教団に連れていかれて……わたしだけ、床下に隠れて……。
fana|……ねえ、連れていって。わたし、剣は下手だけど、踊れるよ。疲れた足をもう一度立たせる舞なら、誰にも負けない。` },
    '2,3': { s: 'oldwoman|こんな森の奥に、客とは珍しい。ほう、夜目の利かん者ばかりじゃな。\noldwoman|盗賊は闇を遠くまで見通す。「たいまつ」を使えば、しばらくは誰でもよう見える。持っておいき。', item: 'torch', gold: 1000 },
  },
  shops: { '12,8': ['torch', 'vuln', 'antidote', 'sdrink', 'ironsword', 'steellance', 'steelaxe', 'steelbow', 'fire', 'thunder', 'mend', 'restore'] },
  events: [
    { t: 1, side: 'p', s: '*|※索敵マップです。味方の周囲しか見えません。盗賊は視界が広く、たいまつでも視界が広がります。\n*|※見えない敵にぶつかると、その場で足が止まります。慎重に。' },
    { t: 6, side: 'e', spawn: [['bandit', 7, 0, 13, ['steelaxe'], 'atk'], ['dark', 6, 15, 15, ['shadow'], 'atk']] },
    { t: 9, side: 'e', spawn: [['merc', 7, 1, 12, ['steelsword'], 'atk'], ['archer', 7, 15, 14, ['steelbow'], 'atk']] },
  ],
  base: [
    { n: 'カルの包み', flag: 'cal', s: `cal|ユリス様、間に合った！　里の猟師たちから、これを預かってきました。
miley|長弓じゃない！　里でいちばんの……いいの？
cal|「助けてくれた人に使ってほしい」って。俺も、次はちゃんと戦えるようになります。`, item: 'longbow' },

    { n: 'ナギとブラム', need: ['nagi', 'bram'], s: `nagi|おっちゃん、その鎧、脱いで寝なよ。見てるこっちが肩こるよ。
bram|癖で……。それに、もし夜襲があったら、すぐ壁になれますから。
nagi|……あんたの牢にいた子ども。どうなったの。
bram|さあ……走っていくのだけ、見ました。振り返って、手を、振ってくれました。
nagi|ふーん。……これ、やるよ。ちゃんと食べな、壁さん。`, item: 'defring' },
    { n: 'ロゼッタの話', need: ['rosetta'], s: `rosetta|あたし、帝国の学院にいたの。首席よ。卒業の課題、なんだったと思う？
yuris|……難しい魔法かい。
rosetta|「反乱の村を一つ、焼いてくること」。みんな、黙って地図を受け取ったわ。
rosetta|あたしは学長の机を焼いた。……後悔はしてない。ちっともね。`, item: 'wind' },
  ],
  shop: ['ironsword', 'steelsword', 'ironlance', 'steellance', 'javelin', 'ironaxe', 'steelaxe', 'handaxe', 'ironbow', 'steelbow', 'fire', 'thunder', 'heal', 'mend', 'vuln', 'antidote', 'doorkey', 'chestkey', 'torch', 'sdrink'],
  pre: `*|霧の森ネヴェル。昼なお暗いこの森には、いつからか黒衣の一団が棲みついていた。
nagi|うわ、ほんとに何も見えない。あたしから離れないでよ、みんな。
rosetta|霧は自然のものじゃないわね。奥の祠に、術の核があるはず。
vict|待て。……森に腕の立つ剣士がいるって噂だ。もしあいつなら、俺に話をさせてくれ。
yuris|分かった。まずは祠を押さえて、霧を晴らそう。`,
  post: `*|祠の炎が消えると、霧は嘘のように引いていった。
rosetta|見て。攫った人たちの名簿よ。送り先は……ぜんぶ「王都アルディア」。
elna|こんなに、大勢……。
yuris|王都で、何をしようとしているんだ。
miley|ユリス！　森の外に、すごい数の人がいる！　カルネの町から、みんな逃げてきてるの！
vict|後ろに帝国の追撃隊のおまけつきだ。どうする、大将。
yuris|……橋で食い止める。全員が、渡りきるまで。`,
},
/* ------------------------------------------------------------ 第5章 */
{
  t: '第五章', n: 'カルネ大橋', place: 'リム川 カルネ大橋', bgm: 'field2', fund: 6000, scene: 'river',
  obj: { k: 'defend', t: 10, tile: [19, 6], s: '10ターン東門を守る、または敵将を倒す', l: 'ユリスの敗北／敵が東門に侵入' },
  map: [
    'ffmm...f..~~~..ffmmmmm',
    'fm......f.~~~...ffmmfm',
    'f...H.....~~~....f..ff',
    '.......,,,===,,......f',
    '..f...,...~~~.,..V....',
    ',,,,..,..f~~~.,.......',
    '...,,,,...~~~.,,,,,G,E',
    '.f...,,,,,===,,..,....',
    '.....,....~~~.f..,..f.',
    'f..H.,..f.~~~....,..ff',
    'f....,....~~~....,.fff',
    'ff...,,,,,===,,,,,..ff',
    'mff.....f.~~~..ff..ffm',
    'mmff..ff..~~~.fffffmmm',
  ],
  deploy: [[14, 7], [14, 6], [13, 7], [13, 3], [14, 4], [13, 11], [14, 11], [16, 6], [15, 7], [15, 5]],
  join: ['theod'],
  units: [
    ['civ', 1, 8, 7, [], 'flee', { side: 'n', n: '避難民' }],
    ['civ', 1, 7, 7, [], 'flee', { side: 'n', n: '避難民' }],
    ['civ', 1, 8, 3, [], 'flee', { side: 'n', n: '避難民' }],
    ['civ', 1, 7, 11, [], 'flee', { side: 'n', n: '避難民' }],
    ['civ', 1, 9, 7, [], 'flee', { side: 'n', n: '避難民' }],
    ['soldier', 6, 3, 7, ['ironlance'], 'atk'],
    ['soldier', 6, 2, 6, ['steellance'], 'atk'],
    ['cav', 6, 1, 5, ['ironlance'], 'atk'],
    ['archer', 6, 2, 4, ['steelbow'], 'atk'],
    ['fighter', 6, 3, 3, ['steelaxe'], 'atk'],
    ['soldier', 6, 3, 10, ['javelin'], 'atk'],
    ['armor', 6, 1, 8, ['steellance'], 'atk'],
    ['mage', 6, 2, 8, ['thunder'], 'atk'],
    ['paladin', 4, 0, 5, ['silverlance', 'javelin'], 'hold', { id: 'heidel', boss: 1, ld: 2, drop: 1, sk: ['shield'], st: { hp: 12, def: 5, mag: 4 }, cry: 'heidel|難民ごときのために足を止めるとは。……美談だが、戦では美談から先に死ぬ。', death: 'heidel|この私が……名もなき反徒に……。美談は……貴様らの、ほうか……。' }],
  ],
  visits: {
    '17,4': { s: 'man|橋を守ってくれるんだってな！　こいつは親父の形見だが、あんたたちに使ってもらえりゃ本望だ。', item: 'horselance' },
    '4,2': { s: 'merchant|ひいっ、帝国軍が来る！　荷物なんか持って逃げられん、これは全部あんたにやる！', item: 'crest' },
    '3,9': { s: 'oldwoman|逃げ遅れてしもうた……。そうかい、ここで戦うのかい。なら、これを飲んで気張りなされ。', item: 'sdrink', gold: 1500 },
  },
  events: [
    { t: 2, side: 'e', spawn: [['cav', 7, 0, 6, ['steelsword', 'javelin'], 'atk'], ['cav', 7, 0, 4, ['ironlance'], 'atk']] },
    { t: 3, side: 'p', join: [['therese', 16, 0]], s: `*|北の空から、白い翼が舞い降りた。
therese|アルディアの旗の下に戦う方々とお見受けする！　自由都市セルヴァ翼騎兵、テレーゼ！
yuris|セルヴァから……？　援軍を頼んだ覚えは……。
therese|二十年前、我が街が飢えたとき、レオン王は一晩で麦を千俵送ってくださった。その盟約を、我らは忘れておりません。
therese|街の決議を待っていては間に合わぬゆえ、私一騎ですが……翼は、速さが取り柄です！` },
    { t: 4, side: 'e', spawn: [['soldier', 7, 0, 6, ['steellance'], 'atk'], ['merc', 7, 0, 5, ['steelsword'], 'atk'], ['mage', 7, 0, 9, ['fire'], 'atk'], ['wyvern', 4, 0, 1, ['steellance'], 'atk']] },
    { t: 6, side: 'e', spawn: [['armor', 7, 0, 6, ['steellance', 'javelin'], 'atk'], ['cav', 8, 0, 4, ['horselance'], 'atk'], ['archer', 7, 0, 10, ['longbow'], 'atk'], ['wyvern', 5, 0, 2, ['steelaxe'], 'atk']], s: 'heidel|橋を落とすな、渡れ！　難民も反徒も、まとめて川に沈めてしまえ！' },
    { t: 8, side: 'e', spawn: [['cav', 8, 0, 6, ['steellance'], 'atk'], ['cav', 8, 0, 7, ['steelsword'], 'atk'], ['fighter', 8, 0, 9, ['killaxe'], 'atk', { drop: 1 }]] },
  ],
  base: [
    { n: 'ヴィクトとの約束', need: ['vict'], s: `vict|大将。傭兵ってのは、負け戦からは降りるもんだ。
yuris|……ああ。止めないよ。
vict|だが、難民背負って橋に立つなんて馬鹿は、初めて見た。勝ち負けより先が見てみたくなってな。
vict|契約更新だ。報酬は、勝ったら麦酒を一杯。`, item: 'steelsword' },
    { n: 'ファナの舞', need: ['fana', 'elna'], s: `fana|エルナは、怖くないの？　戦場で、祈るだけって。
elna|怖いわ。毎晩、手が震えるの。でも、震える手でも、傷は塞げるから。
fana|……じゃあ、わたしも。震える足でも、踊れるもんね。`, item: 'restore' },
  ],
  shop: ['ironsword', 'steelsword', 'armorsword', 'ironlance', 'steellance', 'javelin', 'horselance', 'ironaxe', 'steelaxe', 'handaxe', 'hammer', 'ironbow', 'steelbow', 'fire', 'thunder', 'wind', 'light', 'heal', 'mend', 'vuln', 'antidote', 'sdrink', 'doorkey', 'chestkey'],
  pre: `*|リム川にかかるカルネ大橋。対岸には、荷車を引く避難民の列が続いていた。
theod|ああ、ありがたい……！　どうか、あの人たちを。私は修道士セオドア。少しばかり、光の術が使えます。
rosetta|セオドア先生!?　学院を辞めたって聞いてたけど……。
theod|やあ、ロゼッタ君。机を焼いた件は、実に痛快でした。
theod|……教団は、かつて私が解いた禁書を使っています。止める責任が、私にはある。
gareth|橋は三本。敵の狙いは東門でしょう。門を抜かれれば、避難民に逃げ場はありませぬ。
yuris|十ターン……いや、全員が渡りきるまで、一人も通さない。みんな、頼む！
*|※避難民（緑）は自分で東へ逃げます。多く助けるほど、章の終わりに良い品がもらえます。`,
  post: `*|夕陽がリム川を赤く染めるころ、帝国軍は兵を退いた。
therese|見事な守りでした。セルヴァの議会も、これで腰を上げるでしょう。
theod|皆さん、無事に渡りきりましたよ。あなたを「残照の王子」と呼んでいます。
yuris|残照……。
elna|日が落ちても、まだ残っている光。……ね？
gareth|殿下、この勢いを逃す手はございません。次は「鉄冠城」。王都への道を塞ぐ、帝国最大の城です。
yuris|うん。……もう、逃げるための戦いは終わりにしよう。`,
},
/* ------------------------------------------------------------ 第6章 */
{
  t: '第六章', n: '鉄冠城', place: '鉄冠城グラウベン', bgm: 'field2', fund: 8000, scene: 'castle', indoor: 1,
  obj: { k: 'seize', s: '玉座の制圧（ユリスが玉座へ）', l: 'ユリスの敗北' },
  map: [
    '######################',
    '#C_C#___P_+T+_P___#CC#',
    '#___#_____+++_____#__#',
    '#___D___P__+__P___D__#',
    '##D##______+______####',
    '#____####__+__####___#',
    '#____#___P_+_P___#_C_#',
    '#_P__D_____+_____D___#',
    '#____#___P_+_P___#___#',
    '#____#_____+_____##D##',
    '##D#####D##D##D###___#',
    '#______#___+___#_____#',
    '#_P____D_P_+_P_D___P_#',
    '#______#___+___#_____#',
    '#_C#######_+_####___C#',
    '########P__+__P#######',
    '########___+___#######',
  ],
  deploy: [[11, 15], [10, 15], [12, 15], [9, 15], [13, 15], [11, 16], [10, 16], [12, 16], [9, 16], [13, 16]],
  units: [
    ['armor', 8, 10, 12, ['steellance', 'doorkey'], 'rng', { drop: 1 }],
    ['armor', 8, 12, 12, ['steellance'], 'rng'],
    ['archer', 8, 11, 11, ['steelbow'], 'rng'],
    ['merc', 8, 4, 12, ['steelsword'], 'rng', { grp: 1 }],
    ['mage', 8, 3, 13, ['thunder'], 'rng', { grp: 1 }],
    ['soldier', 8, 5, 11, ['killlance'], 'rng', { grp: 1, drop: 1 }],
    ['fighter', 8, 18, 12, ['killaxe'], 'rng', { grp: 2 }],
    ['archer', 8, 19, 13, ['longbow'], 'rng', { grp: 2 }],
    ['myrm', 9, 17, 11, ['killsword'], 'rng', { grp: 2 }],
    ['soldier', 9, 9, 7, ['steellance', 'doorkey'], 'rng', { drop: 1 }],
    ['armor', 9, 11, 8, ['hammer', 'steellance'], 'rng'],
    ['mage', 9, 13, 7, ['volcan'], 'rng'],
    ['merc', 9, 14, 9, ['armorsword'], 'rng'],
    ['priest', 9, 11, 5, ['sleep', 'mend'], 'rng', { drop: 1 }],
    ['thief', 8, 2, 7, ['killsword', 'chestkey'], 'rng', { drop: 1 }],
    ['fighter', 9, 3, 6, ['silveraxe'], 'rng', { drop: 1 }],
    ['dark', 9, 19, 8, ['shadow'], 'rng'],
    ['armor', 10, 8, 4, ['steellance', 'javelin'], 'rng', { grp: 3 }],
    ['armor', 10, 14, 4, ['steellance', 'javelin'], 'rng', { grp: 3 }],
    ['sniper', 1, 7, 2, ['steelbow'], 'rng', { grp: 3 }],
    ['mage', 10, 15, 2, ['meteor', 'thunder'], 'rng', { grp: 3 }],
    ['priest', 10, 12, 2, ['physic', 'silence'], 'rng', { grp: 3, drop: 1 }],
    ['general', 1, 11, 1, ['silverlance', 'javelin'], 'hold', { id: 'dreize', boss: 1, ld: 2, st: { hp: 6, skl: 2 }, cry: 'dreize|十年前、この城の門を開いて帝国を迎え入れたのは、このドレイゼよ。今さら亡国の小僧に、返す門などない！', death: 'dreize|門を……閉じよ……誰か、門を……。' }],
  ],
  chests: { '1,1': 'twinsword', '3,1': 'boots', '19,1': 'silverbow', '20,1': 'magring', '19,6': 'elixir', '2,14': 'crest', '20,14': 'strring' },
  visits: {},
  events: [
    { t: 5, side: 'e', spawn: [['thief', 9, 8, 16, ['ironsword', 'elixir'], 'atk', { drop: 1 }], ['soldier', 9, 14, 16, ['steellance'], 'atk']], s: 'soldierE|城下の兵が戻ったぞ！　賊を挟み撃ちにしろ！' },
    { t: 8, side: 'e', spawn: [['cav', 10, 10, 16, ['steelsword'], 'atk'], ['merc', 9, 12, 16, ['steelsword'], 'atk']] },
  ],
  base: [
    { n: 'トビの宝物', flag: 'tobi', s: `tobi|王子さま！　これ、あげる。牢屋で拾ったの。きらきらしてるから、ずっと隠してたんだ。
gareth|これは……アルディア騎士の、叙勲の証……！
yuris|ありがとう、トビ。大事に使わせてもらうよ。`, item: 'crest' },

    { n: 'テレーゼの便り', need: ['therese', 'rent'], s: `rent|す、すごい……グリフォンって、触ってもいいんですか。
therese|どうぞ。ただし、耳の後ろだけです。ほかは噛みます。
rent|（ごくり）……あ、温かい。
therese|ふふ。この子が初対面で触らせるなんて。あなた、いい騎士になりますよ。`, item: 'silverlance' },
    { n: 'イサネの問い', need: ['isane'], s: `isane|お前は、敵を斬ったあと、何を思う。
yuris|……名前を、知りたいと思う。知ったら、もっと苦しくなるのに。
isane|そうか。私は長く、何も思わなかった。
isane|近ごろ、少し、重い。……悪くない重さだ。`, item: 'sklring' },
    { n: 'オルグの木彫り', s: `orgh|……これ。
yuris|木彫りの……鳥？　上手いな、オルグ。
orgh|死んだ村の者の数だけ、彫る。……忘れないように。
yuris|……僕にも、彫り方を教えてくれないか。
orgh|……ああ。`, item: 'bldring' },
  ],
  shop: ['steelsword', 'armorsword', 'killsword', 'steellance', 'javelin', 'horselance', 'killlance', 'steelaxe', 'handaxe', 'hammer', 'killaxe', 'steelbow', 'longbow', 'killbow', 'fire', 'thunder', 'light', 'saint', 'mend', 'physic', 'restore', 'vuln', 'antidote', 'elixir', 'sdrink', 'doorkey', 'chestkey', 'crest'],
  pre: `*|鉄冠城グラウベン。アルディア王国が誇った難攻不落の城は、裏切りによって一夜で帝国の手に落ちた。
gareth|守将ドレイゼ……かつての同輩でございます。あの夜、奴が門を開かなければ。
yuris|ガレス。復讐のために戦うのかい。
gareth|……いいえ。奴の首を望んだ夜は、数えきれませぬ。ですが今は、この門を、もう一度民のために開きとうございます。
nagi|内側はあたしの出番だね。宝物庫の匂いがぷんぷんするよ！
theod|敵の僧侶にご注意を。「眠りの杖」は、魔力の低い者ほど、よく効きます。`,
  post: `*|鉄冠城の門が、十年ぶりに開かれた。城下の人々が、恐る恐る、そしてやがて歓声とともに流れ込んできた。
therese|吉報です！　セルヴァが参戦を決めました。南の諸侯も、続々と旗を掲げています！
gareth|……見ておられますか、陛下。
yuris|残るは、王都だけだ。
vict|浮かれるのは早い。王都の手前に、帝国の本隊が布陣した。騎兵と飛竜……率いてるのは「裏切りの騎士」ラグナルだ。
gareth|……ラグナル。
yuris|知っているのか。
gareth|わしが槍を教えた、いちばんの弟子にございます。`,
},
/* ------------------------------------------------------------ 第7章 */
{
  t: '第七章', n: '裏切りの騎士', place: 'アルディア平原', bgm: 'field2', fund: 12000, scene: 'plain', ver: 2,
  obj: { k: 'reach', s: '東の古砦を奪う（砦の中央に立つ）', l: 'ユリスの敗北' },
  map: [
    'mmmfff...ffm~mffm...ffmmmm',
    'mmf...h...f.~.h....f..ffmm',
    'mf..V......f~h..f......ffm',
    ',,,,,,,..f.,w,.h....f...fm',
    '.f....,...h.~.hh..f......f',
    '......,..f..~~.h...f.....f',
    '.h....,......~..f...#####.',
    '....f.,...f..~......#___#.',
    ',,,,,,,,,,,,,=,,,,,,__F_#.',
    '....f.,......~..,...#___#.',
    '.h....,...f.~~..,..f#####.',
    '......,..h..~...,....f...f',
    'f..V,,,.....~.h.,...V....f',
    '......,,,,,,=,,,,..f....ff',
    '.f....f.,...~..f......h.ff',
    ',,,,,,,,,.f.~~.....ff...fm',
    'ff..f...f.ffm~f..ffmmmfmmm',
  ],
  deploy: [[7, 8], [6, 8], [7, 7], [7, 9], [6, 7], [6, 9], [5, 8], [8, 8], [5, 7], [5, 9], [8, 9]],
  units: [
    ['gknight', 6, 13, 8, ['silverlance', 'handaxe', 'steelsword'], 'truce', { id: 'ragnar', ld: 2, sk: ['sol'], join: 'ragnar', grp: 5, cry: 'ragnar|アルディアの遺児か。……ならば示せ。その剣が、民を背負うに足るものかを。' }],
    ['cav', 10, 14, 7, ['steellance'], 'truce', { grp: 5, tag: 'rider', n: '旧王国騎兵' }],
    ['cav', 10, 14, 9, ['steelsword'], 'truce', { grp: 5, tag: 'rider', n: '旧王国騎兵' }],
    ['cav', 10, 15, 8, ['steellance', 'javelin'], 'truce', { grp: 5, tag: 'rider', n: '旧王国騎兵' }],
    // 丘の監視役
    ['dark', 10, 15, 4, ['shadow', 'meteor'], 'wait', { tag: 'watch', drop: 1, n: '監視の呪術師' }],
    ['sniper', 1, 15, 5, ['silverbow'], 'wait', { tag: 'watch', drop: 1, n: '監視の狙撃手' }],
    // 南の橋の守備隊
    ['soldier', 10, 10, 13, ['steellance'], 'rng'],
    ['general', 1, 13, 13, ['silveraxe'], 'rng', { drop: 1 }],
    ['archer', 10, 14, 12, ['steelbow'], 'rng'],
    ['mage', 10, 14, 14, ['thunder'], 'rng'],
    // 古砦の守備隊
    ['armor', 11, 22, 8, ['steellance', 'handaxe'], 'hold', { n: '古砦の守将' }],
    ['archer', 9, 22, 9, ['steelbow'], 'rng'],
    ['priest', 10, 22, 7, ['physic', 'sleep'], 'hold', { drop: 1 }],
    ['paladin', 1, 18, 9, ['steellance', 'steelsword'], 'rng'],
    ['wyvern', 8, 19, 3, ['steelaxe'], 'rng', { wake: 6 }],
  ],
  waves: [
    { id: 'raid', from: 3, to: 3, at: [[0, 3], [0, 15]], ai: 'vill', list: [['cav', 9, ['steelsword'], { tag: 'chase', n: '追撃騎兵' }]], if: () => S.stg === 1 },
    { id: 'van', from: 2, to: 2, at: [[1, 7], [1, 9]], list: [['cav', 9, ['steellance'], { tag: 'chase', n: '追撃騎兵' }]], if: () => S.stg === 1 },
    { id: 'cap', from: 3, to: 3, max: 1, at: [[0, 8]], blockOff: ['chase', 'chase2'], blockS: '街道をふさいだ！<br>追撃隊長は現れず、後続も止まった', if: () => S.stg === 1, s: '*|西の街道に、土煙が上がる。帝国の追撃隊長が、騎兵を率いて現れた。',
      list: [['paladin', 2, ['silversword', 'javelin', 'killlance'], { tag: 'cap', n: '追撃隊長', drop: 1, ld: 1, st: { hp: 4, def: 1 } }]] },
    { id: 'chase', from: 4, to: 10, p: 60, cap: 22, at: [[0, 8]], src: 'cap', srcS: '追撃隊長を失い、後続の足が止まった。<br>もう追っ手は来ない', if: () => S.stg === 1 && alive('cap'),
      list: [['cav', 10, ['steellance'], { tag: 'chase', n: '追撃騎兵' }], ['cav', 10, ['steelsword', 'javelin'], { tag: 'chase', n: '追撃騎兵' }]] },
    { id: 'chase2', from: 4, to: 10, p: 35, cap: 22, at: [[0, 3], [0, 15]], if: () => S.stg === 1 && alive('cap'),
      list: [['merc', 10, ['steelsword'], { tag: 'chase', n: '追撃兵' }], ['soldier', 10, ['javelin'], { tag: 'chase', n: '追撃兵' }], ['archer', 9, ['steelbow'], { tag: 'chase', n: '追撃兵' }]] },
    { id: 'wing', p: 40, max: 3, at: [[25, 4]], if: () => S.stg === 2 && S.turn > S.flags.t7 + 2 && alive('jilda'), list: [['wyvern', 8, ['steellance']], ['wyvern', 8, ['steelaxe']]] },
  ],
  hook(point, fx) {
    if (S.stg !== 1 || point === 'p' || point === 'eend') return; const took = field('p').some(u => u.x === 22 && u.y === 8); if (!took && !(point === 'e' && S.turn >= 11)) return;
    S.stg = 2; S.flags.t7 = S.turn; S.obj = { k: 'boss', s: '飛竜将ジルダを倒す', l: 'ユリスの敗北' }; if (S.wv) S.wv.pend = [];
    let run = 0; for (const u of field('e')) if (u.tag === 'chase' || u.tag === 'cap') { u.ai = 'away'; u.ex = [[0, 8], [0, 3], [0, 15]]; run = 1; }
    const fast = took && S.turn <= 8, w = [['wyvern', 14, 24, 3, [S.hard ? 'silverlance' : 'steellance', 'handaxe', 'crest'], 'atk', { id: 'jilda', boss: 1, ld: 3, drop: 1, st: { hp: 10, str: 1, skl: 6, spd: 4, def: 2 }, cry: 'jilda|裏切り者も、王子様も、空から見りゃ同じ蟻さ。竜の餌になりな！', death: 'jilda|堕ちる……あたしが……？　空が……遠い……。' }], ['wyvern', 8, 23, 4, ['steellance'], 'atk'], ['wyvern', 8, 25, 5, ['steelaxe', 'handaxe'], 'atk']];
    if (!fast) w.push(['wyvern', 9, 25, 2, ['steellance'], 'atk']); if (!fast && S.hard) w.push(['wyvern', 9, 22, 3, ['killlance'], 'atk']);
    fx.push({ k: 'talk', s: took ? `yuris|砦は取った！　みんな、ここへ集まれ！${run ? '\n*|退路を断たれるのを恐れ、西の追撃隊が引き上げていく。' : ''}
jilda|ちっ、砦ひとつ守れないのかい、役立たずども。……竜騎兵、出るよ！${fast ? '\njilda|なに、鞍もつけてない奴がいる？　もういい、動ける騎だけで来な！' : ''}` : `jilda|いつまで蟻の相手をしてるんだい！　もういい、あたしが片づける。竜騎兵、出な！${run ? '\n*|手柄を奪われるのを嫌い、西の追撃隊が引き上げていく。' : ''}` });
    const dr = spawn(w); for (const u of dr) u.born = S.turn;
    fx.push({ k: 'spawn', u: dr, boss: 1 }, { k: 'obj' }, { k: 'toast', s: '竜騎兵は次の敵の番から動く。守りを固めよう' });
  },
  talks: [
    { a: ['gareth', 'yuris'], b: 'ragnar', hint: 1, if: () => !ragReady(), s: () => S.units.some(u => u.tag === 'rider' && u.dead && !u.freedom) ? `ragnar|……退かれよ。部下の血も乾かぬうちに、旗は替えられぬ。
ragnar|だが、あの竜の女が動けば……もはや、王都に義理立てすることもあるまい。` : `ragnar|……それ以上、近寄るな。背に、目がある。
*|ラグナルは顔を動かさず、東岸の丘を目で示した。
ragnar|呪術師と、狙撃手だ。あれが見ている限り、私が剣を下ろせば、王都の人質が死ぬ。
@A|……わかった。北の浅瀬からなら、丘に出られる。` },
    { a: ['gareth'], b: 'ragnar', join: 'ragnar', turn: 5, if: () => ragReady(), s: `gareth|ラグナル。槍の握りが、また甘くなっておるぞ。
ragnar|……師匠。生きて、おられたか。
gareth|お前が帝国に降ったと聞いたとき、わしは斬りに行こうと思った。だが、鉄冠城の民が教えてくれたわ。
gareth|お前が膝を屈したから、王都の民は殺されずに済んだのだと。……なぜ、言わなんだ。
ragnar|言えば、言い訳になりましょう。
gareth|馬鹿弟子が。……十年、よう一人で耐えた。帰ってこい。
ragnar|…………。
ragnar|全騎、旗を替えよ！　我らはこれより、アルディアの騎士である！` },
    { a: ['yuris'], b: 'ragnar', join: 'ragnar', turn: 5, if: () => ragReady(), s: `yuris|ラグナル卿。剣を納めてくれ。僕は、あなたを裁きに来たんじゃない。
ragnar|私は帝国の将だ。あなたの父君を、見殺しにした男だ。
yuris|鉄冠城の人たちに聞いた。あなたが降ったから、王都の民は生き延びたと。
yuris|父上でも、きっと同じことを頼んだはずだ。……長い間、民を守ってくれて、ありがとう。
ragnar|…………陛下と、同じ目をしておられる。
ragnar|全騎、旗を替えよ！　我らはこれより、アルディアの騎士である！` },
  ],
  visits: {
    '3,12': { s: 'woman|ラグナル将軍は、あたしらには優しい方だよ。将軍の部下も、もとは王国の騎士さ。……傷つけないでやっておくれ。\nwoman|これ、将軍に預かったまま返せなかった剣だよ。持っておいき。', item: 'silversword' },
    '4,2': { s: 'elder|西の街道から、追撃隊が来ますぞ。隊長は用心深い男でな、街道の入口をふさがれたら、決して出てはきますまい。隊長が来ねば、後ろの連中も動けん。\nelder|東の古砦を押さえれば、連中は退路を心配して逃げ帰るでしょうな。……これは王家ゆかりの薬。お持ちくだされ。', item: 'elixir', gold: 3000 },
    '20,12': { s: 'man|空の竜には弓と風の魔法だ。古砦なら入口は一つ、竜だって屋根の下へは降りてこられねえ。\nman|うちに一張りだけ、いい弓がある。使ってくれ！', item: 'killbow' },
  },
  events: [
    { t: 1, side: 'p', s: `gareth|西からは追撃隊、行く手にはラグナルの隊。長居はできませぬぞ。
vict|道は三つだ。中央の橋はラグナルが塞いでる。南の橋は守備隊つき。北の浅瀬は、馬じゃ渡れねえ。
yuris|東の古砦を奪えば、追っ手も諦めるはずだ。……足の速い者を先に行かせるか、みんなで追っ手を叩いてから進むか。
*|※地図の足音の印は、次の敵の番に増援が現れる場所です。その上に味方が立てば、ふさぐことができます。\n*|※ラグナルの隊は、こちらから攻撃しない限り戦いません。` },
  ],
  base: [
    { n: 'ガレスの告白', need: ['gareth'], s: `gareth|殿下。もし、わしの槍がラグナルに届かなんだときは……。
yuris|言わないでくれ、ガレス。
gareth|……は。年寄りの悪い癖ですな。
yuris|あなたにはまだ、教わっていないことがたくさんある。麦酒の飲み方とか、歌とか。
gareth|ふ……ははは！　それは、死ねませぬな。`, item: 'sdrink' },
    { n: 'ロゼッタとセオドア', need: ['rosetta', 'theod'], s: `rosetta|先生。禁書を解いたこと、まだ気にしてるの。
theod|ええ。私が知りたがったばかりに、大勢が死にました。
rosetta|……知ることは悪くない。火も本も、使う人間の問題よ。そう教えてくれたの、先生でしょ。
theod|……参りましたね。よい生徒を持ったものです。`, item: 'saint' },
  ],
  shop: ['steelsword', 'armorsword', 'killsword', 'silversword', 'steellance', 'javelin', 'horselance', 'killlance', 'silverlance', 'steelaxe', 'handaxe', 'hammer', 'killaxe', 'steelbow', 'longbow', 'killbow', 'fire', 'wind', 'thunder', 'volcan', 'light', 'saint', 'mend', 'physic', 'restore', 'vuln', 'antidote', 'elixir', 'sdrink', 'crest'],
  pre: `*|王都を望むアルディア平原。麦の穂が揺れるはずの大地を、黒鉄の騎馬隊が埋めていた。
ragnar|……来たか。
jilda|何をぼさっとしてるのさ、ラグナル。昔の仲間が恋しくなったかい？
ragnar|私の隊は中央の橋を守る。貴公は後ろで、好きにされよ。
jilda|ふん。丘の上から、ちゃあんと見張らせてるからね。
jilda|ふん。妙な真似をしたら、王都の人質がどうなるか、忘れるんじゃないよ。
*|――同じころ、ユリスの陣。
gareth|殿下。ラグナルのことは、わしにお任せくだされ。槍ではなく、言葉で済むのなら……。
yuris|うん。彼の隊とは、できるだけ戦わないようにしよう。
rent|殿下！　西の街道から、帝国の追撃隊です！　挟まれます！
yuris|ここで立ち止まれば終わりだ。……東の古砦へ！`,
  alt: {
    y: `ragnar|殿下。これを。……十年間、私の寝所の床下で眠っておりました。
gareth|こ、これは……王剣アルディオン！
ragnar|落城の夜、陛下から託されました。「いつか、これを握る者が来る」と。`,
    n: `rent|敵将の天幕に、古い剣が……。ラグナル将軍の書き置きがあります。
gareth|……「陛下より託されし王剣、いつか正しき手に」。ラグナル……お前という奴は……。
yuris|王剣、アルディオン……。`,
  },
  post: `*|竜が墜ち、平原に静けさが戻った。
@ragnar
yuris|みんな、本当にありがとう。ここまで来られたのは、僕一人の力じゃない。
gareth|殿下。王剣は、主を選ぶと申します。さあ、お手に。
*|ユリスが柄を握ると、曇っていた刃に、暮れゆく空の色がともった。
yuris|……温かい。
elna|まるで、残照みたい。
yuris|行こう。――父上の、いや、みんなの都へ。`,
},
/* ------------------------------------------------------------ 終章 */
{
  t: '終章', n: '残照の王都', place: '王都アルディア', bgm: 'final', scene: 'capital', night: 2,
  obj: { k: 'seize', s: 'ザハクを倒し、玉座を制圧', l: 'ユリスの敗北' },
  map: [
    '########################',
    '#C__#____P_+T+_P____#__C',
    '#___#______+++______#__#',
    '#___D___P___+___P___D__#',
    '#___#_______+_______#__#',
    '##D####_P___+___P_####D#',
    '#____#______+______#___#',
    '#_P__D__P___+___P__D_P_#',
    '#____#______+______#___#',
    '#____####D##D##D####___#',
    '##D##______,,______##D##',
    '...,,,,,,,,,,,,,,,,,,,..',
    '.H.,..x...f,,f...x..,.H.',
    '...,.F......,......F,...',
    '~~~=~~~~~~~~=~~~~~~~=~~~',
    '~~~=~~~~~~~~=~~~~~~~=~~~',
    '...,....f...,...f...,...',
    '.S.,,,,,,,,,,,,,,,,,,.V.',
    '....x..f....,....f..x...',
    'ff.........,,,.......fff',
  ],
  deploy: [[12, 18], [11, 18], [13, 18], [10, 18], [14, 18], [11, 19], [12, 19], [13, 19], [9, 18], [15, 18], [10, 17], [14, 17]],
  units: [
    ['paladin', 1, 12, 13, ['silverlance', 'javelin'], 'rng'],
    ['cav', 12, 4, 13, ['steellance'], 'rng', { wake: 2 }],
    ['cav', 12, 19, 12, ['steelsword', 'javelin'], 'rng', { wake: 2 }],
    ['soldier', 12, 3, 15, ['killlance'], 'rng'],
    ['soldier', 12, 20, 15, ['steellance'], 'rng'],
    ['sniper', 1, 10, 12, ['steelbow'], 'rng'],
    ['mage', 12, 14, 12, ['thunder', 'volcan'], 'rng', { drop: 1 }],
    ['general', 1, 12, 11, ['silverlance', 'handaxe'], 'rng'],
    ['wyvern', 10, 7, 8, ['steellance'], 'rng', { wake: 4 }],
    ['wyvern', 10, 17, 8, ['steelaxe'], 'rng', { wake: 4 }],
    ['smaster', 1, 3, 7, ['killsword'], 'rng', { drop: 1 }],
    ['armor', 13, 2, 8, ['silverlance', 'chestkey'], 'rng', { drop: 1 }],
    ['warrior', 1, 21, 7, ['silveraxe', 'chestkey'], 'rng', { drop: 1 }],
    ['dark', 13, 20, 8, ['shadow', 'venom'], 'rng'],
    ['general', 1, 10, 7, ['silverlance', 'javelin'], 'rng', { grp: 8 }],
    ['general', 1, 14, 7, ['silveraxe', 'handaxe'], 'rng', { grp: 8 }],
    ['hero', 1, 12, 6, ['silversword'], 'rng', { grp: 8 }],
    ['sage', 1, 9, 6, ['volcan', 'physic'], 'rng', { grp: 8 }],
    ['priest', 13, 15, 6, ['sleep', 'mend'], 'rng', { grp: 8 }],
    ['sniper', 1, 7, 6, ['steelbow'], 'rng', { grp: 8 }],
    ['dark', 13, 7, 2, ['meteor', 'shadow'], 'rng', { grp: 9 }],
    ['dbishop', 1, 17, 2, ['venom', 'silence'], 'rng', { grp: 9 }],
    ['governor', 5, 12, 4, ['dragonlance', 'silveraxe'], 'hold', { id: 'volg', boss: 1, ld: 3, sk: ['wrath'], cry: 'volg|来たか、レオンの倅。十年前、貴様の父もその目で儂を睨んだ。――命乞いひとつせずにな！', death: 'volg|見事……。だが、遅い……。あの司祭は、もう……民の命を、贄に……。急げ、小僧……。' }],
    ['dbishop', 8, 12, 1, ['obsidian'], 'hold', { id: 'zahak', boss: 1, ld: 3, sk: ['nihil'], st: { hp: 14, mag: 1, skl: 2, spd: 1, def: 5 }, cry: 'zahak|王も、総督も、皇帝すらも、門を開くための鍵にすぎぬ。さあ、貴様の血で最後の錠を外すがよい。', death: 'zahak|なぜ……消えぬ……。日はとうに、沈んだ……はず……。' }],
  ],
  chests: { '1,1': 'elixir', '23,1': 'defring' },
  visits: {
    '1,12': { s: 'man|王子様……本当に、王子様なのか。地下牢に攫われた人は、みんな玉座の間の下だ。どうか、どうか頼む！', item: 'elixir' },
    '22,12': { s: 'child|おひげのおじちゃん（ラグナル）がね、いつもパンをくれたの。おじちゃんも、助けてあげてね。', item: 'sdrink' },
    '22,17': { s: 'oldwoman|十年……十年、待っておりました。陛下からお預かりしたものを、ようやくお返しできます。', item: 'strring', gold: 5000 },
  },
  shops: { '1,17': ['silversword', 'silverlance', 'silveraxe', 'silverbow', 'javelin', 'handaxe', 'volcan', 'saint', 'physic', 'mend', 'elixir', 'vuln', 'doorkey', 'chestkey'] },
  events: [
    { t: 5, side: 'e', spawn: [['cav', 12, 0, 16, ['steellance'], 'atk'], ['paladin', 1, 23, 16, ['silversword'], 'atk']], s: 'soldierE|反乱軍だ！　外郭の兵は全員、王宮前へ集結せよ！' },
    { t: 8, side: 'e', spawn: [['wyvern', 10, 0, 11, ['steellance'], 'atk'], ['wyvern', 10, 23, 11, ['steelaxe'], 'atk']] },
    { dead: 'volg', s: `volg|見事……。だが、遅い……。
volg|あの司祭は、もう……民の命を、贄に……。急げ、小僧……。
zahak|愚かな将よ。最後まで、使えぬ駒であった。
zahak|だが充分だ。流れた血が、門を満たした。――起きよ、我が影たち！`, spawn: [['dark', 13, 10, 2, ['shadow'], 'atk'], ['dark', 13, 14, 2, ['shadow'], 'atk'], ['smaster', 1, 11, 3, ['killsword'], 'atk'], ['merc', 12, 13, 3, ['steelsword'], 'atk']] },
  ],
  base: [
    { n: '最後の夜', s: `yuris|眠れないのか、エルナ。
elna|あなたこそ。……ねえ、覚えてる？　小さいころ、あなたが言ったこと。
yuris|どれだろう。
elna|「夕焼けの続きが見たい」って。日が沈んだあと、どうなるのか見届けるんだって、丘で頑張って、結局いつも寝ちゃったの。
yuris|……はは。そうだった。
elna|明日は、起きていてね。夜が明けるまで、ずっと。
yuris|ああ。約束する。`, item: 'elixir' },
    { n: 'ラグナルとガレス', need: ['ragnar', 'gareth'], s: `ragnar|師匠。あの夜のことを、一度だけ話させてください。
gareth|いらん。
ragnar|しかし。
gareth|戦が終わったら、酒の肴に聞いてやる。だから、死ぬな。……命令だ、馬鹿弟子。
ragnar|……御意。`, item: 'silversword' },
    { n: '麦酒の前借り', need: ['vict', 'isane'], s: `vict|イサネ。この戦が終わったら、どうする。
isane|考えたことがない。
vict|俺は東に行くつもりだ。お前の国の、茶ってやつを飲んでみたい。
isane|……苦いぞ。
vict|構わねえさ。
isane|……案内くらいは、してやる。`, item: 'elixir' },
  ],
  shop: ['silversword', 'killsword', 'armorsword', 'steelsword', 'silverlance', 'killlance', 'javelin', 'horselance', 'silveraxe', 'killaxe', 'hammer', 'handaxe', 'silverbow', 'killbow', 'longbow', 'wind', 'thunder', 'volcan', 'light', 'saint', 'mend', 'physic', 'restore', 'sleep', 'warp', 'vuln', 'elixir', 'sdrink', 'doorkey', 'chestkey', 'crest'],
  pre: `*|王都アルディア。かつて「麦の都」と呼ばれた街は、赤黒い空の下に沈んでいた。
theod|あの光……教団の儀式は、もう始まっています。攫われた人々の命を使い、玉座の下の「門」を開くつもりです。
yuris|止めよう。今夜のうちに。
gareth|十年前、わしはこの門から、殿下を抱いて逃げました。……背中に、燃える城を見ながら。
yuris|今度は、前を向いて入ろう。一緒に。
rent|全軍、準備できています！
yuris|みんな。僕は、王になるために来たんじゃない。もう誰も、夜に怯えて灯を消さなくていいように――それだけのために、ここへ来た。
yuris|生きて、朝を見よう。――進軍！`,
  post: `*|闇が裂け、玉座の間に、東の窓から光が射した。
elna|……ユリス、見て。
yuris|……夜明けだ。
gareth|陛下……レオン陛下。お約束、果たしましたぞ。……ユリス様を、都へ、お連れしましたぞ……。
yuris|ガレス。泣き虫なのは、父上だけじゃなかったんだな。
miley|ちょっと、みんな外！　街じゅうに、灯がともってる！
*|十年の間、息をひそめていた窓という窓に、灯がともっていた。朝の光の中で、それでも誰も、消そうとはしなかった。
yuris|残照は……消えなかった。みんなが、守っていてくれたんだ。
elna|おかえりなさい、ユリス。
yuris|――ただいま。`,
},
];
