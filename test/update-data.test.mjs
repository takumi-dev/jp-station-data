import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('preview and apply a new edition without touching the source tree', t => {
  // 小さな架空データで年度更新を試し、実際の配布データは変更しない。
  const dir = mkdtempSync(join(tmpdir(), 'snapshot-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const read = file => readFileSync(join(dir, file), 'utf8');
  const write = (file, text) => writeFileSync(join(dir, file), text);
  const run = (...args) => execFileSync(process.execPath, ['tool/update-data.mjs', ...args], { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
  const files = ['test/snapshot.test.mjs', 'README.md', 'README.en.md'];
  for (const folder of ['test', 'tool']) mkdirSync(join(dir, folder));
  for (const file of [...files, 'tool/update-data.mjs', 'package.json']) {
    copyFileSync(new URL('../' + file, import.meta.url), join(dir, file));
  }
  write('NOTICE.md', '2031年度版\nMLIT N02-31, as of 2031-03-04.\nN02-31_GML.zip SHA-256 ' + 'a'.repeat(64));
  const data = JSON.stringify([['id', '駅名', 35, 139, [['事業者', '路線']], '東京都', 'えきめい', 'ekimei', true]]);
  mkdirSync(join(dir, 'data'));
  write('data/stations.json', data);
  write('snapshot.js', 'export const stationData = ' + JSON.stringify(data));
  const before = files.map(read);
  assert.match(run('--dry-run'), /Would update/);
  assert.deepEqual(files.map(read), before);
  run();
  assert.match(read('README.md'), /N02-31、2031年3月4日基準/);
  assert.match(read('README.en.md'), /N02-31, as of 2031-03-04/);
  assert.match(read('README.en.md'), /1 unique station IDs/);
  assert.match(read('README.md'), /1駅分/);
  // 親のテスト実行環境を引き継ぐと、子のテストが再帰実行とみなされる。
  const result = execFileSync(process.execPath, ['--test', '--test-reporter=tap', files[0]], {
    cwd: dir, encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined },
  });
  assert.match(result, /# pass 2/);
  assert.match(run(), /Already up to date/);

  // 書式が想定外なら、先に処理したファイルも書き換えない。
  write('README.en.md', 'missing content');
  write('snapshot.js', read('snapshot.js') + '\n');
  const changed = files.map(read);
  assert.throws(() => run());
  assert.deepEqual(files.map(read), changed);
});
