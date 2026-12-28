'use strict';
/* ============================================================
 * 外伝と「縁」
 * 外伝は CH の末尾に置き、CH[n].next() で次の章を決める（既存の章番号は動かさない）
 * 縁は S.flags の記録。章の終わり・野営・結末で同じ表を使う
 * ============================================================ */
const GAIDEN1 = 8, GAIDEN2 = 9;
const nextChapter = n => CH[n].next ? CH[n].next() : n + 1;

/* on:結ばれたか / n:題 / s:章の終わりと野営での説明 / e:結末で語られるその後 / bad:悪い縁 */
const BONDS = [
  { id: 'goz', on: f => f.goz, n: 'ゴズを生かした', s: '敵将ゴズを、殺さずに捕らえた。', e: '敵将だった男は、谷の街道で荷運びの護衛を始めた。「借りは作らねえ主義」は、今も変わらないらしい。' },
  { id: 'tax', on: f => f.tax === 1, bad: 1, n: '徴税官を逃がした', s: '村の宝を抱えた徴税官が、帝国へ逃げ帰った。この恨みは、忘れまい。', e: '逃げた徴税官の行方は、誰も知らない。ただ、国境の宿場に「総督閣下のお気に入りだった」と語る老人がいるという。' },
  { id: 'tax2', on: f => f.tax === 2, n: '徴税官との決着', s: '逃げた徴税官を、カルネ大橋で打ち破った。', e: '取り返された税の台帳は、王都の広場で焼かれた。その灰で、子どもたちが芋を焼いたと伝わる。' },
  { id: 'valley', on: f => f.valley, n: '谷の三つの村', s: 'ロウ渓谷の村を、一つも焼かせなかった。谷の人々は、この恩を忘れない。', e: '谷の三つの村は、毎年秋になると、いちばん良い麦を一束、王都へ送り続けた。' },
  { id: 'grain', on: f => f.grain, n: '取り返した麦', s: () => `帝国に奪われた麦を、荷車${S.flags.grain}台ぶん取り返した。${S.flags.grain >= 3 ? '谷から軍へ、食べ物が届くだろう。' : ''}`, e: 'あの年、谷では一人も飢えなかった。' },
  { id: 'quiet', on: f => f.quiet, n: '鳴らなかった鐘', s: 'ベルゲン砦の鐘を、一度も鳴らさせなかった。追っ手がかかるのは、ずっと先になる。', e: 'ベルゲン砦では、囚人が煙のように消えた夜の話が、今も怪談として語られている。' },
  { id: 'loud', on: f => f.loud, bad: 1, n: '鳴り響いた鐘', s: 'ベルゲン砦の鐘が鳴った。追っ手が、すぐ後ろに迫っている。' },
  { id: 'free', on: f => f.cal || f.tobi, n: '牢から帰った者', s: () => `${[S.flags.cal && 'カル', S.flags.tobi && 'トビ'].filter(Boolean).join('と')}を、故郷へ連れ帰った。`, e: 'フィオの村の麦刈りには、あの年から、二度と欠けた顔はなかった。' },
  { id: 'lamps', on: f => f.lamps, n: '霧の森の灯', s: '三つの灯籠をすべてともし、ネヴェルの霧を払った。遠くの火も、よく見えるようになった。', e: 'ネヴェルの森の灯籠には、今も旅人が油を足していく。霧の森という名だけが、昔のまま残った。' },
  { id: 'people', on: f => f.people >= 4, n: '橋を渡った人々', s: () => `避難民${S.flags.people}人を、橋の向こうへ逃がした。王都の家族に、「残照の王子」の名を伝えるという。`, e: 'カルネ大橋のたもとには、渡りきった人々の名を刻んだ板がある。いちばん下に、名のない騎士たちへの礼が添えられている。' },
  { id: 'knights', on: f => f.knights, n: '生き残った旧臣', s: () => `鉄冠城の牢から、旧臣${S.flags.knights}人が生きて戻った。${S.flags.knights === 3 ? '王都の抜け道を知る者が、そろっている。' : '次の戦で、背中を預かってくれるだろう。'}`, e: '牢を出た老臣たちは、新しい騎士団で若者に槍を教えた。いちばん厳しく、いちばん先に泣く師範だったという。' },
  { id: 'hostage', on: f => f.hostage, n: '水路を抜けた人質', s: () => `王都の水路から、人質${S.flags.hostage}人を連れ出した。${S.flags.hostage >= 2 ? 'もう誰も、ラグナルを縛れない。' : 'まだ、残された人がいる。'}`, e: '水路を抜けた人々は、その出口に小さな泉をつくった。旅人は誰でも、そこで喉を潤してよいことになっている。' },
];
const bondsOn = () => BONDS.filter(b => b.on(S.flags));
const bondText = b => typeof b.s === 'function' ? b.s() : b.s;

