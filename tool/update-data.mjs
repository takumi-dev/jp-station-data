import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { stationData } from '../snapshot.js';

const args = process.argv.slice(2);
assert.ok(!args.length || (args.length === 1 && args[0] === '--dry-run'), 'Usage: npm run data:update [-- --dry-run]');
const read = path => readFileSync(path, 'utf8');
const notice = read('NOTICE.md');
const edition = notice.match(/^MLIT (N02-(\d{2})), as of (\d{4}-\d{2}-\d{2})\./m);
assert.ok(edition, 'Check the MLIT edition and date in NOTICE.md');
const [, code, yy, date] = edition;
const year = 2000 + Number(yy);
assert.ok(notice.includes(year + '年度版') && notice.includes(code + '_GML.zip SHA-256 '), 'Inconsistent edition in NOTICE.md');
assert.equal(new Date(date).toISOString().slice(0, 10), date);
const [y, m, day] = date.split('-');
const dateJa = y + '年' + Number(m) + '月' + Number(day) + '日';
const sha = createHash('sha256').update(readFileSync('snapshot.js')).digest('hex');
const format = n => n.toLocaleString('en-US');

const rows = JSON.parse(stationData);
const total = rows.length;
assert.ok(total && new Set(rows.map(row => row[0])).size === total);
assert.deepEqual(rows, JSON.parse(read('data/stations.json')), 'Regenerate snapshot.js from data/stations.json first');

// 置換箇所が変わっていたら、どのファイルも書き換える前に止める。
const changes = new Map();
function update(file, rules) {
  const original = read(file);
  let text = original;
  for (const [pattern, value, expected = 1] of rules) {
    assert.equal(text.match(pattern)?.length, expected, file + ' ' + pattern);
    text = text.replace(pattern, String(value));
  }
  if (text !== original) changes.set(file, text);
}

update('test/snapshot.test.mjs', [
  [/(?<=digest\('hex'\), ')[a-f0-9]{64}/g, sha],
  [/(?<=assert\.equal\(rows\.length, )\d+/g, total],
]);

const common = [
  [/N02-\d{2}(?!\d)/g, code, 2],
  [/(?<=KsjTmplt-N02-)\d{4}/g, year],
  [/(?<=\/\/ => )\d+/g, total],
];
update('README.md', [
  ...common,
  [/\d{4}年\d+月\d+日(?=基準)/g, dateJa],
  [/[\d,]+(?=駅分|駅のID)/g, format(total), 2],
]);
update('README.en.md', [
  ...common,
  [/(?<=as of )\d{4}-\d{2}-\d{2}/g, date],
  [/[\d,]+(?= reviewed records| unique station IDs)/g, format(total), 2],
]);

console.log({ code, date, sha, stations: total });
if (!changes.size) console.log('Already up to date');
for (const [file, text] of changes) {
  console.log(args.length ? 'Would update' : 'Updating', file);
  if (!args.length) writeFileSync(file, text);
}
