import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const assetPath = path.join(root, 'assets/images/fast-games/reference/penalty-shootout-street.png');
const catalogFiles = [
  path.join(root, 'src/components/tabs/PopularTab.tsx'),
  path.join(root, 'src/components/tabs/PopularTab.web.tsx'),
];

test('Penalty Shoot-Out Street remplace Spin and Win dans les catalogues 1xGames', () => {
  assert.ok(fs.existsSync(assetPath), 'la nouvelle bannière doit exister');
  const pngHeader = fs.readFileSync(assetPath).subarray(0, 8);
  assert.deepEqual([...pngHeader], [137, 80, 78, 71, 13, 10, 26, 10]);

  for (const file of catalogFiles) {
    const source = fs.readFileSync(file, 'utf8');
    assert.match(source, /id: 'spin-and-win', title: 'Penalty Shoot-Out: Street',[\s\S]*penalty-shootout-street\.png/);
    assert.doesNotMatch(source, /id: 'spin-and-win',[\s\S]*spin-and-win\.png/);
  }
});
