# @takumi_dev/jp-station-data

Offline Japanese station snapshot with identifiers, spellings and lines. MLIT N02-25, as of 2025-12-31. [Japanese](README.ja.md)

## Example · Count the records

```ts
import { stationData } from '@takumi_dev/jp-station-data'
const snapshot = JSON.parse(stationData)
console.log(snapshot.length) // => 9043
```

Rows contain ID, name, latitude, longitude, operator/line pairs, prefecture, kana, romanization and a containment flag. IDs belong to this edition.

One immutable JSON string is shared by ESM consumers of this version. Parse only if needed. The code is MIT licensed. Keep the separate [data attribution](NOTICE.md) with any derivative.
