import { stationData } from './snapshot.js';
export { stationData };

let cached;

// 初回だけ展開し、同じモジュールを使う各ライブラリで配列を共有する。
export function stations() {
  return (cached ??= JSON.parse(stationData).map(
    ([id, name, lat, lng, pairs, prefecture, kana, roman, inside]) => ({
      id,
      name,
      lat,
      lng,
      lines: pairs.map(([operator, name]) => ({ operator, name })),
      prefecture,
      kana: kana || undefined,
      roman: roman || undefined,
      prefectureMethod: inside ? 'polygon' : 'nearest',
    }),
  ));
}
