# 残照のアルディア 検証

ゲームからは読み込まれません。Node 18 以上が必要です。画面を使う検証には Playwright も必要です。

```bash
npm install --no-save playwright
```

```bash
npx playwright install chromium
```

## まとめて実行

サーバーは自動で立ち上がり、終わると閉じます。リポジトリ直下で実行します。

```bash
node ardia/tests/run.js
```

全章の通しも含める場合（約3分半）：

```bash
node ardia/tests/run.js --full
```

名前の一部で絞れます（例：`node ardia/tests/run.js save bonds`）。結果の詳細と画面の写真は `tests/out/`（Git 対象外）に出ます。

- **合格**：期待どおり
- **不安定**：一度失敗し、単独のやり直しで合格。画面の検証は操作の間合いに頼る箇所があるため起こりえますが、ゲーム側の時々起きる不具合の可能性もあるので、放置せずに原因を確かめます
- **失敗**：単独でも失敗。終了コードは 1

## 検証の中身

| 名前 | ファイル | 期待すること |
|---|---|---|
| validate | `validate.js` | 地図の幅、配置、持ち物、店、話者名に矛盾がない |
| systems | `ui-systems.js` | 準備画面、店、盗む、杖、捕獲、乗り降り、引き取り |
| save | `ui-save.js` | 記録と再開で同じ盤面に戻る。巻き戻し、敗北、章のやり直し |
| oldsave | `ui-oldsave.js` | 作り直す前の章の途中記録は、出撃準備からやり直しになる |
| keyboard | `ui-keyboard.js` | Tab・Z・X・D・E・矢印 |
| ch3-ch7 | `ui-ch3-ch7.js` | 見張りと警鐘、増援の阻止、ラグナルの説得、第二幕 |
| chapters | `ui-chapters.js` | 1・2・4・5・6・終章の仕掛け |
| bonds-1, bonds-2, bonds-extra | `ui-bonds.js` `ui-bonds-extra.js` | 縁、外伝への分岐、後の章への反映、結末 |
| pairs | `ui-pairs.js` | 二人の語らい：深まる条件、一章に一本、強さ、古い記録、離脱、結末。章と外伝の台詞が枠からあふれないか |
| art | `ui-art.js` | 新しい絵と以前の絵をその場で切り替えられ、進行が変わらない。画像が届かない・遅い・直接開いた場合も遊べる |
| battle | `ui-battle.js` | 戦闘の場面75通りが、止まらず最後まで再生される |
| tap | `ui-tap.js` | 全章のどの升も、見出しや情報窓に隠れず押せる位置まで動かせる（4種類の画面寸法）。捕獲や再移動のあと、全員が行動を終えたら必ず敵の番へ進める |
| place | `ui-place.js` | 出撃のあとの地図の準備：作戦を先に聞く、入れ替え、敵の範囲、野営へ戻る、始める。地図の人物が装備どおりの武器を持つ |
| stage | `ui-stage.js` | 演出：会話の合図（曲・間・色）、村の炎上と焼け跡、守った村の灯、加入の札、別れ。押せば飛ばせ、終わると元の曲に戻る |
| reach | `ui-reach.js` | 5種類の画面の大きさで、閉じる・決める・切り替えのボタンが、スクロールしなくても見えて押せる（中身を下まで動かしたあとも） |
| mobile-tall, mobile-wide | `ui-mobile.js` | スマホの縦横で主な画面が横にはみ出さない |
| bot-0〜9（`--full`） | `bot.js` | 強化した味方で、各章を操作だけでクリアできる |

## 難しさの目安（合否なし）

```bash
node ardia/tests/strategy.js 5 plain normal
```

```bash
node ardia/tests/strategy-3-7.js 7 rag hard
```

- 章は1始まりで、外伝は9と10。方針の名前は各ファイルの表にあります
- 自動プレイの勝率なので、人にとっての難しさとは異なります。変更の前後を比べる用途に使います
- `sim.js` は全8章を通す簡易版です。章の仕掛けを使わないため、4章はほとんど勝てません
- `data/` は `SNAP=ファイル node sim.js 回数 [n|hard]` で作った、各章の開始時点の記録です
