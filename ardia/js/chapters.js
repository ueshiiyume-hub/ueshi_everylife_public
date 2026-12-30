'use strict';
/* ============================================================
 * 章データ
 * map    : 地形（文字は data.js の D.terrain を参照）
 * units  : [兵種, Lv, x, y, [持ち物], AI, {オプション}]
 *   AI   : rng=射程内に入ると動く / atk=進軍 / hold=不動 / vill=村を襲う / flee=離脱地点へ
 * 台詞   : 「話者|本文」を1行ずつ。* は地の文
 * ============================================================ */
/* 7章：ラグナルが旗を替えられるか（監視役が消え、部下が無事であること。竜騎兵が動いた後は、いつでも） */
const ragReady = () => S.stg === 2 || ((S.flags.hostage >= 2 || !alive('watch')) && !S.units.some(u => u.tag === 'rider' && u.dead && !u.freedom));
/* 2章：落石の届く谷底 */
const ROCKZ = []; for (let y = 2; y <= 4; y++) for (let x = 8; x <= 10; x++) ROCKZ.push([x, y]);
/* 終章：砕いた祭壇の数 */
const altars = () => ['alW', 'alE', 'alC'].filter(actDone).length;
/* 谷の麦：荷車を三台以上取り返していれば、軍に食べ物が届いて疲れが抜ける */
const valleyWheat = s => { if (!(S.flags.grain >= 3)) return ''; for (const u of S.units) u.ft = 0; return `*|ロウ渓谷から、荷車が一台、軍を追いかけてきた。焼きたてのパンの匂いがする。\n${s}`; };
/* 人質を救い出していれば、指輪を見せてから話す */
const ringLine = w => S.flags.hostage >= 2 && alive('watch') ? `${w}|これを見てくれ。……王都の水路から連れ出した人が、預けてくれた指輪だ。\nragnar|――っ。これは……。まさか、皆、無事なのか。\n${w}|無事だ。もう、背中の目を恐れなくていい。\n` : '';
const CH = [
/* ------------------------------------------------------------ 第1章 */
{
  t: '第一章', n: '辺境の灯', place: 'アルディア辺境 フィオの村', bgm: 'field1', fund: 1500, scene: 'village', ver: 2,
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
    ['soldier', 1, 10, 8, ['ironlance'], 'rng'],
    ['soldier', 2, 13, 4, ['slimlance'], 'rng'],
    ['archer', 1, 14, 6, ['ironbow'], 'rng'],
    ['soldier', 2, 14, 9, ['ironlance', 'vuln'], 'rng'],
    ['soldier', 1, 15, 4, ['ironlance'], 'rng'],
    ['soldier', 1, 14, 1, ['slimlance'], 'hold', { tag: 'horn', n: '角笛手' }],
    ['thief', 1, 8, 8, ['slimsword', 'killlance'], 'wait', { tag: 'tax', drop: 1, n: '徴税官', cry: 'taxman|ひいっ、く、来るな！　わしは帝国の徴税官じゃぞ！　この槍は、総督閣下に差し上げる大事な品じゃ！　誰が返すものか！' }],
    ['armor', 3, 16, 5, ['ironlance'], 'hold', { id: 'goz', boss: 1, cry: 'goz|村人のくせに、帝国に刃向かう気か！　この村の麦も人間も、全部、帝国のものだ！　逆らえばどうなるか、思い知らせてやる！', death: 'goz|ば、馬鹿な……この俺が、村の小僧に負けるだと……？　いや、その剣の紋章……まさか、お前、アルディア王家の……！' }],
  ],
  visits: {
    '2,4': { s: 'elder|おお、ユリス様！　よくぞご無事で！　エルナの礼拝堂から、傷薬を預かっております。さあ、どうかお持ちくだされ！\nelder|それから、お願いがございます。南の街道に、帝国の徴税官がおります。村で代々大事にしてきた槍を、無理やり取り上げていったのです！\nelder|あやつは、もうじき槍を持ったまま逃げてしまいます。悔しくてなりません……。どうか、その前に取り返してくだされ！\nelder|それと、ひとつ助言を。敵は倒すだけでなく、生け捕りにもできます。自分より体の小さい相手を弱らせて、「捕獲」するのです。\nelder|捕まえれば、武器も道具も、全部こちらの物になりますぞ。お金のないわしらには、いちばんありがたい稼ぎ方でございます。', item: 'vuln' },
    '4,2': { s: 'man|来てくれたのか、助かった！　俺は戦えないが、昔、兵隊をやってたんだ。せめて、知ってることを教えさせてくれ！\nman|いいか、剣は斧に強い。斧は槍に強い。槍は剣に強い。強いほうの武器で戦えば、ぐっと当たりやすくなるぞ！\nman|それと、森や山の中にいれば、敵の攻撃をよけやすい。橋のそばで待ち構えて、渡ってきた敵を順番に倒すのも手だ。頼む、死なないでくれよ！' },
    '4,7': { s: 'woman|ああ、怖かった！　帝国の兵隊が、いつ入ってくるかと思って、ずっと震えてたのよ。\nwoman|そうだ、うちの人が言ってたことを教えるわね。重い武器は、体の小さい人が持つと、動きが遅くなっちゃうんですって。\nwoman|それから、攻撃の速さが相手より４以上高ければ、続けて二回攻撃できるそうよ。逆に、自分が遅いと二回やられちゃうから、気をつけてね！' },
    '6,10': { s: 'child|お兄ちゃんたち、悪い兵隊をやっつけてくれるの！？　すごい！　じゃあ、これあげる！　毒を治すお薬なんだ。ぼくの宝物だけど、使っていいよ！', item: 'antidote' },
  },
  waves: [
    { id: 'road', from: 3, to: 11, p: 65, max: 7, cap: 12, at: [[17, 4], [17, 8]], if: () => alive('horn'), src: 'horn', srcS: '角笛が途絶えた。<br>もう増援は来ない', s: '*|北の丘で、帝国の兵が角笛を吹き鳴らした。音を聞いた敵の仲間が、村へ駆けつけてくる。\nsoldierE|応援を呼ぶ角笛だ！　村の連中が、帝国に逆らっているらしいぞ！　急いで助けに行け！', blockS: '街道をふさぎ、増援を食い止めた！',
      list: [['soldier', 1, ['ironlance']], ['bandit', 1, ['ironaxe']], ['soldier', 2, ['ironlance', 'vuln']]] },
  ],
  hook(point, fx) {
    const t = S.units.find(u => u.tag === 'tax'); if (t && t.on && !t.by && t.ai !== 'away' && (t.ai === 'atk' || (point === 'e' && S.turn >= 3))) { t.ai = 'away'; t.ex = [[17, 8]]; if (seen(t)) fx.push({ k: 'talk', s: 'taxman|じょ、冗談じゃない！　こんな所で死んでたまるか！　わしは、この槍を持って先に帰るぞ！　お前たち、ここに残ってわしを守れ！' }); }
    if (t && !t.on && !t.dead && !t.by && !S.fired.tax) { S.fired.tax = 1; fx.push({ k: 'toast', s: '徴税官に逃げられた……' }); }
    const g = S.units.find(u => u.id === 'goz'); if (g && g.by) S.flags.goz = 1;
  },
  legacy() { const t = S.units.find(u => u.tag === 'tax'); if (t && !t.on && !t.dead && !t.by) S.flags.tax = 1; },
  events: [
    { t: 1, side: 'p', s: `gareth|ユリス様、川にかかる橋は二本ございます。敵は、その両方から攻めてまいりますぞ！　わしらは、たったの五人だというのに……。
miley|ねえ、見て！　北の丘に、角笛を持った兵がいる！　あれを吹かれたら、敵の仲間がどんどん集まってきちゃうわ！
orgh|南の道に、徴税官がいる。……村の大事な槍を、盗んでいく気だ。許せん。
yuris|どっちも放っておけない！　でも、この人数で全部を追いかけたら、村を守る人がいなくなってしまう……。
gareth|落ち着きなされ。橋で待ち構えて守るもよし、こちらから攻めるもよし。ユリス様がお決めになったとおりに、わしらは戦いますぞ。
yuris|……わかった。どこへ誰が行くか、僕が決めるよ。みんな、絶対に死なないでくれ！` },
    { t: 2, side: 'p', join: [['rent', 0, 8]], s: '*|村の西から、槍を抱えた少年が息を切らして走ってきた。ガレスの弟子で、見習い騎士のレントだ。\nrent|師匠ーっ！　遅くなって、すみません！　隣の村までお使いに行ってて、知らせを聞いて走って戻りました！　みんな、無事ですか！？\ngareth|遅いぞ、レント！　心配させおって！　……だが、よく来てくれた。お前は、ユリス様のそばでお守りするのだ。\nrent|はいっ！　任せてください！　ユリス様は、僕が絶対に守ってみせます！' },
  ],
  pre: `*|山と麦の国アルディアが、ガルゼナ帝国に滅ぼされてから十年。王は殺され、都は焼かれ、人々は今も、帝国の重い税に苦しんでいる。
*|だが、王の一人息子ユリスは生きていた。騎士ガレスに助け出され、王子だということを隠しながら、辺境の村フィオで育ったのだ。
*|ある日の夕暮れ。村はずれの丘で、ユリスが一人、西の空を見つめている。そこへ、一緒に育ったエルナが迎えに来た。
elna|ユリス、やっぱりここにいた！　もう、捜したのよ？　……また、お城のあったほうを見ていたの？
yuris|うん……。心配させてごめん。父上のいた都は、あの夕日の下にあるんだなって思ったら、なんだか寂しくなってしまって。
elna|そう……。ねえ、空を見て。お日様はもう沈んだのに、まだあんなに明るいでしょう？　こういう光を「残照」っていうの。
yuris|残照……。
elna|お日様が見えなくなっても、光はちゃんと残ってる。アルディアの国も同じよ。あなたがここにいるんだもの、まだ、なくなってなんかいないわ。
yuris|エルナ……。ありがとう。そう言ってもらえると、すごく元気が出るよ。
@shock
miley|大変よ、ユリス！　帝国の兵隊が、橋を渡ってくる！　麦を全部よこせって！　それに、若い人も無理やり連れていくつもりよ！
yuris|なんだって！？　麦を全部取られたら、みんな、冬を越せないじゃないか！
orgh|カルとトビが、もう捕まった。追いかけたが、間に合わなかった。……くそっ！
yuris|トビまで！？　まだ、あんなに小さい子なのに……！
gareth|ユリス様、お聞きください。ここで戦えば、王子が生きていることを、帝国に知られてしまいます。もう、静かに暮らすことはできませんぞ。
yuris|……怖いよ、ガレス。王子らしいことなんて、僕には何もできない。でも、この村のみんなは、よそから来た僕を、家族みたいに育ててくれたんだ。
yuris|だから、今度は僕がみんなを守りたい！　お願いだ、ガレス。力を貸してくれ！
gareth|おお……！　ご立派になられましたな……！　もちろんですとも！　このガレス、命に代えても、ユリス様をお守りいたします！
miley|あたしも行くわ！　村をめちゃくちゃにされて、黙ってられるもんですか！
orgh|俺もだ。村は、俺たちで守る。
elna|わたしも行く！　けがをしたら、すぐに治すから。……だからみんな、無茶だけはしないでね！`,
  post: `*|帝国の兵を追い払い、フィオの村は守られた。村人たちは抱き合って喜んでいる。だが、連れていかれたカルとトビの姿は、どこにもなかった。
miley|やった……勝ったわ！　あたしたち、帝国の兵隊に勝ったのよ！　ねえユリス、もっと喜びなさいよ！
yuris|うれしいよ。みんなが無事で、本当によかった。……でも、カルとトビを助けられなかった。二人とも、今ごろ、どんなに怖い思いをしてるか……。
miley|あ……。そうよね。ごめん、あたし、浮かれちゃって……。
gareth|おそらく二人は、谷の向こうのベルゲン砦に連れていかれたのでしょう。帝国に逆らった者を閉じこめる、大きな牢屋がある砦です。
yuris|牢屋に！？　すぐに助けに行かないと！
elna|待って、村のみんなはどうするの？　負けたと知ったら、帝国はもっと大勢の兵隊を送ってくるわ。ここにいたら危ない！
orgh|森の奥に、隠れ里がある。みんなには、そこへ逃げてもらう。……もう、話はつけた。
yuris|ありがとう、オルグ。それなら安心だ。よし、行こう、ベルゲン砦へ！　カルとトビを、必ず連れて帰るんだ！
gareth|承知しました！　ですが、砦へ行くには、まず谷を通らねばなりませぬ。今は山賊のすみかになっておるそうです。どうか、油断なさいますな。`,
},
/* ------------------------------------------------------------ 第2章 */
{
  t: '第二章', late: ['nagi'], n: '山賊の谷', place: 'ロウ渓谷', bgm: 'field1', fund: 2500, scene: 'valley', ver: 2,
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
    ['bandit', 2, 13, 5, ['ironaxe', 'vuln'], 'rng'],
    ['bandit', 2, 11, 9, ['ironaxe'], 'atk'],
    ['bandit', 2, 4, 9, ['ironaxe'], 'atk'],
    ['archer', 2, 10, 7, ['ironbow'], 'rng'],
    ['fighter', 3, 8, 5, ['steelaxe'], 'rng'],
    ['bandit', 3, 7, 4, ['ironaxe'], 'rng'],
    ['archer', 3, 11, 3, ['ironbow'], 'rng'],
    ['bandit', 3, 12, 3, ['ironaxe'], 'hold', { tag: 'rock', n: '落石係' }],
    ['bandit', 2, 2, 6, ['handaxe'], 'hold', { tag: 'lookw', n: '西の見張り' }],
    ['bandit', 2, 15, 6, ['handaxe'], 'hold', { tag: 'looke', n: '東の見張り' }],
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
  waves: [
    { id: 'west1', from: 4, to: 4, at: [[1, 9]], ai: 'vill', if: () => alive('lookw'), blockS: '西の山道をふさいだ！', list: [['bandit', 2, ['ironaxe']]] },
    { id: 'east1', from: 4, to: 4, at: [[18, 8]], ai: 'vill', if: () => alive('looke'), blockS: '東の山道をふさいだ！', list: [['bandit', 2, ['ironaxe', 'vuln']]] },
    { id: 'west', from: 5, to: 10, p: 60, max: 3, cap: 16, at: [[1, 9]], ai: 'vill', if: () => alive('lookw'), src: 'lookw', srcS: '西の指笛が途絶えた。<br>西からの増援は止まった', blockS: '西の山道をふさいだ！', list: [['bandit', 3, ['ironaxe']], ['bandit', 3, ['handaxe']]] },
    { id: 'east', from: 5, to: 10, p: 60, max: 3, cap: 16, at: [[18, 8]], ai: 'vill', if: () => alive('looke'), src: 'looke', srcS: '東の指笛が途絶えた。<br>東からの増援は止まった', blockS: '東の山道をふさいだ！', list: [['bandit', 3, ['ironaxe']], ['fighter', 2, ['ironaxe']]] },
  ],
  mark: () => actDone('rock') ? null : ROCKZ,
  acts: [{ id: 'rock', k: 'rocks', x: 12, y: 3, n: '岩を落とす', do(u, fx) { const l = hurtZone('e', ROCKZ, 16); fx.push({ k: 'map', x: 9, y: 3 }); if (l.length) fx.push({ k: 'dmg', l }); fx.push({ k: 'toast', s: l.length ? '谷底の山賊が、岩に巻き込まれた！' : '岩は、誰もいない谷底に転がった' }); } }],
  hook(point, fx) {
    if (point === 'e' && !actDone('rock') && alive('rock') && field('p').some(u => ROCKZ.some(([x, y]) => u.x === x && u.y === y))) { S.fired.arock = 1; const l = hurtZone('p', ROCKZ, 9); fx.push({ k: 'talk', s: 'soldierB|かかったぜ、落とせ落とせぇ！' }, { k: 'map', x: 9, y: 3 }, { k: 'dmg', l }); }
    if (point === 'p' && S.turn === 11) fx.push({ k: 'toast', s: '山賊が倉の麦に火をかけた。<br>急いで奪い返す好機は去った' });
  },
  reward() {
    const o = []; let b = 0; for (const r of S.map) b += (r.match(/x/g) || []).length; if (!b) o.push({ s: '谷の村をすべて守った礼', item: 'strring' }); if (S.turn <= 10) o.push({ s: '焼かれる前に倉を押さえた', gold: 2500 }); return o;
  },
  legacy() { if (!S.map.some(r => r.includes('x'))) S.flags.valley = 1; },
  events: [
    { t: 1, side: 'p', s: `*|（谷のどこかで、指笛が鳴っている）
miley|左右の丘に、見張りがいるわ。あの指笛で、山の仲間を呼んでるのね。
gareth|それだけではございませぬ。砦の前の谷底……東の丘の上に、岩が積んであります。固まって通れば、ひとたまりもない。
rent|じゃあ、先にあの丘を取れば、こっちが落とせるんですね！
*|※橙色のマスは、落石に巻き込まれる場所です。丘の岩は、奪えば自分で落とせます。` },
  ],
  base: [{ n: '捕らえたゴズ', flag: 'goz', s: `goz|……谷の山賊か。ふん、あいつらに上前をはねさせてるのは、うちの隊よ。
goz|頭目の砦へまっすぐ行くのはやめときな。東の丘に、岩を積んでる奴がいる。固まって通りゃ、頭の上から降ってくるぜ。
gareth|妙に親切だな。
goz|命を取らねえと言ったろう。……借りは作らねえ主義だ。俺の槍も、持っていけ。`, item: 'steellance' }, { n: 'ガレスと語る', s: `yuris|ガレス。父上は、どんな王だった？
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
miley|山道から次の一団が下りてくるまで、少しだけ間があるわ。村へ走るなら、今よ。
*|※四ターン目から、山賊が東西の山道に現れて村へ向かい、たどり着くと焼き払います。先に訪ねれば品物がもらえます。三つとも守れば、谷の人々から礼があるでしょう。`,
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
  legacy() { S.flags[S.alarm ? 'loud' : 'quiet'] = 1; },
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
miley|狩人だもの。目はいいの。`, item: 'javelin' }, { n: 'ヨナと麦袋', need: ['yona', 'nagi'], s: `nagi|なあ、谷の若者。あんた、なんで逃げなかったのさ。荷車なんて捨てて。
yona|……逃げたら、村が焼かれると思って。もう焼かれたって、言われてたのに。変ですよね。
nagi|変じゃないよ。
nagi|あたしも昔、帰る家がないのに、毎晩帰り道を数えてた。……ほら、食いな。くすねたんじゃないよ、ちゃんと買ったやつ。
yona|……半分、食べます？
nagi|ばーか。……もらう。`, item: 'vuln' }],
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
  t: '第四章', n: '夜霧の森', place: '霧の森 ネヴェル', bgm: 'dungeon', fund: 4500, scene: 'forest', ver: 2, fog: 3, night: 1,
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
    '...,..ff.rr.,,...fHf',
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
    ['dark', 7, 3, 2, ['shadow', 'venom'], 'hold', { tag: 'caller', drop: 1, n: '招きの術師', cry: 'darkE|森の闇よ、贄はここだ。集え……集え……。' }],
    ['archer', 6, 3, 4, ['longbow'], 'rng', { drop: 1 }],
    ['fighter', 7, 10, 5, ['steelaxe'], 'rng'],
    ['mage', 7, 13, 5, ['thunder'], 'rng'],
    ['dark', 7, 11, 2, ['shadow'], 'rng'],
    ['priest', 7, 15, 3, ['physic'], 'rng'],
    ['armor', 7, 15, 1, ['steellance'], 'rng'],
    ['merc', 7, 17, 3, ['killsword'], 'rng', { drop: 1 }],
    ['myrm', 7, 14, 7, ['killsword'], 'rng', { id: 'isane', sk: ['astra', 'vantage'], join: 'isane', pcc: 3, cry: 'isane|……斬る理由は、ない。だが、斬らぬ理由もない。来い。' }],
    ['dark', 10, 16, 1, ['venom', 'shadow', 'starbook'], 'hold', { id: 'igna', boss: 1, drop: 1, st: { hp: 8, def: 6, mag: 3, skl: 4 }, cry: 'igna|あら……道に迷ったの？　いいのよ。この霧の中では、みんな最後には私のところへ来るのだから。', death: 'igna|うふふ……ザハク様……霧は、もう……晴れて……。' }],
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
    '18,13': { s: 'man|……しっ。私は教団から逃げてきた写本師だ。\nman|霧は、森の三つの灯籠を消したせいで湧いている。灯をともして回れば霧は薄れ、祠の女の術も弱る。\nman|これは連中の宝物庫からくすねてきた。私には使えん。持っていってくれ。', item: 'magring' },
    '2,3': { s: 'oldwoman|こんな森の奥に、客とは珍しい。ほう、夜目の利かん者ばかりじゃな。\noldwoman|盗賊は闇を遠くまで見通す。「たいまつ」を使えば、しばらくは誰でもよう見える。持っておいき。', item: 'torch', gold: 1000 },
  },
  shops: { '12,8': ['torch', 'vuln', 'antidote', 'sdrink', 'ironsword', 'steellance', 'steelaxe', 'steelbow', 'fire', 'thunder', 'mend', 'restore'] },
  waves: [
    { id: 'call', from: 4, to: 16, p: 55, max: 9, cap: 21, at: [[0, 13], [15, 15]], if: () => alive('caller'), src: 'caller', srcS: '招きの声がやんだ。<br>もう背後から敵は来ない', s: 'darkE|来たれ、闇に棲む者ども……。獲物は、霧の中で迷うておる……。', blockS: '森の道をふさぎ、増援を食い止めた！',
      list: [['bandit', 6, ['steelaxe']], ['dark', 5, ['shadow']], ['merc', 6, ['steelsword']], ['archer', 6, ['steelbow']]] },
  ],
  acts: [[3, 8, 'A'], [15, 10, 'B'], [11, 3, 'C']].map(([x, y, i]) => ({ id: 'lamp' + i, k: 'lamp', x, y, n: '灯をともす', do(u, fx) {
    S.lit++; const g = S.units.find(o => o.id === 'igna'); if (g) { g.st.def -= 2; g.st.mag -= 1; g.st.skl -= 2; g.hp = Math.min(g.hp, g.st.hp -= 2); }
    fx.push({ k: 'map', x, y, se: 'light', col: '#ffd070' }); if (S.lit === 3) { S.fog = 0; fx.push({ k: 'talk', s: 'igna|……っ、霧が！？　誰が灯籠を……！\n*|三つの灯がともり、森を覆っていた霧が晴れていく。' }); } else { if (S.turn > 10) S.fog = 3; fx.push({ k: 'toast', s: `灯籠に火がともった（${S.lit}／3）<br>敵将イグナの力が弱まった` }); }
  } })),
  hook(point, fx) { if (point === 'p' && S.turn === 11 && !S.lit) { S.fog = 2; fx.push({ k: 'talk', s: 'igna|うふふ……夜が深まるわ。もっと、もっと濃く……。\n*|霧が濃くなった。見える範囲が狭まっている。灯籠に火をともせば、元に戻せそうだ。' }); } },
  reward() { const o = []; if (S.lit === 3) o.push({ s: '霧の晴れた森で見つかった隊商の荷', gold: 3000 }); if (S.turn <= 14) o.push({ s: '儀式の前に救い出した薬師の礼', item: 'elixir' }); return o; },
  legacy() { if (S.lit === 3) S.flags.lamps = 1; },
  gift: () => valleyWheat('oldwoman|谷の若い衆に、ここまで運ばせました。冷めても旨いように、固く焼いてありますよ。'),
  events: [
    { t: 1, side: 'p', s: '*|※索敵マップです。味方の周囲しか見えません。盗賊は視界が広く、たいまつでも視界が広がります。\n*|※見えない敵にぶつかると、その場で足が止まります。慎重に。\nrosetta|妙ね。森のあちこちに、火の消えた石灯籠があるわ。……霧除けの術式だ。灯をともせば、このいやな霧も薄れるはず。\nvict|遠くで変な声もするぜ。誰かが、闇の中の連中を呼び集めてるな。\n*|※灯籠は三つ。ともすたびに周囲が見えるようになり、敵将の力も弱まります。' },
    { t: 2, side: 'p', if: () => S.flags.quiet, s: 'nagi|……後ろ、静かだね。砦の連中、まだ気づいてないんだ。鐘を鳴らさせなかった甲斐があったよ。\ngareth|追っ手がないのは、ありがたい。前だけを見て進めますな。' },
    { t: 3, side: 'p', if: () => S.flags.loud, s: 'miley|待って。……後ろから、足音。鎧の音よ。\nvict|ベルゲンの追っ手だな。あれだけ派手に鐘を鳴らしゃ、来るさ。\n*|※次の敵の番に、左下の森の入口から追っ手が現れます。' },
    { t: 3, side: 'e', if: () => S.flags.loud, spawn: [['soldier', 4, 1, 15, ['ironlance', 'vuln'], 'atk', { drop: 1, n: '砦の追っ手' }], ['merc', 4, 0, 13, ['ironsword', 'torch'], 'atk', { drop: 1, n: '砦の追っ手' }]], s: 'soldierE|いたぞ、脱獄囚どもだ！　砦の借りを返してやる！' },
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
  t: '第五章', n: 'カルネ大橋', place: 'リム川 カルネ大橋', bgm: 'field2', fund: 6000, scene: 'river', ver: 2,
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
    ['civ', 1, 10, 7, [], 'flee', { side: 'n', n: '避難民' }],
    ['civ', 1, 9, 7, [], 'flee', { side: 'n', n: '避難民' }],
    ['civ', 1, 8, 7, [], 'flee', { side: 'n', n: '避難民' }],
    ['civ', 1, 9, 3, [], 'flee', { side: 'n', n: '避難民' }],
    ['civ', 1, 9, 11, [], 'flee', { side: 'n', n: '避難民' }],
    ['civ', 1, 6, 7, [], 'flee', { side: 'n', n: '避難民' }],
    ['civ', 1, 7, 11, [], 'flee', { side: 'n', n: '避難民' }],
    ['soldier', 6, 2, 7, ['ironlance'], 'atk'],
    ['soldier', 6, 1, 6, ['steellance'], 'atk'],
    ['cav', 6, 0, 4, ['ironlance'], 'atk'],
    ['archer', 6, 2, 4, ['steelbow'], 'atk'],
    ['fighter', 6, 2, 3, ['steelaxe'], 'atk'],
    ['soldier', 6, 1, 9, ['javelin'], 'atk'],
    ['armor', 6, 1, 8, ['steellance'], 'atk'],
    ['mage', 6, 2, 8, ['thunder'], 'atk'],
    ['soldier', 7, 1, 10, ['javelin'], 'hold', { tag: 'flag', n: '帝国の旗手', drop: 1, st: { def: 2 } }],
    ['armor', 6, 2, 11, ['ironlance'], 'rng'],
    ['paladin', 4, 0, 5, ['silverlance', 'javelin'], 'hold', { id: 'heidel', boss: 1, ld: 2, drop: 1, sk: ['shield'], st: { hp: 12, def: 5, mag: 4 }, cry: 'heidel|難民ごときのために足を止めるとは。……美談だが、戦では美談から先に死ぬ。', death: 'heidel|この私が……名もなき反徒に……。美談は……貴様らの、ほうか……。' }],
  ],
  visits: {
    '17,4': { s: 'man|橋を守ってくれるんだってな！　こいつは親父の形見だが、あんたたちに使ってもらえりゃ本望だ。', item: 'horselance' },
    '4,2': { s: 'merchant|ひいっ、帝国軍が来る！　荷物なんか持って逃げられん、これは全部あんたにやる！', item: 'crest' },
    '3,9': { s: 'oldwoman|逃げ遅れてしもうた……。そうかい、ここで戦うのかい。なら、これを飲んで気張りなされ。', item: 'sdrink', gold: 1500 },
  },
  waves: [
    { id: 'f2', from: 2, to: 2, at: [[0, 6], [0, 4]], if: () => alive('flag'), list: [['cav', 7, ['steelsword', 'javelin']], ['cav', 7, ['ironlance']]] },
    { id: 'f4', from: 4, to: 4, at: [[0, 6], [0, 3], [0, 9], [0, 7]], if: () => alive('flag'), list: [['soldier', 7, ['steellance']], ['merc', 7, ['steelsword']], ['mage', 7, ['fire']]] },
    { id: 'f6', from: 6, to: 6, at: [[0, 6], [0, 4], [0, 9], [0, 7]], if: () => alive('flag'), src: 'flag', srcS: '帝国の旗が倒れた。<br>もう後続の部隊は来ない', list: [['armor', 7, ['steellance', 'javelin']], ['cav', 8, ['horselance']], ['archer', 7, ['longbow']]] },
    { id: 'f8', from: 8, to: 8, at: [[0, 6], [0, 7], [0, 9]], if: () => alive('flag'), list: [['cav', 8, ['steellance']], ['cav', 8, ['steelsword']], ['fighter', 8, ['killaxe'], { drop: 1 }]] },
  ],
  acts: [
    ...[[3, 'n', '北'], [11, 's', '南']].map(([y, i, n]) => ({ id: 'br' + i, k: 'axe', x: 13, y, n: '橋を落とす', ask: `${n}の橋を落とします。<br>敵も味方も、避難民も渡れなくなります。`, if: () => ![10, 11, 12].some(x => unitAt(x, y)), do(u, fx) { for (const x of [10, 11, 12]) setTer(x, y, '~'); fx.push({ k: 'map', x: 11, y }, { k: 'toast', s: `${n}の橋が落ちた` }); } })),
    { id: 'fire', k: 'beacon', x: 7, y: 1, n: 'のろしを上げる', if: () => S.turn <= (S.flags.lamps ? 8 : 6), do(u, fx) { S.flags.noro = S.turn; fx.push({ k: 'map', x: 7, y: 1, se: 'light', col: '#ff9a50' }, { k: 'talk', s: '*|西の丘から、赤い煙がまっすぐに立ちのぼった。\n' + (S.flags.lamps ? 'theod|霧のない空に、よく映えます。……もう、羽音が聞こえませんか？' : 'theod|見えたはずです……！　二ターンもあれば、翼が届くでしょう。') }); } },
  ],
  hook(point, fx) {
    if (point === 'p' && actDone('fire') && !S.fired.serva && S.turn >= S.flags.noro + (S.flags.lamps ? 1 : 2)) { S.fired.serva = 1; const l = spawn([['griffon', 8, 16, 0, ['steellance', 'javelin'], 'atk', { side: 'n', n: 'セルヴァ翼騎兵' }], ['griffon', 8, 18, 0, ['steelsword'], 'atk', { side: 'n', n: 'セルヴァ翼騎兵' }], ['griffon', 8, 17, 1, ['horselance'], 'atk', { side: 'n', n: 'セルヴァ翼騎兵' }]]); fx.push({ k: 'talk', s: '*|北の空に、白い翼が連なった。\nserva|のろしを見た！　セルヴァ翼騎兵、助太刀いたす！' }, { k: 'spawn', u: l }); }
    const h = S.units.find(u => u.id === 'heidel'); if (point === 'e' && S.turn === 8 && h && h.on && !h.by && h.ai === 'hold') { h.ai = 'atk'; fx.push({ k: 'talk', s: 'heidel|まだ渡れぬか。……もうよい、私が出る。続け！\nheidel|難民も反徒も、まとめて川に沈めてしまえ！' }); }
  },
  legacy() { S.flags.people = S.saved || 0; const t = S.units.find(u => u.tag === 'tax'); if (t && (t.dead || t.by)) S.flags.tax = 2; },
  reward() {
    const n = S.saved || 0, o = []; if (n) o.push({ s: `救った避難民 ${n}人`, gold: n * 600 }); if (n >= 4) o.push({ s: '避難民の礼', item: 'killbow' }); if (n >= 6) o.push({ s: n === 7 ? '全員救出の礼' : '救われた人々の礼', item: 'warp' });
    const h = S.units.find(u => u.id === 'heidel'); if (S.turn <= 10 && h && (!h.on || h.by)) o.push({ s: '敵将の陣から接収した軍資金', gold: 3000 }); return o;
  },
  events: [
    { t: 3, side: 'p', join: [['therese', 16, 0]], s: `*|北の空から、白い翼が舞い降りた。
therese|アルディアの旗の下に戦う方々とお見受けする！　自由都市セルヴァ翼騎兵、テレーゼ！
yuris|セルヴァから……？　援軍を頼んだ覚えは……。
therese|二十年前、我が街が飢えたとき、レオン王は一晩で麦を千俵送ってくださった。その盟約を、我らは忘れておりません。
therese|街の決議を待っていては間に合わぬゆえ、私一騎ですが……翼は、速さが取り柄です！` },
    { t: 4, side: 'e', spawn: [['wyvern', 4, 0, 1, ['steellance'], 'atk']] },
    { t: 6, side: 'e', spawn: [['wyvern', 5, 0, 2, ['steelaxe'], 'atk']] },
    { t: 1, side: 'p', s: `gareth|北と南は木の橋。東のたもとの楔を抜けば、落とせますぞ。中央の大橋は橋脚が太く、こればかりは守るほかない。
rosetta|落とせば守りは楽になるけど、逃げてる人たちは遠回りね。こっちからも打って出られなくなるわ。
theod|西岸の丘に、古いのろし台があります。六ターン目までに火を上げられれば、セルヴァの翼騎兵が気づくかもしれません。
vict|敵の後ろに旗手がいる。あれが旗を振るたび、後続が来る仕掛けだ。……倒しに行くなら、俺が行くぜ。` },
    { t: 2, side: 'p', if: () => S.flags.lamps, s: 'rosetta|見て、西の空。ネヴェルの霧が、きれいに晴れてるわ。\ntheod|これなら、のろしは遠くまで届きます。八ターン目まで間に合いますし、翼もすぐに来てくれるはずです。' },
    { t: 3, side: 'e', if: () => S.flags.tax === 1, spawn: [['thief', 6, 3, 12, ['steelsword', 'killlance'], 'wait', { tag: 'tax', drop: 1, n: '徴税官', cry: 'taxman|ま、待て！　話せばわかる！　税なら、まけてやってもよいぞ！？' }], ['merc', 7, 4, 11, ['steelsword'], 'atk', { n: '雇われ傭兵' }], ['fighter', 7, 4, 12, ['steelaxe'], 'atk', { n: '雇われ傭兵' }]], s: 'taxman|見つけたぞ、フィオの小僧ども！　わしに恥をかかせた礼は、たっぷりさせてもらう！\ntaxman|傭兵ども、かかれ！　金なら、村々から集めたものがいくらでもあるわ！\nmiley|あのときの徴税官……！　まだ、あの槍を抱えてるわ。今度こそ、取り返しましょ。' },
    { t: 4, side: 'p', if: () => S.flags.goz, spawn: [['armor', 8, 14, 12, ['steellance', 'javelin'], 'rng', { side: 'n', id: 'goz', st: { hp: 6, def: 2 } }]], s: 'goz|よう、坊主。……なんだその顔は。槍を持ってるからって、斬りに来たわけじゃねえ。\nyuris|ゴズ……！　どうして、ここに。\ngoz|命ひとつ、借りがある。俺は、借りは作らねえ主義だ。南の橋は、俺が立っててやる。' },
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
  t: '第六章', n: '鉄冠城', place: '鉄冠城グラウベン', bgm: 'field2', fund: 8000, scene: 'castle', indoor: 1, ver: 2,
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
    '##D########B######___#',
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
    ['mage', 9, 13, 7, ['thunder'], 'rng'],
    ['merc', 8, 14, 8, ['armorsword'], 'rng'],
    ['priest', 9, 11, 5, ['sleep', 'mend'], 'rng', { drop: 1 }],
    ['thief', 8, 2, 7, ['killsword', 'chestkey'], 'rng', { drop: 1 }],
    ['fighter', 9, 3, 6, ['silveraxe'], 'rng', { drop: 1 }],
    ['dark', 9, 19, 7, ['shadow'], 'rng', { drop: 1, n: '牢番の呪術師' }],
    ...[['paladin', 18, ['steelsword']], ['merc', 19, ['steelsword']], ['soldier', 20, ['steellance']]].map(([c, x, i]) => [c, c === 'paladin' ? 1 : 9, x, 5, i, 'stay', { side: 'n', safe: 1, tag: 'pow', n: '囚われの旧臣' }]),
    ['armor', 10, 8, 4, ['steellance', 'javelin'], 'rng', { grp: 3 }],
    ['armor', 10, 14, 4, ['steellance', 'javelin'], 'rng', { grp: 3 }],
    ['sniper', 1, 7, 2, ['steelbow'], 'rng', { grp: 3 }],
    ['mage', 10, 15, 2, ['thunder'], 'rng', { tag: 'gun', n: '砲術の魔道士', drop: 1 }],
    ['priest', 10, 12, 2, ['physic', 'silence'], 'rng', { grp: 3, drop: 1 }],
    ['general', 1, 11, 1, ['silverlance', 'javelin'], 'hold', { id: 'dreize', boss: 1, ld: 2, st: { hp: 6, skl: 2 }, cry: 'dreize|十年前、この城の門を開いて帝国を迎え入れたのは、このドレイゼよ。今さら亡国の小僧に、返す門などない！', death: 'dreize|門を……閉じよ……誰か、門を……。' }],
  ],
  chests: { '1,1': 'twinsword', '3,1': 'boots', '19,1': 'silverbow', '20,1': 'magring', '19,6': 'meteor', '2,14': 'crest', '20,14': 'strring' },
  visits: {},
  waves: [
    { id: 'rear', from: 6, to: 15, p: 45, max: 8, cap: 27, at: [[9, 16], [13, 16]], if: () => !actDone('draw'), s: 'soldierE|城下の兵が戻ったぞ！　賊を挟み撃ちにしろ！', blockS: '城門の前をふさぎ、挟撃を食い止めた！',
      list: [['soldier', 9, ['steellance']], ['merc', 9, ['steelsword']], ['thief', 9, ['ironsword', 'elixir'], { drop: 1 }], ['archer', 9, ['steelbow']]] },
  ],
  acts: [
    { id: 'gate', k: 'lever', x: 1, y: 11, n: '鉄格子を上げる', do(u, fx) { setTer(11, 10, '_'); fx.push({ k: 'map', x: 11, y: 10, se: 'door' }, { k: 'toast', s: '正面の鉄格子が上がった！' }); } },
    { id: 'draw', k: 'lever', x: 20, y: 11, n: '跳ね橋を上げる', do(u, fx) { if (S.wv) S.wv.pend = []; fx.push({ k: 'map', x: 11, y: 16, se: 'door' }, { k: 'toast', s: '跳ね橋が上がった！<br>もう背後から敵は来ない' }); } },
    { id: 'jail', k: 'cage', x: 19, y: 8, n: '牢を開ける', do(u, fx) { const l = S.units.filter(o => o.tag === 'pow' && o.on); for (const o of l) { o.safe = 0; o.ai = 'atk'; } fx.push({ k: 'talk', s: 'pow|その紋章……アルディアの！？　殿下が、お戻りになったのか！\n@A|立てますか。一緒に、この城を取り返しましょう。\npow|十年、この日を待っておりました。……剣を！　我らも戦いますぞ！' }); if (l[0]) fx.push({ k: 'join', uid: l[0].uid }); } },
  ],
  hook(point, fx) {
    const g = S.units.find(u => u.tag === 'gun'); if (!g || !g.on || g.by) return;
    if (point === 'e' && S.turn === 5 && ter(19, 6) === 'C') { g.ai = 'goto'; g.ex = [[19, 6]]; if (ter(17, 7) === 'D') setTer(17, 7, '_'); fx.push({ k: 'talk', s: 'dreize|右翼に封じた隕石の書があったな。取ってこい！　玉座から、賊どもを焼き払ってくれる！\nmageE|はっ、ただちに！' }); }
    if (g.ai === 'goto' && ter(19, 6) !== 'C') g.ai = 'atk';
    if (g.ai === 'goto' && g.x === 19 && g.y === 6) { setTer(19, 6, 'o'); g.it.push(mkItem('meteor')); g.it.reverse(); g.ai = 'atk'; fx.push({ k: 'talk', s: 'mageE|ふはは、手に入れたぞ！　空から降る炎を、受けてみよ！' }); }
  },
  reward() { const o = []; if (S.turn <= 16) o.push({ s: '持ち出される前に押さえた城の備蓄', item: 'elixir', gold: 3000 }); const n = S.units.filter(u => u.tag === 'pow' && u.on && !u.safe).length; if (n) o.push({ s: `生き残った旧臣 ${n}人の礼`, item: n === 3 ? 'defring' : 'sdrink' }); return o; },
  legacy() { S.flags.knights = S.units.filter(u => u.tag === 'pow' && u.on && !u.safe).length; },
  gift: () => valleyWheat('yuris|谷から、また麦が届いた。……城攻めの前に、みんなで食べよう。'),
  events: [
    { t: 1, side: 'p', s: `gareth|正面の鉄格子は、内側の装置でしか上がりませぬ。装置は左翼の詰所に。武器庫も、その先でございます。
nagi|右翼にも装置があるね。あれは……跳ね橋だ。上げちゃえば、城下の兵は入ってこられない。
theod|右翼の奥は牢です。旧王国の騎士が三人、まだ生きて繋がれていると聞きました。
gareth|王都の古い抜け道を知る者たちです。……できることなら、三人とも、生きて連れ帰りたい。
rosetta|ちょっと、右翼の宝箱……あれ、隕石の魔道書よ。敵の魔道士が思い出す前に、こっちで取っちゃいましょ。
yuris|左か、右か、二手に分かれるか。……鍵があれば、鉄格子を通らずに脇の部屋からも抜けられるね。` },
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
    { a: ['gareth'], b: 'ragnar', join: 'ragnar', turn: 5, if: () => ragReady(), s: () => `${ringLine('gareth')}gareth|ラグナル。槍の握りが、また甘くなっておるぞ。
ragnar|……師匠。生きて、おられたか。
gareth|お前が帝国に降ったと聞いたとき、わしは斬りに行こうと思った。だが、鉄冠城の民が教えてくれたわ。
gareth|お前が膝を屈したから、王都の民は殺されずに済んだのだと。……なぜ、言わなんだ。
ragnar|言えば、言い訳になりましょう。
gareth|馬鹿弟子が。……十年、よう一人で耐えた。帰ってこい。
ragnar|…………。
ragnar|全騎、旗を替えよ！　我らはこれより、アルディアの騎士である！` },
    { a: ['yuris'], b: 'ragnar', join: 'ragnar', turn: 5, if: () => ragReady(), s: () => `${ringLine('yuris')}yuris|ラグナル卿。剣を納めてくれ。僕は、あなたを裁きに来たんじゃない。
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
    { t: 1, side: 'p', if: () => S.flags.hostage >= 2, s: `elna|ユリス。人質だった人の指輪、預かっているわ。これをラグナル卿に見せれば……。
gareth|うむ。監視の目を気にする必要は、もうない。まっすぐ、あやつの所へ参りましょう。
*|※人質を救い出したので、丘の監視役を倒さなくても、ガレスかユリスが話せばラグナルを仲間にできます。` },
    { t: 2, side: 'p', if: () => S.flags.knights, spawn: () => ['paladin', 'merc', 'soldier'].slice(0, S.flags.knights).map((c, i) => [c, c === 'paladin' ? 2 : 11, 3, 8 + [0, -1, 1][i], [c === 'soldier' ? 'steellance' : 'steelsword', 'vuln'], 'hold', { side: 'n', n: '旧臣', st: { hp: 12, def: 5, mdf: 3 } }]), s: 'vet|殿下、お先へ！　背中は、我らがお預かりいたす！\nyuris|みんな……！　無理はしないで。必ず、後から来て。\nvet|はは、十年寝ておりましたゆえ、足がなまっておりましてな。立っているほうが、性に合うのです。' },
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
  t: '終章', n: '残照の王都', place: '王都アルディア', bgm: 'final', scene: 'capital', night: 2, ver: 2,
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
    ['cav', 11, 4, 13, ['steellance'], 'rng', { wake: 3 }],
    ['cav', 11, 19, 12, ['steelsword', 'javelin'], 'rng', { wake: 4 }],
    ['soldier', 12, 3, 15, ['killlance'], 'rng'],
    ['soldier', 12, 20, 15, ['steellance'], 'rng'],
    ['archer', 11, 10, 12, ['steelbow'], 'rng'],
    ['merc', 9, 2, 16, ['steelsword'], 'rng', { n: '城門の衛兵' }],
    ['fighter', 9, 21, 16, ['steelaxe'], 'rng', { n: '城門の衛兵' }],
    ['mage', 10, 14, 12, ['fire', 'volcan'], 'rng', { drop: 1 }],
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
    ['dbishop', 8, 12, 1, ['obsidian'], 'hold', { id: 'zahak', boss: 1, ld: 3, sk: ['nihil'], st: { hp: 18, mag: 4, skl: 4, spd: 1, def: 7 }, cry: 'zahak|王も、総督も、皇帝すらも、門を開くための鍵にすぎぬ。さあ、貴様の血で最後の錠を外すがよい。', death: 'zahak|なぜ……消えぬ……。日はとうに、沈んだ……はず……。' }],
  ],
  chests: { '1,1': 'elixir', '23,1': 'defring' },
  visits: {
    '1,12': { s: 'man|王子様……本当に、王子様なのか。地下牢に攫われた人は、みんな玉座の間の下だ。どうか、どうか頼む！', item: 'elixir' },
    '22,12': { s: 'child|おひげのおじちゃん（ラグナル）がね、いつもパンをくれたの。おじちゃんも、助けてあげてね。', item: 'sdrink' },
    '22,17': { s: 'oldwoman|十年……十年、待っておりました。陛下からお預かりしたものを、ようやくお返しできます。', item: 'strring', gold: 5000 },
  },
  shops: { '1,17': ['silversword', 'silverlance', 'silveraxe', 'silverbow', 'javelin', 'handaxe', 'volcan', 'saint', 'physic', 'mend', 'elixir', 'vuln', 'doorkey', 'chestkey'] },
  waves: [
    { id: 'ww', from: 4, to: 12, p: 35, max: 4, cap: 28, at: [[0, 16], [0, 11]], if: () => !actDone('gw'), s: 'soldierE|反乱軍だ！　外郭の兵は全員、王宮前へ集結せよ！', blockS: '西の城門をふさいだ！', list: [['cav', 12, ['steellance']], ['soldier', 12, ['steellance']], ['merc', 12, ['steelsword']]] },
    { id: 'we', from: 4, to: 12, p: 35, max: 4, cap: 28, at: [[23, 16], [23, 11]], if: () => !actDone('ge'), blockS: '東の城門をふさいだ！', list: [['cav', 12, ['steelsword']], ['archer', 12, ['steelbow']], ['fighter', 12, ['steelaxe']]] },
    { id: 'shade', from: 13, p: 35, max: 6, cap: 30, at: [[10, 3], [14, 3]], if: () => altars() < 3, s: 'zahak|贄は足りぬ……ならば、影よ、起きて集めてまいれ。', list: [['dark', 12, ['shadow'], { n: '影' }], ['merc', 11, ['steelsword'], { n: '影' }]] },
  ],
  acts: [
    ...[[3, 6, 'W'], [21, 6, 'E'], [22, 13, 'C']].map(([x, y, i]) => ({ id: 'al' + i, k: 'altar', x, y, n: '祭壇を壊す', do(u, fx) {
      const z = S.units.find(o => o.id === 'zahak'), n = altars(); if (z) { z.st.def -= 3; z.st.mag -= 2; z.st.skl -= 3; z.st.hp -= 6; z.hp = Math.min(z.hp, z.st.hp); }
      fx.push({ k: 'map', x, y, col: '#c080ff' }, n === 3 ? { k: 'talk', s: 'zahak|……我が門が、閉じてゆく……。おのれ、小賢しい灯どもが……！\n*|三つの祭壇が砕け、王都を覆う禍々しい気配が薄れた。影は、もう現れない。' } : { k: 'toast', s: `祭壇を砕いた（${n}／3）<br>ザハクの力が弱まった` });
    } })),
    ...[[1, 16, 'gw', '西'], [22, 16, 'ge', '東']].map(([x, y, id, n]) => ({ id, k: 'lever', x, y, n: '城門を閉じる', do(u, fx) { if (S.wv) S.wv.pend = S.wv.pend.filter(q => (n === '西') !== (q.x === 0)); fx.push({ k: 'map', x, y, se: 'door' }, { k: 'toast', s: `${n}の城門を閉じた！<br>${n}からの増援はもう来ない` }); } })),
  ],
  hook(point, fx) {
    if (point === 'act' && !S.fired.hall && field('p').some(u => u.y <= 9)) { S.fired.hall = 1; if (S.turn <= 9) fx.push({ k: 'toast', s: '親衛隊が陣を敷く前に、王宮へ踏み込んだ！' }); }
    if (point === 'e' && S.turn === 10 && !S.fired.hall) { S.fired.hall = 1; fx.push({ k: 'talk', s: 'volg|ようやく揃ったか。親衛隊、前へ！　王宮の床を、一歩たりとも踏ませるな！' }, { k: 'spawn', u: spawn([['general', 1, 11, 9, ['silverlance'], 'rng', { n: '親衛隊' }], ['hero', 1, 13, 9, ['silversword'], 'rng', { n: '親衛隊' }], ['sniper', 1, 12, 8, ['steelbow'], 'rng', { n: '親衛隊' }]]) }); }
    if (point === 'act' && !S.fired.volg && !S.units.some(u => u.id === 'volg' && u.on && !u.capd)) {
      S.fired.volg = 1; const n = altars(); fx.push({ k: 'talk', s: `volg|見事……。だが、遅い……。
volg|あの司祭は、もう……民の命を、贄に……。急げ、小僧……。
zahak|愚かな将よ。最後まで、使えぬ駒であった。
${n === 3 ? 'zahak|……影が、応えぬ。祭壇を砕いたのは、貴様らか……！' : 'zahak|だが充分だ。流れた血が、門を満たした。――起きよ、我が影たち！'}` });
      if (n < 3) fx.push({ k: 'spawn', u: spawn([['dark', 13, 10, 2, ['shadow'], 'atk'], [S.hard ? 'smaster' : 'myrm', S.hard ? 1 : 12, 13, 3, ['killsword'], 'atk'], ['dark', 13, 14, 2, ['shadow'], 'atk'], ['merc', 12, 11, 3, ['steelsword'], 'atk']].slice(0, 4 - n)) });
    }
  },
  events: [
    { t: 1, side: 'p', s: `theod|禍々しい力の流れが、三つ……。王宮の左右の翼と、東の市場。祭壇を壊せば、ザハクの力は削げるはずです。
gareth|市街の東西には、城門がございます。閉じてしまえば、外郭の兵は入ってこられませぬ。
gareth|王宮の親衛隊は、まだ持ち場についておりませぬ。九ターン目までに王宮へ踏み込めれば、奴らの陣は整いますまい。
yuris|祭壇、城門、王宮……。みんなの力を、どこへ割くか。よし、行こう！` },
    { t: 3, side: 'p', if: () => S.flags.people >= 4, run() { for (const [x, y] of [[2, 10], [21, 10]]) if (ter(x, y) === 'D') setTer(x, y, '_'); if (S.flags.people >= 6 && !actDone('ge')) { S.fired.age = 1; S.fired.gePeople = 1; if (S.wv) S.wv.pend = S.wv.pend.filter(q => q.x === 0); } }, s: () => { const all = S.fired.gePeople; return `*|王宮の脇の通用口が、内側から、きしみながら開いた。
woman|王子様！　妹が、カルネの橋であなたに助けられました。……今度は、わたしたちの番です！
man|左右の通用口は開けたぞ！${all ? '東の城門も、俺たちで閉めてやる。もう東からは、一人だって入れさせねえ！' : 'ここから翼の部屋へ、まっすぐ入れる！'}
yuris|みんな……ありがとう。家の中へ、早く！
*|※王宮の左右の通用口が開きました。${all ? '東の城門も閉じられ、東からの増援は来ません。' : ''}`; } },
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
