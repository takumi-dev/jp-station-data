import assert from 'node:assert/strict';
import test from 'node:test';
import { stations, stationData } from '@takumi_dev/jp-station-data';

test('stations caches the complete snapshot and normalizes optional fields', () => {
  const list = stations();
  assert.strictEqual(stations(), list);
  // 公開オブジェクトを元の並びに戻し、欠損値と都道府県判定も含めて照合する。
  const rows = list.map(s => [
    s.id, s.name, s.lat, s.lng,
    s.lines.map(l => [l.operator, l.name]),
    s.prefecture, s.kana ?? '', s.roman ?? '',
    { polygon: 1, nearest: 0 }[s.prefectureMethod],
  ]);
  assert.deepEqual(rows, JSON.parse(stationData));
  for (const s of list) {
    assert.notEqual(s.kana, '');
    assert.notEqual(s.roman, '');
  }
});
