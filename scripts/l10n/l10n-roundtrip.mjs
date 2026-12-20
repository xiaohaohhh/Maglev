import fs from 'node:fs';
import {
  blobs, changedPaths, git, isLayerB, main, options, sourceFile, splitPaths,
} from './common.mjs';

function editedLines(patch) {
  const files = new Map();
  let name, hunk;
  for (const line of patch.split('\n')) {
    if (line.startsWith('diff --git ')) {
      name = undefined;
      hunk = false;
    } else if (!hunk && line.startsWith('+++ b/')) {
      name = line.slice(6).replace(/\t$/, '');
      files.set(name, new Map());
    } else if (line.startsWith('@@ ')) {
      hunk = true;
    } else if (name && hunk && /^[+-]/.test(line)) {
      const parts = files.get(name);
      parts.set(line, (parts.get(line) ?? 0) + 1);
    }
  }
  return files;
}

main(() => {
  const { root, from, to } = options({ root: 'value', from: 'value', to: 'value' });
  if (!from || git(root, 'rev-parse', 'HEAD').trim() !== from) throw new Error('Use an isolated worktree at --from after applying the memory');
  const files = changedPaths(root, from, to).filter(isLayerB);
  const dirty = splitPaths(git(root, 'diff', '--name-only', '-z', 'HEAD'));
  const actual = new Set(dirty);
  const expected = blobs(root, to, files);
  const diff = ['-c', 'core.quotePath=false', 'diff', '--no-ext-diff', '--no-color', '--no-renames', '--unified=0'];
  const wantedLines = editedLines(git(root, ...diff, from, to, '--', ...files));
  const actualLines = editedLines(git(root, ...diff, from, '--', ...files));
  const residual = [];
  let exact = 0, total = 0, replayed = 0;
  for (const file of files) {
    let work;
    try { work = fs.readFileSync(sourceFile(root, file), 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    const normalize = (text) => text?.replace(/\r\n/g, '\n');
    const identical = normalize(work) === normalize(expected.get(file));
    if (identical) exact++;
    const want = wantedLines.get(file) ?? new Map();
    const have = actualLines.get(file) ?? new Map();
    let fileTotal = 0, fileMatched = 0;
    for (const [line, count] of want) {
      fileTotal += count;
      fileMatched += Math.min(count, have.get(line) ?? 0);
    }
    total += fileTotal;
    replayed += fileMatched;
    if (!identical) residual.push({ file, changedLines: fileTotal, replayedLines: fileMatched,
      reason: !expected.has(file) ? 'source removed historically' : work === undefined ? 'source added historically' :
        actual.has(file) ? 'partial replay; inspect residual diff' : 'no safe replay match' });
  }
  console.log(JSON.stringify({
    files: files.length, exact, changedLines: total, replayedLines: replayed,
    unexpectedChangedFiles: dirty.filter((file) => !files.includes(file)), residual,
  }, null, 2));
});
