import fs from 'node:fs';
const lines = fs.readFileSync('/tmp/onexbet-build.log', 'utf8').split('\n').filter(Boolean);
for (const line of lines) {
  try {
    const row = JSON.parse(line);
    if (row.phase === 'EAGER_BUNDLE' || row.phase === 'RUN_EXPO_DOCTOR') {
      const text = row.msg || row.err?.message || '';
      if (text) console.log(`${row.phase} ${row.source || ''} ${row.level || ''}: ${text}`);
    }
  } catch {}
}
