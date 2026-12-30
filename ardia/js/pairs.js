'use strict';
/* ============================================================
 * 二人の語らい
 * 同じ章に出て3マス以内で自軍の番を終えるたびに深まり、出撃準備の「野営の語らい」で話せる
 * 記録は S.pair[id] = { t:近くで終えた番の数, lv:見た会話の数, at:最後に見た章 }
 * id は記録に残るので変えない。古い記録には S.pair がないので、必ず pairRec() で読む
 * ============================================================ */
const PAIR_NEED = [3, 8], PAIR_UP = 5;
/* a,b:二人 / need:会話ごとに要る番の数 / talk:会話 / e:二人とも生き残ったときの結末の一文 */
const PAIRS = [
  { id: 'nagi-rosetta', a: 'nagi', b: 'rosetta', talk: [{ n: '読めない札', s: `nagi|なあ、学者先生。この壺、札になんて書いてある？
rosetta|どれ。……「灯油。火に近づけるな」。ちょっと、これ、かがり火の隣に置いてあったやつじゃない！
nagi|へえ。……いや、知ってたよ。暗くて見えなかっただけ。
rosetta|ナギ。あんた、字が読めないの。
nagi|……盗るのに字は要らないだろ。麦は、匂いで分かる。
rosetta|明日の晩、ここへ来なさい。教えてあげる。
nagi|なんでさ。あんたに得なんて、ないだろ。
rosetta|あるわよ。寝てるあいだに丸焼きは、ごめんだもの。` }, { n: 'はじめての一行', s: `rosetta|書けた？　見せなさい。
nagi|……笑うなよ。
rosetta|「きうりよう、もらつとく」。……何よ、これ。
nagi|いつか使うんだ。盗ったあとに、置いとくやつ。
rosetta|あたしの生徒の、最初の一文がそれ？　……「給料」はこう。はい、もう一回。
nagi|げえ。
rosetta|……あたしが学院で習ったことは、ぜんぶ、何かを焼くためのものだったわ。
rosetta|字を教えるのは、いいわね。何も燃えない。
nagi|じゃあさ、戦が終わったら先生やりなよ。銭のない奴でも、行けるとこ。
rosetta|……ばか言ってないで、手を動かす。` }],
    e: '王立学院の門には、入学の決まりがもう一行ある。「字の読めぬ者を、笑わぬこと」。誰の字か、ひどく曲がっている。' },
  { id: 'gareth-nagi', a: 'gareth', b: 'nagi', talk: [{ n: '足りない匙', s: `gareth|……匙が一本、足りぬ。
nagi|あたしを見んなよ。盗ってないって。
gareth|見ておらぬ。座る者が一人足りぬから、匙が出せんと言うたのだ。飯が冷めるぞ。
nagi|……あたしの分、数に入ってんの。
gareth|お前が座らねば、いつまでも数が合わぬ。
nagi|……ふーん。じいさん、その懐の光ってるのは？
gareth|銀の匙だ。落城の夜、殿下の食卓から、これだけ掴んで逃げた。わしが持ち出せた王家の品は、この一本よ。
nagi|……見せんなよ、そういうの。盗りたくなるだろ。
gareth|ふ。盗れるものなら、盗ってみよ。` }, { n: '匙の置き場所', s: `gareth|ナギ。都へ着いたら、この匙は宝物庫に納める。
nagi|ふーん。……なんで、あたしに言うのさ。
gareth|北の壁、上から二段目。錠は古い。油を差せば、音もせぬ。
nagi|じいさん、寝ぼけてんの？　あたし、盗賊だよ。
gareth|知っておる。
gareth|匙というものは、しまい込めば、ただの銀よ。誰かの椀に添えて、はじめて匙になる。
nagi|……あたしの椀なんて、欠けてるよ。
gareth|殿下の椀も、フィオでは欠けておったわ。
nagi|…………。番をするのは、誰。
gareth|わしだ。近ごろ、耳が遠くてな。
nagi|ゆうべは、干し肉の袋を開ける音で起きたくせに。
gareth|はて。何か言うたか。` }],
    e: '匙が消えた朝、番をしていた老騎士は「よう眠っておった」とだけ答えた。フィオの村の家では、食卓にいつも、椀が一つ余分に伏せてあったという。' },
  /* ラグナルは平原の終わりに加わることもあり、近くで戦う機会がないので番の数を問わない */
  { id: 'rent-ragnar', a: 'rent', b: 'ragnar', need: [0], talk: [{ n: '兄弟子', s: `rent|……師匠は、あなたの槍を捨てずに持っていました。手入れまでして。
ragnar|……そうか。
rent|僕は、それが悔しかった。裏切り者の槍を、なんで、って。……人質のことを、聞くまでは。
ragnar|聞いたあとは。
rent|もっと悔しくなりました。僕ならきっと、誰かに言い訳してた。
ragnar|……構えてみろ。
rent|え？　は、はい！
ragnar|握りが甘い。師匠に、同じことを言われただろう。
rent|い、言われました。毎日。
ragnar|私は、いまだに言われている。
rent|……あの。兄弟子って、呼んでもいいですか。
ragnar|……好きにしろ。` }],
    e: '最も寒い砦には、毎年、都から槍が一本届いた。添え状はいつも同じ。「握りを直しました。見てください、兄弟子」。' },
  { id: 'bram-fana', a: 'bram', b: 'fana', talk: [{ n: '帝国の鎧', s: `fana|その鎧の音、知ってる。
bram|え……。
fana|みんなが連れていかれた夜。床下に隠れてたら、同じ音が、頭の上を歩いてた。
bram|……おれは、そこにはいません。でも、同じ鎧です。すみません、すぐ脱ぎます。
fana|脱がないで。
fana|あなたがそれを着て前に立つと、後ろの子が助かるの。わたし、見てたから。
fana|……音は、まだ怖いけど。慣れるまで、待ってて。
bram|……はい。いくらでも。なるべく、そっと歩きます。` }, { n: '観客', s: `bram|あ……。すみません。邪魔、しましたか。
fana|ううん。今日の人たちの、弔い。敵の人も、味方の人も。
fana|いつもはね、見てくれるの、死んだ人だけなの。
bram|……おれ、見ていてもいいですか。その、生きてますけど。
fana|ふふ。うん。はじめての、お客さま。
bram|じゃあ、隅で。音は、立てないように……。あっ。すみません、鎧が。
fana|……今の、もう一回。
bram|え。……こう、ですか。
fana|もう少し、ゆっくり。……うん、そのまま。
fana|あの夜と、同じ音なのに。わたし、踊れてる。
bram|……おれ、朝まででも、足踏みします。
fana|ふふ。それじゃ、足が痛くなっちゃうよ。` }],
    e: '旅の舞姫が都へ戻る日、城門の前には人だかりができた。門番の鎧の足音が、舞の拍子を刻んだからだ。' },
];
const pairNames = p => `${D.chars[p.a].n}と${D.chars[p.b].n}`;
const pairRec = p => (S.pair && S.pair[p.id]) || { t: 0, lv: 0, at: -1 };
const pairSet = (p, o) => { S.pair = S.pair || {}; S.pair[p.id] = Object.assign({}, pairRec(p), o); };
const pairDone = p => pairRec(p).lv >= p.talk.length;
/* 次の会話までに要る番の数（0なら足りている） */
const pairLeft = p => { const r = pairRec(p); return pairDone(p) ? 0 : Math.max(0, (p.need || PAIR_NEED)[r.lv] - r.t); };
const pairHere = p => [p.a, p.b].every(id => roster().some(u => u.id === id));
const pairAway = p => [p.a, p.b].some(id => roster().some(u => u.id === id && u.away));
/* 章 ch の野営で話せるか。一つの章で進むのは一本まで（最後の夜だけは続けて話せる） */
const PAIR_LAST = 7;
const pairReady = (p, ch = S.ch) => !pairDone(p) && !pairLeft(p) && (pairRec(p).at !== ch || ch === PAIR_LAST) && pairHere(p) && !pairAway(p);
/* 自軍の番の終わりに呼ぶ。ちょうど話せるようになった組を返す */
function pairTick() {
  const on = id => field('p').find(u => u.id === id), out = [];
  for (const p of PAIRS) {
    const a = on(p.a), b = on(p.b); if (!a || !b || dist(a, b) > 3 || pairDone(p)) continue;
    const n = pairLeft(p); pairSet(p, { t: pairRec(p).t + 1 }); if (n && !pairLeft(p) && S.ch !== PAIR_LAST) out.push(p);
  }
  return out;
}
/* もとから支援のない組だけ、語り終えたあと3マス以内で命中・回避が上がる */
const pairUps = p => !(D.chars[p.a].sup[p.b] || D.chars[p.b].sup[p.a]);
function pairSup(u) {
  if (!u.id || u.side !== 'p') return 0; let n = 0;
  for (const p of PAIRS) if ((p.a === u.id || p.b === u.id) && pairDone(p) && pairUps(p) && field('p').some(o => o !== u && o.id === (p.a === u.id ? p.b : p.a) && dist(o, u) <= 3)) n += PAIR_UP;
  return n;
}
/* 画面に出す今の様子。もう進みようがないときは空 */
function pairState(p) {
  if (pairDone(p)) return `語り終えた${pairUps(p) ? `　<b class="gold">命中・回避+${PAIR_UP}</b>` : ''}`;
  if (S.phase === 'prep' ? pairReady(p) : S.ch !== PAIR_LAST && pairReady(p, nextChapter(S.ch))) return '<span class="gold">次の野営で語らえる</span>';
  if (S.ch === PAIR_LAST) return '';
  return pairAway(p) ? '今は離れている' : pairLeft(p) ? `近くで戦って、あと${pairLeft(p)}ターン` : '続きは、次の章で';
}
/* 結末：二人とも生きて、最後まで語り終えた組 */
const pairEnds = () => PAIRS.filter(p => pairDone(p) && pairHere(p));
