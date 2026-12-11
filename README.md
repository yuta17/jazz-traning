# ジャズトレーニング

ジャズのメジャー / マイナー 2-5-1 を12キー均一に回す静的Webアプリです。

## 仕様

- `c-jam-blues/` でC Jam Bluesのセッション練習。C7 | F7 | C7 | C7 | F7 | F7 | C7 | Em7♭5 A7 | Dm7 | G7 | C7 | Dm7 G7。曲専用のベースラインを使用し、進行・操作・音源は下記と共通。

- `billies-bounce/` でFジャズブルースのセッション練習。掛け声または8拍のカウントイン、テーマ（12小節×2）、ピアノソロ、短いベースソロ、4バース、テーマアウト（Billie’s Bounceは2周目の12小節目3拍目、C Jam Bluesは11小節目2拍目裏で終了）を通して練習できます。音声は端末内で処理し、伴奏は同梱のFluidR3 GM音源をWeb Audioで再生します。前後のテーマは4ビート。ピアノソロは2ビートで始まり、4ビートへの切り替えは1周目の5・9・11小節目（10%・20%・10%）、2周目の1・5・9小節目（35%・10%・10%）、3周目の頭（5%）から抽選。2周設定では3周目の分を2周目の頭に加算。ランダムのベースソロは1〜3周でピアノより短く設定。4バースのマイク応答をオンにすると、ピアノの最初の2小節（打音が少なければ後半2小節）のリズムをドラムが引用します。ヘッドホン推奨。音源の出典は billies-bounce/sounds/LICENSE.txt に記載しています。マイクにはHTTPSまたはlocalhostが必要です。

- `blues/` にキーCのMinor（26フレーズ・初期表示）とMajor（32フレーズ）の譜面・スウィング音源を収録。各段で再生と繰り返しができます。

- `altered-scale/` で解決先のm7コードだけを表示。12キーを重複なしでランダム出題し、「弾けた」で完了件数が進み、12問で終了

- `settings/` でコード瞬間判定・調号判定・2-5キー判定・2-5-1の1周の出題数を1〜100問に設定。localStorageで同じブラウザに保存し、次の開始から反映（下記の問数は初期値）

- `focus-timer/` は開始時刻を保存してページ移動・再読み込み後も継続し、5分経過後は停止するまで超過時間を表示

- メジャー: `IIm7 -> V7 -> I△7`
- マイナー: `II-7(♭5) -> V7 -> I-7`
- メジャーは `RRR`, `R2R`, `2R2` を選択、マイナーは1つのチェックで選択
- メジャーのみ、またはマイナーのみは1周12問
- メジャーとマイナーを含む場合も1周12問
- 選択したバリエーションは1周内でできるだけ均等に割り当て
- `two-five-one/` でII・Vのコードを見て2-5-1を練習（マイナーはDm・B♭m・Cm・Fm・Gmのみを均等に繰り返し、alt必須で「3から」「7から」をランダム表示）
- `two-five-key/` でII–Vから解決先のキーを選ぶ制限時間3秒・1周12問のキー判定（メジャー / マイナーを選択可）
- `hanon/` でハノン1-5から開くたびにひとつ表示し、番号に対応するYouTube参考動画を表示し、練習したボタンで完了
- `licks/1/` でii-V-Iリック1を譜例と度数で確認しながら12メジャーキーで練習
- `chord-flash/` で開始前に基本コード / ルートレス9thを選び、制限時間2秒・1周24問で瞬間判定（9thでもdim7をラベルなしで出題、♭5には9thラベルを付けず「3から」「7から」のどちらかを表示）
- `key-signature/` で♯/♭の数からメジャー / マイナーキーを答える1周12問の調号判定
- `all-the-things-you-are/` で日替わりのキーに移調してAll the Things You Areを弾く
- `standard-sight-reading/` で重要度別のジャズスタンダードからランダムに1曲を表示
- HOMEでは朝6時区切りで当日の実施済みトレーニングにチェックを表示

両曲の4バースは「ドラムを聴いて判断」が初期設定です。ピアノの4小節ごとに通常伴奏、2・4拍のハイハットのみ、無伴奏を等確率で抽選します。2・4・6周のいずれかでテーマに戻ります。2周ごとの最後のドラムが叩き続けたらピアノで4小節、最後の小節の頭で決めて休んだら次の小節からテーマです。「4バースから練習する」で直接開始できます。終了後に合図の順番を表示します。

両曲で冒頭、ピアノソロ、ベースソロ、4バースから開始できます。ベースソロの伴奏ヒントはコードの3度と7度を示します。「耳で判断」のときは非表示です。ピアノソロのブレイクは2小節の最初だけ、ストップタイムは両小節の頭だけバンドが入ります。テンポの揺れは任意で、4小節ごとに基準の拍位置に戻ります。

マイク連動は直前の小節の打音数に応じて4ビートの合いの手を調節し、4バースでは打音のリズムを引用します。音高や演奏の正誤は判定しません。ドラムの返しは12種類で、続行時は最後の裏拍までつなぎ、終了時は最後の小節の頭でシンバルとキックを合わせ、3拍休みます。

## ローカル確認

```bash
python3 -m http.server 4173
```

ブラウザで `http://localhost:4173` を開きます。

## 検証

```bash
node scripts/validate-billies-bounce.js
node scripts/validate-blues.js
node scripts/validate-training-settings.js
node scripts/validate-theory.js
node scripts/validate-251-ui.js
node scripts/validate-two-five-key.js
node scripts/validate-daily-progress.js
node scripts/validate-hanon.js
node scripts/validate-chord-flash.js
node scripts/validate-lick-1.js
node scripts/validate-lick-2.js
node scripts/validate-key-signature.js
node scripts/validate-all-the-things-you-are.js
node scripts/validate-standard-sight-reading.js
node scripts/validate-instagram-lick.js
```
