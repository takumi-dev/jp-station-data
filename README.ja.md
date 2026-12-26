# @takumi_dev/jp-station-data

国土交通省の鉄道データ（N02-25、2025年12月31日基準）を加工したオフライン用の共通データです。

## 使用例　収録件数の確認

```ts
import { stationData } from '@takumi_dev/jp-station-data'
const snapshot = JSON.parse(stationData)
console.log(snapshot.length) // => 9043
```

駅ID、駅名、緯度、経度、事業者と路線、都道府県、かな、ローマ字、区域内フラグの順です。年度をまたぐIDの同一性は保証しません。

必要なときにだけJSONを展開します。コードはMITです。データの加工・配布では[出典と利用条件](NOTICE.md)を引き継いでください。