/* 外伝一：荷車の勘定 */
const carts = () => S.units.filter(u => u.tag === 'cart');
const cartState = () => { const l = carts(), run = l.filter(u => u.on && !u.by).length, lost = l.filter(u => !u.on && !u.dead && !u.by && u.side !== 'x').length; return { run, lost, got: 4 - run - lost }; };
/* 外伝二：まだ囚われている人質 */
const HOSTS = ['host1', 'host2', 'host3'];
const caged = () => S.units.filter(u => HOSTS.includes(u.id) && u.on && u.safe && !u.by);

CH.push(
/* ------------------------------------------------------------ 第二章外伝 */
{
  t: '第二章外伝', n: '麦を追って', place: 'ロウ渓谷 つづら折りの峠', bgm: 'field2', fund: 1500, scene: 'valley', ver: 1, next: () => 2,
  obj: { k: 'hunt', s: '麦の荷車を止める（一台でも多く）', l: 'ユリスの敗北／荷車がすべて逃げきる' },
  hud: () => { const c = cartState(); return `荷車　残り${c.run}　止めた${c.got}　逃げた${c.lost}`; },
  judge() { const c = cartState(); return c.run ? null : c.got ? 'win' : 'lose'; },
  map: [
    'mmmmmmmmmmmmmmmmmmmmmm',
    'mmmff..h...mmmmffmmmmm',
    'mmf.....h....hh......m',
    'mm..,,,,,,,,,,,,,,,,,,',
    'mmf.,ccqccccccqccccccm',
    'mm..,ccqccccccqcccccmm',
    'mff.,..hh...f.qhh..fmm',
    'mm..,,,,,,,,,,,,,,,..m',
    'mccccqcccccqccccc.,ccm',
    'mccccqcccccqccccc.,ccm',
    'mf...h...f..h....,,.fm',
    ',,,,,,,,,,,,,,,,,,,..m',
    '..f....f....,..f....fm',
    'ff..H...f...,...ff..mm',
    'mfff..ff...,,..ffffmmm',
  ],
  deploy: [[2, 11], [3, 10], [9, 1], [10, 1], [1, 11], [3, 11], [2, 10], [1, 12]],
  units: [
    ['cart', 3, 7, 7, [], 'away', { tag: 'cart', n: '麦の荷車', ex: [[21, 3]], st: { hp: 8, def: 3 } }],
    ['cart', 3, 12, 7, [], 'away', { tag: 'cart', n: '麦の荷車', ex: [[21, 3]], st: { hp: 8, def: 3 } }],
    ['cart', 3, 17, 7, [], 'away', { tag: 'cart', n: '麦の荷車', ex: [[21, 3]], st: { hp: 8, def: 3 } }],
    ['cart', 1, 18, 9, [], 'away', { id: 'yona', tag: 'cart', n: '荷を引く若者', ex: [[21, 3]], safe: 1, join: 'yona' }],
    ['cav', 4, 5, 6, ['ironlance'], 'atk'],
    ['soldier', 4, 7, 3, ['ironlance'], 'atk'],
    ['soldier', 3, 11, 6, ['ironlance'], 'rng'],
    ['archer', 3, 15, 7, ['ironbow'], 'rng'],
    ['mage', 3, 17, 10, ['fire'], 'rng'],
    ['fighter', 3, 13, 11, ['steelaxe'], 'atk'],
    ['cav', 3, 11, 11, ['ironsword'], 'atk'],
    ['soldier', 3, 14, 10, ['javelin'], 'rng', { drop: 1 }],
    ['armor', 4, 14, 3, ['ironlance'], 'atk'],
    ['archer', 3, 17, 2, ['ironbow', 'vuln'], 'rng', { drop: 1 }],
    ['cav', 6, 18, 11, ['steelsword', 'steellance'], 'rng', { tag: 'chief', n: '徴発隊長', drop: 1, st: { hp: 3, def: 1 }, cry: 'soldierE|谷の麦は、すべて皇帝陛下のものだ！　止まるな、荷車は峠を越えさせろ！' }],
    ['fighter', 3, 4, 12, ['ironaxe'], 'atk', { side: 'n', n: '谷の若者' }],
    ['archer', 3, 0, 10, ['ironbow'], 'atk', { side: 'n', n: '谷の若者' }],
  ],
  acts: [{ id: 'rk', k: 'rocks', x: 14, y: 5, n: '岩を落とす', if: () => !unitAt(14, 7), do(u, fx) { setTer(14, 7, 'm'); S.fired.rkT = S.turn; fx.push({ k: 'map', x: 14, y: 7 }, { k: 'toast', s: '岩が中段の街道をふさいだ！<br>荷車は、しばらく通れない' }); } }],
  hook(point, fx) {
    if (point === 'p' && S.fired.rkT && !S.fired.rkE && S.turn >= S.fired.rkT + 4) { S.fired.rkE = 1; setTer(14, 7, ','); fx.push({ k: 'map', x: 14, y: 7, se: 'door' }, { k: 'toast', s: '徴発隊が、街道の岩をどけた' }); }
    const n = cartState().lost; if (point === 'eend' && n > (S.fired.cl || 0)) { S.fired.cl = n; fx.push({ k: 'toast', s: '<span class="red">荷車が峠を越えて逃げた……</span>' }); if (cartState().run) { const l = spawn([['cav', 4, 21, 3, ['ironlance'], 'atk']]); for (const u of l) u.born = S.turn; fx.push({ k: 'spawn', u: l }); } }
  },
  talks: [{ a: '*', b: 'yona', join: 'yona', s: `yona|と、止まれません！　止まったら、村の母さんたちが……！
@A|谷の村なら、無事だ。三つとも、一軒も焼けていない。
yona|……え。
yona|焼いたって、言われたんです。だからもう、帰る所はない、言うとおりに運べ、って……。
@A|君の村の人たちに頼まれて、ここへ来たんだ。
yona|…………っ。
yona|僕、ヨナっていいます。槍は、持たされてるだけだけど……今度は、自分で決めて使います！` }],
  visits: { '4,13': { s: 'oldwoman|荷車は重いからね、岩山は越えられない。つづら折りの街道を、行ったり来たりするしかないのさ。\noldwoman|人の足なら、岩場の獣道を登ってまっすぐ上の道へ出られるよ。馬は、降りなきゃ無理だけどね。\noldwoman|最後の荷車を引かされてるのは、うちの村のヨナだ。悪い子じゃない。……連れて帰っておくれ。', item: 'vuln' } },
  events: [
    { t: 1, side: 'p', s: `nagi|荷車は四台。右上の峠を越えられたら、もう追いつけないよ。
gareth|つづら折りの道ゆえ、荷車は遠回りをいたします。先回りの者を上の段に置きましたが、向こうの護衛も手ごわい。
miley|上と中の段のあいだに、崩れそうな岩があるわ。落とせば、しばらく道をふさげそう。
yuris|後ろから追うか、岩場を登って前に出るか、道をふさぐか。……一台も逃がしたくない。
*|※岩のあいだの獣道は、歩きの者だけが登れます。荷車や馬は通れません。荷車は、前に立ちはだかれば止まります。
*|※出撃の「配置と敵情」で、追う組と先回りの組を入れ替えられます。` },
  ],
  reward() { const c = cartState(), n = c.got, o = []; if (n) o.push({ s: `取り返した麦　荷車${n}台ぶんの礼`, gold: n * 700 }); if (n === 4) o.push({ s: '一台も逃がさなかった谷の宝', item: 'spdring' }); return o; },
  legacy() { S.flags.grain = cartState().got; },
  base: [{ n: '谷の宴', s: `oldwoman|さあさ、食べておくれ。焼けずに残った竈で焼いたパンだよ。
orgh|……うまい。
elna|オルグが、二回もおかわりしてる。
yuris|村が三つとも残ったのは、みんなが分かれて走ってくれたからだ。
orgh|……竈の火は、消えると、なかなか戻らん。……残って、よかった。`, item: 'sdrink' }],
  shop: ['slimsword', 'ironsword', 'ironlance', 'javelin', 'ironaxe', 'handaxe', 'ironbow', 'heal', 'vuln', 'antidote'],
  pre: `*|山賊が去った夜、ロウ渓谷の三つの村では、ささやかな宴が開かれていた。
oldwoman|村が一つも焼けなかったのは、あなた方のおかげです。……だからこそ、お頼みしにくいのですが。
yuris|話してください。
oldwoman|昨日のうちに、帝国の徴発隊が、蔵の麦をあらかた持っていきました。荷車に四台。あれがなければ、谷は冬を越せません。
man|若い衆も、荷引きに取られたんだ。うちの隣の、ヨナって子もだ。
nagi|徴発隊なら、峠のつづら折りを登ってるころだ。荷車の足なら、まだ追いつけるよ。
man|俺たちにも、道案内くらいはさせてくれ。村を守ってもらって、麦は知らん顔で見送るなんて、できるかよ。
yuris|行こう。――村が残っても、冬を越せなければ、守ったことにならない。`,
  post: () => `${S.flags.grain === 4 ? 'man|四台、全部だ！　ぜんぶ戻ってきたぞ！' : `man|戻ってきた荷車は、${S.flags.grain}台か。……いや、充分だ。これで冬が越せる。`}
oldwoman|三つの村で、相談したのです。余った分は、あなた方の軍へ送らせてくださいと。
yuris|そんな、貴重な麦を。
oldwoman|守った者が飢えてどうします。腹が減っては、灯もともせませんよ。
${Uc('yona') && Uc('yona').side === 'p' ? `yona|ユリス様。僕も、連れていってください。焼かれた村が、ほかにもあるなら……僕は、それを運ぶ側じゃなくて、止める側になりたい。
gareth|槍の持ち方から、教えねばなりませぬな。……よい目をしておる。
` : 'oldwoman|……ヨナは、行ってしまいましたか。どこかで、生きていてくれればよいのですが。\n'}nagi|さて。寄り道はここまで。ベルゲン砦の牢は、待っちゃくれないよ。`,
},
/* ------------------------------------------------------------ 第六章外伝 */
{
  t: '第六章外伝', n: '水底の抜け道', place: '王都アルディア 地下水路', bgm: 'dungeon', fund: 4000, scene: 'dungeon', indoor: 1, ver: 1, next: () => 6, cell: 2,
  obj: { k: 'escape', s: '左下の抜け道から脱出（ユリスは最後に）', l: 'ユリスの敗北' },
  hud: () => `救った人質${S.saved || 0}／3　${S.turn <= 12 ? `夜明けまで${13 - S.turn}ターン` : '夜は明けた'}`,
  map: [
    '########################',
    '#__s__#____##____#__s__#',
    '#_____#____##____#_____#',
    '#_____D____##____D_____#',
    '#_____####D##D####_____#',
    '#______________________#',
    '#__P____P______P____P__#',
    '####__#####__#####__####',
    '#~~~__~~~~~~~~~~~~__~~~#',
    '#~~~__~~~~~~~~~~~~__~~~#',
    '#______________________#',
    '#__P___######___P_##D###',
    '#______#CC__D_____#____#',
    '#______######_____#____#',
    '#_________________######',
    '#EE_______________######',
    '########################',
  ],
  deploy: [[4, 14], [5, 14], [4, 15], [6, 14], [5, 15], [3, 14], [6, 15], [7, 14]],
  units: [
    ['soldier', 9, 9, 10, ['steellance'], 'rng'],
    ['archer', 9, 14, 10, ['steelbow'], 'rng'],
    ['merc', 9, 15, 13, ['steelsword'], 'rng'],
    ['armor', 9, 19, 10, ['steellance', 'doorkey'], 'rng', { drop: 1, n: '水路の番兵' }],
    ['dark', 9, 19, 13, ['shadow'], 'rng', { n: '牢番' }],
    ['merc', 10, 4, 5, ['steelsword'], 'rng'],
    ['soldier', 10, 19, 5, ['killlance'], 'rng', { drop: 1 }],
    ['armor', 10, 10, 6, ['steellance', 'doorkey'], 'rng', { drop: 1, n: '水路の番兵' }],
    ['mage', 10, 13, 5, ['thunder'], 'rng'],
    ['priest', 10, 12, 5, ['physic'], 'rng'],
    ['fighter', 9, 10, 3, ['steelaxe'], 'hold', { n: '牢番' }],
    ['myrm', 9, 13, 3, ['killsword'], 'hold', { drop: 1, n: '牢番' }],
    ['general', 1, 21, 2, ['silverlance', 'chestkey'], 'rng', { drop: 1, n: '看守長' }],
    ['civ', 1, 8, 1, [], 'stay', { id: 'host1', side: 'n', safe: 1, n: '人質の母' }],
    ['civ', 1, 15, 1, [], 'stay', { id: 'host2', side: 'n', safe: 1, n: '人質の老人' }],
    ['civ', 1, 22, 12, [], 'stay', { id: 'host3', side: 'n', safe: 1, n: '人質の子' }],
  ],
  chests: { '8,12': 'silversword', '9,12': 'elixir' },
  visits: {},
  waves: [
    { id: 'st', p: 55, max: 9, cap: 17, at: [[3, 1], [20, 1]], if: () => S.fired.bell && S.turn > S.fired.bell, s: 'soldierE|水路だ！　人質が逃げるぞ、階段から回り込め！', blockS: '階段をふさぎ、追っ手を食い止めた！',
      list: [['soldier', 9, ['steellance']], ['merc', 9, ['steelsword']], ['archer', 9, ['steelbow']], ['fighter', 9, ['steelaxe']]] },
  ],
  acts: [
    ...[[8, 2, 0, 'host1|……鍵の、音？　あなた方は……。\n@A|アルディアの者です。迎えに来ました。左下の抜け道まで、走れますか。\nhost1|走れます。……夫に、もう一度会えるなら。'], [15, 2, 1, 'host2|殿下……その目は、まさしくレオン陛下の。\n@A|今は、足元だけを見て。水路の先に、出口があります。\nhost2|なんの。ラグナルの父が、これしきの石段で転びはいたしませぬ。'], [21, 12, 2, 'host3|……おひげのおじちゃんの、おともだち？\n@A|そうだよ。おじちゃんの所へ、帰ろう。\nhost3|うん！　わたし、かけっこ、はやいよ！']].map(([x, y, i, s]) => ({ id: 'jl' + i, k: 'cage', x, y, n: '牢を開ける', if: () => S.units.some(u => u.id === HOSTS[i] && u.on && u.safe), do(u, fx) { const h = S.units.find(o => o.id === HOSTS[i]); h.safe = 0; h.ai = 'flee'; fx.push({ k: 'talk', s }); } })),
    ...[[3, 10, 'fw', '西', [4, 5]], [20, 10, 'fe', '東', [18, 19]]].map(([x, y, id, n, xs]) => ({ id, k: 'lever', x, y, n: '水門を開ける', ask: `${n}の渡り場を水に沈めます。<br>敵も味方も、二度と渡れなくなります。`, if: () => !xs.some(q => unitAt(q, 8) || unitAt(q, 9)), do(u, fx) { for (const q of xs) { setTer(q, 8, '~'); setTer(q, 9, '~'); } fx.push({ k: 'map', x: xs[0], y: 8, se: 'warp', col: '#90c8f0' }, { k: 'toast', s: `${n}の渡り場が、水に沈んだ` }); } })),
    { id: 'dr', k: 'lever', x: 12, y: 10, n: '中央の水を抜く', do(u, fx) { for (const x of [11, 12]) for (const y of [8, 9]) setTer(x, y, '_'); fx.push({ k: 'map', x: 11, y: 8, se: 'door', col: '#90c8f0' }, { k: 'toast', s: '中央の水が引き、底の石畳が現れた！<br>敵も、ここを通れる' }); } },
  ],
  hook(point, fx) {
    for (const u of S.units) if (HOSTS.includes(u.id) && u.by && u.safe) { u.safe = 0; u.ai = 'flee'; }
    if (!S.fired.bell && S.units.some(u => HOSTS.includes(u.id) && !u.safe)) { S.fired.bell = S.turn; fx.push({ k: 'talk', s: '*|牢の開く音が、石の天井に長く響いた。\nsoldierE|……おい、下で物音がしたぞ。見てこい！' }); }
    if (!S.fired.bell && point === 'e' && S.turn >= 9) { S.fired.bell = S.turn; fx.push({ k: 'talk', s: 'soldierE|交代の者が戻らんぞ。水路を調べろ！' }); }
    if (point === 'p' && S.turn === 10 && caged().length) fx.push({ k: 'talk', s: 'theod|空気が変わってきました。夜明けが近い……。朝の鐘が鳴れば、残された人は別の場所へ移されてしまいます。' });
    if (point === 'e' && S.turn === 12 && caged().length) { const l = caged(); for (const u of l) u.on = false; fx.push({ k: 'talk', s: `*|朝の鐘が、遠くで鳴った。\n*|${l.map(u => u.n).join('と')}は、王宮の奥へ連れ去られてしまった……。` }); }
  },
  reward() { const n = S.saved || 0, o = []; if (n) o.push({ s: `救い出した人質 ${n}人`, gold: n * 1500 }); if (n === 3) o.push({ s: '騎士の家に伝わる書', item: 'sunbook' }); return o; },
  legacy() { S.flags.hostage = S.saved || 0; },
  events: [
    { t: 1, side: 'p', s: `vet|人質は三人。北の二つの牢と、東の離れに一人ずつ。牢を開ければ物音で気づかれ、階段から追っ手が来ましょう。
gareth|渡り場は東と西。どちらも、手前の水門を開ければ水に沈みます。渡り終えてから沈めれば、追っ手を断てますな。
nagi|真ん中の水を抜けば、牢までまっすぐだ。……ただし、向こうからもまっすぐ来るけどね。
yuris|先に位置についてから、一斉に開けるか。近い順に連れ出すか。……夜明けまで、あと十二ターンだ。
*|※牢を開けると、人質は自分で左下の抜け道へ走ります。担いで運ぶこともできます。ユリスは最後に離脱しましょう。` },
  ],
  base: [{ n: '老臣の地図', s: `vet|この水路は、王家の者しか知りませぬ。落城の夜、ガレス殿が殿下を抱いて抜けたのも、ここでございます。
yuris|……覚えていない。ただ、水の音だけは、ときどき夢に見る。
gareth|殿下は、一度も泣かれませなんだ。暗い水の上で、わしの髭をずっと握っておられた。
yuris|……それは、怖かったんだと思うよ。
gareth|わしもですじゃ。`, item: 'doorkey' }, { n: 'ヨナの槍', need: ['yona', 'gareth'], s: `gareth|腰が高い。槍は腕で突くのではない、足で突くのだ。
yona|は、はい！　……あの、ガレスさん。僕、強くなってますか。
gareth|強い者は、それを人に尋ねんものだ。
yona|う。
gareth|……だが、弱い者は、日が落ちてから百回も突かぬ。続けよ。`, item: 'killlance' }],
  shop: ['steelsword', 'armorsword', 'killsword', 'steellance', 'javelin', 'steelaxe', 'handaxe', 'hammer', 'steelbow', 'longbow', 'fire', 'thunder', 'light', 'saint', 'mend', 'physic', 'restore', 'vuln', 'antidote', 'elixir', 'sdrink', 'doorkey', 'chestkey', 'crest'],
  pre: `*|鉄冠城の夜。牢から戻った三人の老臣が、ユリスの前に膝をついた。
vet|殿下。平原に布陣するラグナルは、好んで帝国に従っておるのではございませぬ。
vet|家族と、部下の身内を、王都の地下に囚われておるのです。旗を替えれば、皆、その日のうちに殺される。
gareth|……それで、十年か。
vet|三人がそろえば、水路の仕掛けを動かせます。王家の抜け道から、今夜のうちに忍び込めまする。
rosetta|本隊が動く前に、敵の都のど真ん中へ？　……正気とは思えないわね。嫌いじゃないけど。
yuris|戦わずに済む人とは、戦いたくない。行こう。少ない人数で、静かに。`,
  post: () => {
    const n = S.flags.hostage; return n >= 2 ? `*|夜明け前。水路の出口で、${n}人の人質が、十年ぶりの風に目を細めていた。
host1|これを、夫に……ラグナルの隊の者に見せてください。私の指輪です。これで、信じてもらえます。
yuris|必ず渡します。
gareth|これで、あやつを縛るものは無うなった。……あとは、わしが迎えに行くだけじゃ。` : n ? `*|夜明け前。連れ出せたのは、一人だけだった。
yuris|……まだ、残っている人がいる。
gareth|殿下。一人は、救えたのです。その重さを、軽んじてはなりませぬ。
vet|残った者が囚われておる限り、ラグナルは動けませぬ。平原では、監視の目を断つほかございますまい。` : `*|水路の出口に、人質の姿はなかった。
yuris|……すまない。届かなかった。
gareth|平原で、ラグナルに会いましょう。監視の目さえ断てば、まだ言葉は届くやもしれませぬ。`;
  },
});

/* ---------- 章のつながり ---------- */
CH[1].next = () => S.flags.valley ? GAIDEN1 : 2;
CH[5].next = () => S.flags.knights === 3 ? GAIDEN2 : 6;
