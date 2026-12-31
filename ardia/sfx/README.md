# 効果音と環境音

このフォルダーの mp3 は、すべて **CC0 1.0（著作権の放棄。商用でも表示なしで使える）** の録音から作りました。

| もとの素材 | npm の [`game-sound-effects`](https://www.npmjs.com/package/game-sound-effects) 0.2.6（整理・配布 Anvol, Inc.） |
|---|---|
| 音の権利 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)（配布物の README の記載） |
| 録音した人 | [Kenney](https://kenney.nl)、[OpenGameArt](https://opengameart.org) の作者、[Freesound](https://freesound.org) の作者（FSD50K のうち CC0 のものだけ） |

どの音に、どの素材を使ったかは `build.py` に全部書いてあります（`r:` と `i:` と `u:` は Kenney、`o:` は OpenGameArt、`f:` は Freesound）。

## 作り直す

```bash
python3 sfx/build.py 素材のフォルダー [音の名前…]
```

素材のフォルダーは、上のパッケージを展開した中の `public/sounds`。Python（numpy）と ffmpeg が要ります。名前を並べると、その音だけを作り直します。

## 名前の決まり

- `hit` `hit1` `hit2` のように番号の付くものは、同じ場面で順に選ばれる別の録音（続けて鳴っても単調にならない）
- `j-` 合図の短い節（勝利、レベルアップなど）、`a-` 途切れず回る環境音、`e-` 環境音に時々混ざる音（ふくろう、鳥、しずく、突風）
- 音が届かないときは、`js/audio.js` の合成の音が代わりに鳴る。音を足したら、`js/audio.js` の `VAR`／`ONE` と `FX` の両方に名前を足す。抜けは `tests/ui-sound.js` が見つける
