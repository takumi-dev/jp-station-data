import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { stationData } from '../snapshot.js';

test('the reviewed snapshot has a reproducible digest', () => {
  const bytes = readFileSync(new URL('../snapshot.js', import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), '291fc953fdae3ed9fec7aee527d81bee66be893368f007f158fc0be09554d77d');
});
test('unique station identifiers and exact correspondence with the source', () => {
  const rows = JSON.parse(stationData);
  assert.deepEqual(rows, JSON.parse(readFileSync(new URL('../data/stations.json', import.meta.url))));
  assert.equal(rows.length, 9043);
  assert.equal(new Set(rows.map(r => r[0])).size, rows.length);
  assert.ok(rows.every(([id,name,lat,lng,lines]) => id && name && Math.abs(lat)<=90 && Math.abs(lng)<=180 && lines.length));
});
