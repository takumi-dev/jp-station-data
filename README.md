# jp-station-data

全国の鉄道駅の駅名、読み、代表座標、乗り入れ路線を収録した駅データです。国土交通省の鉄道データ（N02-25、2025年12月31日基準）をもとに作成し、オフラインで利用できます。

[English](README.en.md)

線路の座標列は [jp-rail-data](https://github.com/takumi-dev/jp-rail-data#使い方) の `railSections()` で取得できます。

## こんな使い方ができます

- **駅名から路線や座標を調べる**　駅名と都道府県で駅を探し、乗り入れ路線や緯度・経度を取得できます。
- **駅を地図に表示する**　駅の代表座標にピンを置き、選択した駅の事業者名と乗り入れ路線を表示できます。
- **駅の選択欄を作る**　路線ごとに駅を絞り込み、読みがある駅にはふりがなを添えて一覧にできます。

## 使い方

### インストール

```sh
npm install jp-station-data
```

### 使用例　上野駅の情報を取り出す

同名の駅を区別できるよう、駅名と都道府県を指定して探します。

```ts
import { stations } from 'jp-station-data'

const list = stations()
console.log(list.length) // => 9043
const ueno = list.find(s => s.name === '上野' && s.prefecture === '東京都')
console.log(ueno)
```

初回の呼び出しで全件を展開し、以降は同じモジュールを使うライブラリ間で配列を共有します。配列とその中のオブジェクトは読み取り専用として扱ってください。コードはMITです。データの加工・配布では[出典と利用条件](NOTICE.md)を引き継いでください。

## データ構造

`stations()` の戻り値は `readonly Station[]` です。**1件が1駅**を表し、乗り入れ路線を `lines` にまとめています。

| プロパティ | 型 | 内容 |
| --- | --- | --- |
| `id` | `string` | この版の中で一意の駅ID。年度が変わると別の駅を指すことがあります |
| `name` | `string` | 駅名 |
| `lat` | `number` | 駅の代表点の緯度（度） |
| `lng` | `number` | 駅の代表点の経度（度） |
| `lines` | `readonly StationLine[]` | 各路線は `{ operator: string, name: string }` の形で、事業者名と路線名を格納します |
| `prefecture` | `string` | 代表点から推定した都道府県名 |
| `kana` | `string`（任意） | 駅名のかな表記。未収録なら `undefined` |
| `roman` | `string`（任意） | 駅名のローマ字表記。未収録なら `undefined` |
| `prefectureMethod` | `'polygon'` または `'nearest'`（任意） | `'polygon'` は代表点を含む区域から判定、`'nearest'` は最も近い境界から推定 |

駅名は `ueno?.name`、最初の路線名は `ueno?.lines[0]?.name` で取得できます。GeoJSONの座標には `[ueno.lng, ueno.lat]` の順で指定します。

### 戻り値の例（上野駅）

```json
{
  "id": "g:N02:003505:上野",
  "name": "上野",
  "lat": 35.7115793,
  "lng": 139.7769955,
  "lines": [
    {"operator": "東京地下鉄", "name": "2号線日比谷線"},
    {"operator": "東京地下鉄", "name": "3号線銀座線"},
    {"operator": "東日本旅客鉄道", "name": "東北新幹線"},
    {"operator": "東日本旅客鉄道", "name": "東北線"}
  ],
  "prefecture": "東京都",
  "kana": "うえの",
  "roman": "Ueno",
  "prefectureMethod": "polygon"
}
```

## 駅データを自分で再生成する

このリポジトリには、確認済みの9,043駅分のデータを `data/stations.json` として保存しています。このJSONから配布版と同じ `snapshot.js` をオフラインで作り直せます。ライブラリを使うだけなら再生成は不要です。

### 1. ソースと実行環境を用意する

このリポジトリのソース一式を取得し、`data/stations.json`、`tool/stations.py`、`package.json` があるリポジトリ直下で作業します。npmの配布物には入力JSON、生成スクリプト、テストが含まれません。

- 生成にはPython 3.10以上、検証にはNode.js 22または24とnpmを使います。追加のパッケージや鉄道データのZIPは不要です。
- 生成すると `snapshot.js` が上書きされます。手元に残したい変更があれば先に退避してください。

### 2. 確認済みのJSONから生成する

```sh
python3 tool/stations.py
```

成功時には何も表示されません。スクリプトは各行の先頭にある駅IDに重複がないことを確認し、行と項目の順序を保ったまま余分な空白を除いて、`snapshot.js` の `stationData` にJSON文字列を書き込みます。

- `FileNotFoundError` が出たら、作業ディレクトリと `data/stations.json` の有無を確認します。
- `AssertionError` が出たら、同じ駅IDが複数の行にないか確認します。同名でも別の駅があるため、駅名だけで行をまとめないでください。

### 3. 配布版と一致するか確かめる

```sh
npm test
```

データ検証の2件のテストが通れば、生成ファイルのSHA-256が確認済みの値と一致し、展開した全行が入力JSONと一致しています。テストでは9,043駅のIDの一意性、駅名の有無、緯度・経度の範囲、各駅に路線情報があることも確認します。

### 原資料から駅一覧を更新する場合

`tool/stations.py` の入力は加工済みのJSONです。次の原資料を取得・統合して `data/stations.json` を作る処理は、このリポジトリには含まれていません。原資料の版と加工内容は[出典と利用条件](NOTICE.md)に記載しています。

| 項目 | 現行版の作り方 |
| --- | --- |
| 駅ID・駅名・代表座標・路線 | 国土交通省の鉄道データ（N02-25）を使い、`jp-nearest-station` v0.2.0と同じ規則で駅をまとめます。東京・武蔵小杉・池袋では一部のレコードを統合しています。 |
| かな・ローマ字 | [japan-railway-stations](https://github.com/mwalker/japan-railway-stations) の駅グループコードと駅名を照合し、読みを補います。 |
| 都道府県・区域内フラグ | [japan-topography](https://github.com/smartnews-smri/japan-topography) の行政区域に代表点が含まれるかを調べ、区域外なら最も近い境界から都道府県を推定します。 |

## 新しい年度の駅データに更新する

年度が替わっても駅一覧は自動では切り替わりません。新しい版が公開されたら、旧版の `data/stations.json` と `snapshot.js` を残し、別の作業用コピーで更新します。

### 1. 新しい駅一覧を準備する

[国土交通省の鉄道データ](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html)の年度一覧から対象の全国版を探し、基準日、駅の属性定義、利用条件を確認します。原本ZIPのSHA-256と、読み・行政区域に使う資料の版も控えます。線路データと併用するときは `jp-rail-data` と基準日をそろえてください。

上の表に沿って原資料を別途統合し、現行JSONと同じ9項目の順序・型で新しい一覧を作ります。特に新駅の読みの欠落、都道府県境付近の推定結果、東京・武蔵小杉・池袋の統合規則が引き続き妥当かを確認します。

### 2. 旧版と駅を照合する

駅コードや駅グループコードは年度間で変わることがあります。次の観点で差分を調べてから `data/stations.json` を差し替えます。

- **IDが同じ駅**でも、駅名、事業者・路線、代表座標を比較し、別の駅に同じIDが割り当てられていないか確認します。
- **追加・削除されたID**は、開業・廃止のほか、改称、移転、統合・分割、コード変更の可能性を調べます。同名駅は路線と位置も照合します。
- 利用側で駅IDを保存している場合は、旧版と新版の対応表を用意します。基準日またはパッケージの版とIDを一緒に保存し、対応が一意に決まらない駅は自動移行せず、利用者に再選択してもらいます。

### 3. テストと日英READMEを更新する

新しい駅一覧を保存したら、まず配布用データを生成します。

```sh
python3 tool/stations.py
```

先に `NOTICE.md` の年度、配布URL、`MLIT N02-YY, as of YYYY-MM-DD.` の行、原本ZIP名とSHA-256、利用条件、加工内容を新しい原資料に合わせます。読みと行政区域に使った資料の版も記録します。リポジトリ直下で次のコマンドを実行すると、ファイルを変更せずに年度、基準日、生成済みの `snapshot.js` のSHA-256、件数、更新対象を確認できます。

```sh
npm run data:update -- --dry-run
```

駅数が旧版の件数と追加・削除の差し引きに合うか確認します。確認後に以下を実行すると、`test/snapshot.test.mjs` のSHA-256と件数、日英READMEの年度・基準日・件数（使用例のコメントを含む）が更新されます。原資料の取得、再生成、出典とバージョンの変更は別作業です。

```sh
npm run data:update
npm test
git diff -- test/snapshot.test.mjs README.md README.en.md NOTICE.md
```

使用例をもう一度実行し、掲載したJSONと異なる場合は戻り値の例も更新してください。

### 4. 利用側を確認する

配布ページのURLやファイル構成が変わった場合はリンクと手順を直します。このパッケージのバージョンを上げたら、次の各リポジトリで依存バージョンとロックファイルを更新し、`npm test` と `npm run demo` を実行します。

- [jp-station-resolver](https://github.com/takumi-dev/jp-station-resolver)　新駅や改称駅の名前から正しい駅IDを取得できるか
- [jp-station-autocomplete](https://github.com/takumi-dev/jp-station-autocomplete)　駅名や読みを入力したときに候補が表示されるか
- [jp-station-picker](https://github.com/takumi-dev/jp-station-picker)　都道府県、事業者、路線から対象の駅を選択できるか
- [jp-station-catchment](https://github.com/takumi-dev/jp-station-catchment)　駅の位置と地図上の区域が対応しているか

## パッケージ名の変更

v0.2.1 から npm の名前を `jp-station-data` に変更しました。v0.2.0 の旧スコープ付きパッケージと駅データ・公開APIは同一です。新規導入には新しい名前を使用してください。
